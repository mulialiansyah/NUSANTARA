from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required, get_jwt, get_csrf_token, set_access_cookies, unset_access_cookies
import bcrypt
from sqlalchemy import or_
from .extensions import db
from .models import (User, UserPreference, RevokedToken, Commodity, HarvestListing, BuyerRequest, Offer, FarmerOffer, Proposal, ProposalItem, Inventory, Order, OrderItem, Delivery, ProcurementBatch, LedgerEntry, StockReservation, QCRecord, Notification, AuditLog, AILog)
from .security import roles_required, current_user
from .utils import body, error, parse_date, commit_or_error, audit
from .matching import ensure_commodity, run_matching, available_listing_quantity

api = Blueprint("api", __name__, url_prefix="/api/v1")

# A request with an implausibly low budget cannot be fulfilled and otherwise
# produces misleading matching proposals.  Deployments with a different market
# floor can override this without changing the API contract.
MIN_REQUEST_BUDGET_PER_KG = Decimal(os.getenv("MIN_REQUEST_BUDGET_PER_KG", "1000"))


def as_int(value, field):
    try: return int(value)
    except (TypeError, ValueError): raise ValueError(f"{field} tidak valid.")


def as_decimal(value, field, minimum=Decimal("0.01")):
    try: result = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError): raise ValueError(f"{field} harus berupa angka.")
    if not result.is_finite() or result < minimum: raise ValueError(f"{field} minimal {minimum}.")
    return result


def get_commodity(code_or_id):
    if str(code_or_id).isdigit(): return db.session.get(Commodity, int(code_or_id))
    return Commodity.query.filter(Commodity.code == str(code_or_id).upper()).first()


def create_notification(user_id, title, detail, tone="grey"):
    db.session.add(Notification(user_id=user_id, title=title, detail=detail, tone=tone))


def order_access(order, user):
    return user.role == "ADMIN" or user.id in (order.buyer_id, order.partner_id)


@api.get("/health")
def health():
    return jsonify({"status": "ok", "service": "nusantara-api", "version": "v1"})


# ------------------------------ AUTH ----------------------------------------
@api.post("/auth/register")
def register():
    data = body()
    required = ["name", "email", "phone", "password", "role"]
    missing = [k for k in required if not str(data.get(k, "")).strip()]
    if missing: return error("Field wajib belum lengkap: " + ", ".join(missing))
    role = str(data["role"]).upper()
    if role not in ("PETANI", "MITRA", "PEMBELI", "BUYER"):
        return error("Role registrasi publik hanya PETANI, MITRA, atau PEMBELI.")
    role = "PEMBELI" if role == "BUYER" else role
    if len(str(data["password"])) < 8: return error("Kata sandi minimal 8 karakter.")
    if len(str(data["password"]).encode("utf-8")) > 72: return error("Kata sandi maksimal 72 byte.")
    email = str(data["email"]).strip().lower()
    if User.query.filter_by(email=email).first(): return error("Email sudah terdaftar.", 409, "email_exists")
    user = User(name=str(data["name"]).strip(), email=email, phone=str(data["phone"]).strip(), password_hash=bcrypt.hashpw(str(data["password"]).encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8"), role=role, account_status="PENDING_VERIFICATION", business_name=(str(data.get("business_name", data.get("business", ""))).strip() or None), address=(str(data.get("address", "")).strip() or None))
    db.session.add(user)
    db.session.flush()
    db.session.add(UserPreference(user_id=user.id, preferences={}))
    audit(user.id, "REGISTER", "USER", user.id, {"role": role})
    db.session.commit()
    return jsonify({"message": "Pendaftaran berhasil. Akun menunggu verifikasi Admin.", "user": user.public_dict()}), 201


@api.post("/auth/login")
def login():
    data = body(); email = str(data.get("email", "")).strip().lower(); password = data.get("password", "")
    user = User.query.filter_by(email=email).first()
    password_ok = False
    if user:
        try: password_ok = bcrypt.checkpw(str(password).encode("utf-8"), user.password_hash.encode("utf-8"))
        except (ValueError, TypeError): password_ok = False
    if not user or not password_ok:
        return error("Email atau kata sandi salah.", 401, "invalid_credentials")
    if user.account_status != "ACTIVE":
        return error({"PENDING_VERIFICATION": "Akun masih menunggu verifikasi Admin.", "SUSPENDED": "Akun ditangguhkan.", "REJECTED": "Pendaftaran akun ditolak."}.get(user.account_status, "Akun tidak aktif."), 403, "account_inactive")
    user.last_login_at = datetime.now(timezone.utc)
    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role}, expires_delta=timedelta(hours=1))
    audit(user.id, "LOGIN", "USER", user.id)
    db.session.commit()
    response = jsonify({"message": "Login berhasil.", "csrf_token": get_csrf_token(token), "expires_in": 3600, "user": user.public_dict()})
    set_access_cookies(response, token)
    return response


@api.post("/auth/logout")
@jwt_required()
def logout():
    claims = get_jwt()
    db.session.add(RevokedToken(jti=claims["jti"]))
    audit(current_user().id, "LOGOUT", "USER", current_user().id)
    db.session.commit()
    response = jsonify({"message": "Sesi berhasil diakhiri."})
    unset_access_cookies(response)
    return response


@api.get("/auth/me")
@jwt_required()
def me():
    user = current_user()
    if not user or user.account_status != "ACTIVE": return error("Akun tidak aktif.", 403)
    return jsonify({"user": user.public_dict()})


@api.get("/profile")
@jwt_required()
def get_profile():
    user = current_user()
    if not user or user.account_status != "ACTIVE": return error("Akun tidak aktif.", 403)
    return jsonify({"profile": user.public_dict()})


@api.patch("/profile")
@jwt_required()
def update_profile():
    user = current_user()
    if not user or user.account_status != "ACTIVE": return error("Akun tidak aktif.", 403)
    data = body()
    for key in ("name", "phone", "business_name", "address"):
        if key in data:
            value = str(data[key]).strip() if data[key] is not None else None
            if key in ("name", "phone") and not value: return error(f"{key} tidak boleh kosong.")
            setattr(user, key, value)
    audit(user.id, "UPDATE_PROFILE", "USER", user.id)
    db.session.commit()
    return jsonify({"profile": user.public_dict()})


@api.get("/auth/preferences")
@jwt_required()
def get_preferences():
    row = db.session.get(UserPreference, int(get_jwt_identity()))
    return jsonify({"preferences": row.preferences if row else {}})


@api.put("/auth/preferences")
@jwt_required()
def set_preferences():
    uid = int(get_jwt_identity()); data = body(); row = db.session.get(UserPreference, uid)
    if not row: row = UserPreference(user_id=uid, preferences={}); db.session.add(row)
    if not isinstance(data, dict): return error("Body harus berupa object JSON.")
    row.preferences = data
    db.session.commit()
    return jsonify({"preferences": row.preferences})


# ------------------------------ COMMODITIES -------------------------------
@api.get("/commodities")
@jwt_required()
def list_commodities():
    rows = Commodity.query.filter_by(is_active=True).order_by(Commodity.name).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.get("/admin/commodities")
@roles_required("ADMIN")
def admin_commodities():
    rows = Commodity.query.order_by(Commodity.name.asc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/admin/commodities")
@roles_required("ADMIN")
def create_commodity():
    data = body(); code = str(data.get("code", "")).strip().upper(); name = str(data.get("name", "")).strip()
    if not code or not name: return error("code dan name wajib diisi.")
    row = Commodity(code=code, name=name, unit=str(data.get("unit", "kg")), shelf_life_days=data.get("shelf_life_days"))
    db.session.add(row); audit(current_user().id, "CREATE", "COMMODITY", code)
    err = commit_or_error()
    return err or (jsonify({"item": row.to_dict()}), 201)


@api.patch("/admin/commodities/<int:commodity_id>")
@roles_required("ADMIN")
def update_commodity(commodity_id):
    row = db.session.get(Commodity, commodity_id)
    if not row: return error("Komoditas tidak ditemukan.", 404)
    data = body()
    for key, attr in (("name", "name"), ("unit", "unit"), ("shelf_life_days", "shelf_life_days"), ("is_active", "is_active")):
        if key in data: setattr(row, attr, data[key])
    audit(current_user().id, "UPDATE", "COMMODITY", row.id)
    err = commit_or_error(); return err or jsonify({"item": row.to_dict()})


# ------------------------------ FARMER -------------------------------------
@api.get("/farmer/listings")
@roles_required("PETANI")
def farmer_listings():
    rows = HarvestListing.query.filter_by(farmer_id=current_user().id).order_by(HarvestListing.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/farmer/listings")
@roles_required("PETANI")
def create_listing():
    data = body()
    try:
        commodity_input = data.get("commodity", data.get("commodity_id", data.get("komoditas")))
        commodity = get_commodity(commodity_input)
        is_new = False
        if not commodity:
            commodity, is_new = ensure_commodity(commodity_input, "LISTING")
        qty = as_decimal(data.get("quantity", data.get("jumlahAwal")), "quantity"); price = as_decimal(data.get("price_per_unit", data.get("hargaPerKg")), "price_per_unit", Decimal("0"))
        listing = HarvestListing(farmer_id=current_user().id, commodity_id=commodity.id, quantity_initial=qty, quantity_remaining=qty, price_per_unit=price, harvest_date=parse_date(data.get("harvest_date", data.get("tanggalPanen")), "harvest_date"), grade=data.get("grade", "A"), notes=data.get("notes", data.get("catatan", "")), photo_url=data.get("photo_url", data.get("foto")))
        db.session.add(listing); db.session.flush(); audit(current_user().id, "CREATE", "HARVEST_LISTING", listing.id)
        create_notification(current_user().id, "Listing panen dibuat", f"Listing #{listing.id} berhasil ditambahkan.", "lime")
        run_matching()
        err = commit_or_error(); return err or (jsonify({"item": listing.to_dict(), "commodity_created": is_new}), 201)
    except ValueError as e: return error(str(e))


@api.patch("/farmer/listings/<int:listing_id>")
@roles_required("PETANI")
def update_listing(listing_id):
    row = db.session.get(HarvestListing, listing_id)
    if not row or row.farmer_id != current_user().id: return error("Listing tidak ditemukan.", 404)
    if row.committed: return error("Listing sudah terikat komitmen dan tidak dapat diedit.", 409)
    data = body()
    try:
        if "quantity" in data or "jumlahAwal" in data:
            qty = as_decimal(data.get("quantity", data.get("jumlahAwal")), "quantity")
            if qty < row.quantity_initial - row.quantity_remaining: return error("Jumlah tidak boleh lebih kecil dari kuantitas yang sudah terikat.")
            row.quantity_initial = qty; row.quantity_remaining = qty
        if "price_per_unit" in data or "hargaPerKg" in data: row.price_per_unit = as_decimal(data.get("price_per_unit", data.get("hargaPerKg")), "price_per_unit", Decimal("0"))
        if "harvest_date" in data or "tanggalPanen" in data: row.harvest_date = parse_date(data.get("harvest_date", data.get("tanggalPanen")), "harvest_date")
        field_aliases = {"grade": "grade", "notes": "notes", "catatan": "notes", "photo_url": "photo_url", "foto": "photo_url"}
        for key, attr in field_aliases.items():
            if key in data: setattr(row, attr, data[key])
        run_matching()
        err = commit_or_error(); return err or jsonify({"item": row.to_dict()})
    except ValueError as e: return error(str(e))


@api.post("/farmer/listings/<int:listing_id>/withdraw")
@roles_required("PETANI")
def withdraw_listing(listing_id):
    row = db.session.get(HarvestListing, listing_id)
    if not row or row.farmer_id != current_user().id: return error("Listing tidak ditemukan.", 404)
    if row.committed: return error("Listing sudah memiliki komitmen aktif.", 409)
    row.status = "WITHDRAWN"
    for partner in User.query.filter_by(role="MITRA", account_status="ACTIVE").all():
        create_notification(partner.id, "Listing petani ditarik", f"Listing #{row.id} ditarik pemiliknya. Proposal yang memakai listing ini akan gagal validasi jika disetujui.", "red")
    db.session.commit(); return jsonify({"item": row.to_dict()})


@api.get("/farmer/offers")
@roles_required("PETANI")
def farmer_offers():
    rows = FarmerOffer.query.filter_by(farmer_id=current_user().id).order_by(FarmerOffer.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


# ------------------------------ BUYER --------------------------------------
@api.post("/farmer/offers/<int:offer_id>/decision")
@roles_required("PETANI")
def decide_farmer_offer(offer_id):
    data = body(); decision = str(data.get("decision", "")).upper()
    if decision not in ("APPROVED", "REJECTED"): return error("decision harus APPROVED atau REJECTED.")
    row = db.session.query(FarmerOffer).filter_by(id=offer_id, farmer_id=current_user().id).with_for_update().first()
    if not row: return error("Penawaran tidak ditemukan.", 404)
    if row.status != "PENDING": return error("Penawaran sudah diproses.", 409)
    listing = db.session.query(HarvestListing).filter_by(id=row.harvest_listing_id).with_for_update().first()
    if decision == "APPROVED":
        if not listing or listing.status != "ACTIVE" or available_listing_quantity(listing, exclude_farmer_offer_id=row.id) < row.quantity:
            return error("Stok listing sudah tidak mencukupi.", 409)
        listing.quantity_remaining -= row.quantity
        listing.committed = True
        if listing.quantity_remaining == 0: listing.status = "SOLD_OUT"
        batch = ProcurementBatch(farmer_offer_id=row.id, partner_id=row.partner_id, farmer_id=row.farmer_id, harvest_listing_id=listing.id, commodity_id=listing.commodity_id, quantity=row.quantity, purchase_price_per_kg=row.price_per_kg, status="PENDING_QC")
        db.session.add(batch)
        create_notification(row.partner_id, "Petani menyetujui penawaran", f"Listing #{listing.id} disetujui. Lanjutkan penerimaan dan QC sebelum stok tersedia.", "lime")
    else:
        create_notification(row.partner_id, "Petani menolak penawaran", f"Penawaran untuk listing #{row.harvest_listing_id} ditolak.", "red")
    row.status = decision; row.decided_at = datetime.now(timezone.utc)
    err = commit_or_error(); return err or jsonify({"item": row.to_dict()})


@api.get("/farmer/history")
@roles_required("PETANI")
def farmer_history():
    rows = FarmerOffer.query.filter_by(farmer_id=current_user().id, status="APPROVED").order_by(FarmerOffer.decided_at.desc()).all()
    items = []
    for offer in rows:
        listing = db.session.get(HarvestListing, offer.harvest_listing_id)
        commodity = db.session.get(Commodity, listing.commodity_id) if listing else None
        batch = ProcurementBatch.query.filter_by(farmer_offer_id=offer.id).first()
        items.append({"id": str(offer.id), "tanggal": offer.decided_at.isoformat() if offer.decided_at else offer.created_at.isoformat(), "mitra": db.session.get(User, offer.partner_id).name, "komoditas": commodity.code if commodity else None, "jumlah": float(offer.quantity), "nilai": float(offer.total_price), "statusQC": batch.status if batch else "PENDING_QC"})
    return jsonify({"items": items})


@api.get("/buyer/requests")
@roles_required("PEMBELI")
def buyer_requests():
    rows = BuyerRequest.query.filter_by(buyer_id=current_user().id).order_by(BuyerRequest.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/buyer/requests")
@roles_required("PEMBELI")
def create_request():
    data = body()
    try:
        commodity_input = data.get("commodity", data.get("commodity_id", data.get("komoditas")))
        commodity = get_commodity(commodity_input)
        is_new = False
        if not commodity:
            commodity, is_new = ensure_commodity(commodity_input, "PERMINTAAN")
        quantity = as_decimal(data.get("quantity", data.get("jumlah")), "quantity")
        max_budget = as_decimal(data.get("max_budget", data.get("anggaran")), "max_budget", Decimal("0"))
        if max_budget / quantity < MIN_REQUEST_BUDGET_PER_KG:
            raise ValueError(
                f"Anggaran minimal Rp{MIN_REQUEST_BUDGET_PER_KG:,.0f}/kg. "
                "Sesuaikan jumlah atau anggaran permintaan."
            )
        row = BuyerRequest(buyer_id=current_user().id, commodity_id=commodity.id, quantity=quantity, grade=data.get("grade", "A"), max_budget=max_budget, delivery_location=str(data.get("delivery_location", data.get("lokasi", ""))).strip(), required_date=parse_date(data.get("required_date", data.get("jadwal")), "required_date"))
        if not row.delivery_location: return error("delivery_location wajib diisi.")
        db.session.add(row); db.session.flush(); audit(current_user().id, "CREATE", "BUYER_REQUEST", row.id)
        create_notification(current_user().id, "Permintaan dibuat", f"Permintaan #{row.id} berhasil dibuat.", "lime")
        run_matching(request_id=row.id, notify_waiting=True)
        err = commit_or_error(); return err or (jsonify({"item": row.to_dict(), "commodity_created": is_new, "proposals_created": Proposal.query.filter_by(buyer_request_id=row.id, status="PENDING_APPROVAL").count()}), 201)
    except ValueError as e: return error(str(e))


@api.post("/buyer/requests/<int:request_id>/cancel")
@roles_required("PEMBELI")
def cancel_request(request_id):
    row = db.session.get(BuyerRequest, request_id)
    if not row or row.buyer_id != current_user().id: return error("Permintaan tidak ditemukan.", 404)
    if row.status != "OPEN": return error("Permintaan tidak dapat dibatalkan.", 409)
    row.status = "CANCELLED"
    pending = Proposal.query.filter_by(buyer_request_id=row.id, status="PENDING_APPROVAL").all()
    for proposal in pending:
        proposal.status = "STALE"; proposal.status_reason = "Permintaan dibatalkan Pembeli."; proposal.decided_at = datetime.now(timezone.utc)
        create_notification(proposal.partner_id, "Rencana menjadi tidak berlaku", f"Permintaan #{row.id} dibatalkan Pembeli.", "red")
    db.session.commit(); return jsonify({"item": row.to_dict()})


@api.get("/buyer/offers")
@roles_required("PEMBELI")
def buyer_offers():
    req_ids = [r.id for r in BuyerRequest.query.filter_by(buyer_id=current_user().id).all()]
    rows = Offer.query.filter(Offer.buyer_request_id.in_(req_ids)).order_by(Offer.created_at.desc()).all() if req_ids else []
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/buyer/offers/<int:offer_id>/decision")
@roles_required("PEMBELI")
def decide_offer(offer_id):
    try:
        data = body(); decision = str(data.get("decision", "")).upper()
        if decision not in ("APPROVED", "REJECTED"): return error("decision harus APPROVED atau REJECTED.")
        # Validate before changing any persistent objects so a bad shipping cost
        # is always a clean client error, never a partially-mutated transaction.
        shipping_cost = as_decimal(data.get("shipping_cost", 0), "shipping_cost", Decimal("0")) if decision == "APPROVED" else Decimal("0")
        offer = db.session.get(Offer, offer_id)
        if not offer: return error("Penawaran tidak ditemukan.", 404)
        req = db.session.get(BuyerRequest, offer.buyer_request_id)
        if not req or req.buyer_id != current_user().id: return error("Penawaran tidak ditemukan.", 404)
        if offer.status != "PENDING" or req.status != "OPEN": return error("Penawaran sudah diproses atau permintaan tidak terbuka.", 409)
        offer.status = decision
        if decision == "APPROVED":
            # Reserve the source listing or partner inventory in the same DB transaction.
            if offer.harvest_listing_id:
                listing = db.session.query(HarvestListing).filter_by(id=offer.harvest_listing_id).with_for_update().first()
                if not listing or listing.status != "ACTIVE" or listing.quantity_remaining < offer.quantity:
                    return error("Stok sumber tidak lagi mencukupi; penawaran tidak dapat diterima.", 409)
                listing.quantity_remaining -= offer.quantity
                listing.committed = True
                if listing.quantity_remaining == 0: listing.status = "SOLD_OUT"
            else:
                inv = db.session.query(Inventory).filter_by(partner_id=offer.partner_id, commodity_id=req.commodity_id).with_for_update().first()
                if not inv or inv.available_quantity < offer.quantity:
                    return error("Stok mitra tidak mencukupi; penawaran tidak dapat diterima.", 409)
                inv.available_quantity -= offer.quantity
            order = Order(buyer_request_id=req.id, offer_id=offer.id, buyer_id=req.buyer_id, partner_id=offer.partner_id, subtotal=offer.total_price, shipping_cost=shipping_cost)
            db.session.add(order); db.session.flush()
            db.session.add(OrderItem(order_id=order.id, commodity_id=req.commodity_id, quantity=offer.quantity, grade=offer.grade, unit_price=offer.price_per_kg))
            req.status = "COMPLETED"
            create_notification(offer.partner_id, "Penawaran diterima", f"Penawaran untuk permintaan #{req.id} diterima pembeli.", "lime")
        else:
            reservation = db.session.query(StockReservation).filter_by(offer_id=offer.id, status="RESERVED").with_for_update().first()
            if reservation:
                inv = db.session.query(Inventory).filter_by(partner_id=reservation.partner_id, commodity_id=reservation.commodity_id).with_for_update().first()
                if inv:
                    inv.reserved_quantity -= reservation.quantity; inv.available_quantity += reservation.quantity
                reservation.status = "RELEASED"
            create_notification(offer.partner_id, "Penawaran ditolak", f"Penawaran untuk permintaan #{req.id} ditolak pembeli; reservasi stok dilepas.", "red")
        audit(current_user().id, decision, "OFFER", offer.id)
        err = commit_or_error(); return err or jsonify({"offer": offer.to_dict(), "order": order.to_dict() if decision == "APPROVED" else None})
    except ValueError as e:
        return error(str(e))


# ------------------------------ PARTNER ------------------------------------
@api.get("/partner/listings")
@roles_required("MITRA")
def partner_browse_listings():
    rows = HarvestListing.query.filter_by(status="ACTIVE").filter(HarvestListing.quantity_remaining > 0).order_by(HarvestListing.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/partner/listings/<int:listing_id>/offers")
@roles_required("MITRA")
def partner_offer_farmer(listing_id):
    listing = db.session.get(HarvestListing, listing_id)
    if not listing or listing.status != "ACTIVE": return error("Listing tidak tersedia.", 404)
    data = body()
    try:
        quantity = as_decimal(data.get("quantity"), "quantity")
        if quantity > listing.quantity_remaining: return error("Jumlah melebihi stok listing.")
        price = as_decimal(data.get("price_per_kg", listing.price_per_unit), "price_per_kg", Decimal("0"))
        row = FarmerOffer(farmer_id=listing.farmer_id, partner_id=current_user().id, harvest_listing_id=listing.id, quantity=quantity, price_per_kg=price, total_price=quantity*price, source=data.get("source", "MANUAL"))
        db.session.add(row); db.session.flush(); create_notification(listing.farmer_id, "Penawaran mitra baru", f"Mitra mengajukan penawaran untuk listing panen #{listing.id}.", "lime")
        err = commit_or_error(); return err or (jsonify({"item": row.to_dict()}), 201)
    except ValueError as e: return error(str(e))


@api.get("/partner/farmer-offers")
@roles_required("MITRA")
def partner_farmer_offers():
    rows = FarmerOffer.query.filter_by(partner_id=current_user().id).order_by(FarmerOffer.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.get("/partner/requests")
@roles_required("MITRA")
def partner_requests():
    rows = BuyerRequest.query.filter_by(status="OPEN").order_by(BuyerRequest.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/partner/requests/<int:request_id>/offers")
@roles_required("MITRA")
def create_offer(request_id):
    req = db.session.get(BuyerRequest, request_id)
    if not req or req.status != "OPEN": return error("Permintaan tidak tersedia.", 404)
    data = body()
    try:
        qty = as_decimal(data.get("quantity"), "quantity")
        if qty > req.quantity: return error("Jumlah penawaran melebihi jumlah permintaan.")
        price = as_decimal(data.get("price_per_kg"), "price_per_kg", Decimal("0"))
        date_value = parse_date(data.get("delivery_date"), "delivery_date")
        inv = db.session.query(Inventory).filter_by(partner_id=current_user().id, commodity_id=req.commodity_id).with_for_update().first()
        if not inv or inv.available_quantity < qty: return error("Stok bebas mitra tidak mencukupi untuk membuat penawaran.", 409)
        inv.available_quantity -= qty; inv.reserved_quantity += qty
        row = Offer(buyer_request_id=req.id, partner_id=current_user().id, harvest_listing_id=None, quantity=qty, price_per_kg=price, total_price=qty*price, delivery_date=date_value, grade=data.get("grade", req.grade))
        db.session.add(row); db.session.flush()
        db.session.add(StockReservation(offer_id=row.id, partner_id=current_user().id, commodity_id=req.commodity_id, quantity=qty, status="RESERVED"))
        create_notification(req.buyer_id, "Penawaran baru", f"Mitra mengirim penawaran untuk permintaan #{req.id}.", "lime")
        audit(current_user().id, "CREATE", "OFFER", row.id)
        err = commit_or_error(); return err or (jsonify({"item": row.to_dict()}), 201)
    except ValueError as e: return error(str(e))


@api.get("/partner/offers")
@roles_required("MITRA")
def partner_offers():
    rows = Offer.query.filter_by(partner_id=current_user().id).order_by(Offer.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.get("/partner/proposals")
@roles_required("MITRA")
def partner_proposals():
    rows = Proposal.query.filter_by(partner_id=current_user().id).order_by(Proposal.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.post("/partner/proposals")
@roles_required("MITRA")
def create_proposal():
    data = body()
    try:
        req = db.session.get(BuyerRequest, as_int(data.get("buyer_request_id"), "buyer_request_id"))
        if not req or req.status != "OPEN": return error("Permintaan pembeli tidak tersedia.", 404)
        items = data.get("items", [])
        if not isinstance(items, list) or not items: return error("Proposal harus memiliki minimal satu item.")
        version = (db.session.query(db.func.max(Proposal.version)).filter_by(buyer_request_id=req.id, partner_id=current_user().id).scalar() or 0) + 1
        proposal = Proposal(buyer_request_id=req.id, partner_id=current_user().id, version=version, shortage_kg=as_decimal(data.get("shortage_kg", 0), "shortage_kg", Decimal("0")), partner_stock_used_kg=as_decimal(data.get("partner_stock_used_kg", 0), "partner_stock_used_kg", Decimal("0")), covered_kg=as_decimal(data.get("covered_kg", 0), "covered_kg", Decimal("0")), total_cost=as_decimal(data.get("total_cost", 0), "total_cost", Decimal("0")), partner_note=data.get("partner_note"))
        db.session.add(proposal); db.session.flush()
        for item in items:
            listing = db.session.get(HarvestListing, as_int(item.get("listing_id", item.get("listingId")), "listing_id"))
            qty = as_decimal(item.get("quantity", item.get("jumlah")), "quantity")
            if not listing or listing.status != "ACTIVE" or listing.quantity_remaining < qty: raise ValueError("Listing proposal tidak tersedia atau stok tidak cukup.")
            if listing.commodity_id != req.commodity_id: raise ValueError("Komoditas listing tidak sesuai permintaan.")
            price = as_decimal(item.get("price_per_kg", item.get("hargaPerKg", listing.price_per_unit)), "price_per_kg", Decimal("0"))
            db.session.add(ProposalItem(proposal_id=proposal.id, harvest_listing_id=listing.id, farmer_id=listing.farmer_id, commodity_id=listing.commodity_id, quantity=qty, price_per_kg=price, subtotal=qty*price, reason=item.get("reason", []), available_at_planning_kg=available_listing_quantity(listing)))
        create_notification(req.buyer_id, "Proposal pengadaan dibuat", f"Mitra menyusun proposal untuk permintaan #{req.id}.", "lime")
        err = commit_or_error(); return err or (jsonify({"item": proposal.to_dict()}), 201)
    except ValueError as e:
        db.session.rollback(); return error(str(e))


@api.post("/partner/proposals/<int:proposal_id>/decision")
@roles_required("MITRA")
def decide_proposal(proposal_id):
    row = db.session.query(Proposal).filter_by(id=proposal_id, partner_id=current_user().id).with_for_update().first()
    if not row: return error("Proposal tidak ditemukan.", 404)
    data = body(); decision = str(data.get("decision", "")).upper()
    if decision in ("REJECT", "REJECTED"):
        if row.status != "PENDING_APPROVAL": return error("Proposal sudah diproses.", 409)
        row.status = "REJECTED"; row.partner_note = data.get("note", row.partner_note); row.status_reason = "Ditolak Mitra."; row.decided_at = datetime.now(timezone.utc)
        audit(current_user().id, "REJECT_PROPOSAL", "PROPOSAL", row.id)
        err = commit_or_error(); return err or jsonify({"item": row.to_dict()})
    if decision not in ("APPROVE", "APPROVED", "EXECUTED"): return error("decision harus APPROVE atau REJECT.")
    if row.status != "PENDING_APPROVAL": return error("Proposal sudah diproses.", 409)
    req = db.session.query(BuyerRequest).filter_by(id=row.buyer_request_id).with_for_update().first()
    failures = []
    if not req or req.status != "OPEN": failures.append("Permintaan sudah tidak terbuka.")
    items = ProposalItem.query.filter_by(proposal_id=row.id).all()
    for item in items:
        listing = db.session.query(HarvestListing).filter_by(id=item.harvest_listing_id).with_for_update().first()
        if not listing:
            failures.append(f"Listing #{item.harvest_listing_id} tidak ditemukan."); continue
        if listing.status != "ACTIVE": failures.append(f"Listing #{listing.id} sudah tidak aktif.")
        else:
            available = available_listing_quantity(listing, exclude_proposal_id=row.id)
            if available < item.quantity: failures.append(f"Sisa listing #{listing.id} tinggal {available} kg; rencana membutuhkan {item.quantity} kg.")
        if Decimal(listing.price_per_unit) != Decimal(item.price_per_kg): failures.append(f"Harga listing #{listing.id} berubah.")
    if failures:
        row.status = "STALE"; row.status_reason = " ".join(failures); row.decided_at = datetime.now(timezone.utc)
        create_notification(current_user().id, "Rencana gagal validasi", row.status_reason, "red")
        db.session.commit()
        # Rebuild after the stale proposal is committed, so its pending allocation is released.
        new_rows = run_matching(request_id=row.buyer_request_id, notify_waiting=True)
        db.session.commit()
        return jsonify({"item": row.to_dict(), "revalidated": False, "reason": failures, "new_proposals": [x.to_dict() for x in new_rows]}), 409
    row.status = "EXECUTED"; row.partner_note = data.get("note", row.partner_note); row.decided_at = datetime.now(timezone.utc)
    for item in items:
        farmer_offer = FarmerOffer(farmer_id=item.farmer_id, partner_id=current_user().id, harvest_listing_id=item.harvest_listing_id, proposal_id=row.id, quantity=item.quantity, price_per_kg=item.price_per_kg, total_price=item.subtotal, status="PENDING", source="AGEN")
        db.session.add(farmer_offer)
        create_notification(item.farmer_id, "Penawaran beli baru dari agen", f"Mitra menawarkan {item.quantity} kg pada harga Rp{item.price_per_kg:,.0f}/kg untuk listing #{item.harvest_listing_id}. Menunggu jawabanmu.", "amber")
    audit(current_user().id, "APPROVE_PROPOSAL", "PROPOSAL", row.id)
    err = commit_or_error(); return err or jsonify({"item": row.to_dict(), "revalidated": True})


@api.post("/partner/proposals/<int:proposal_id>/revise")
@roles_required("MITRA")
def revise_proposal(proposal_id):
    row = db.session.query(Proposal).filter_by(id=proposal_id, partner_id=current_user().id).with_for_update().first()
    if not row or row.status != "PENDING_APPROVAL": return error("Proposal tidak ditemukan atau sudah diproses.", 409)
    row.status = "REJECTED"; row.status_reason = "Mitra meminta rencana disusun ulang."; row.partner_note = str(body().get("note", "")).strip() or None; row.decided_at = datetime.now(timezone.utc)
    request_id = row.buyer_request_id
    db.session.commit()
    new_rows = run_matching(request_id=request_id)
    db.session.commit()
    return jsonify({"message": "Agen menyusun ulang rencana.", "proposals": [x.to_dict() for x in new_rows]})


@api.get("/partner/inventory")
@roles_required("MITRA")
def partner_inventory():
    rows = Inventory.query.filter_by(partner_id=current_user().id).all()
    return jsonify({"items": [{"id": x.id, "commodity_id": x.commodity_id, "komoditas": db.session.get(Commodity, x.commodity_id).code, "bebas": float(x.available_quantity), "tereservasi": float(x.reserved_quantity)} for x in rows]})


@api.post("/partner/inventory/adjust")
@roles_required("MITRA")
def adjust_inventory():
    data = body()
    try:
        commodity = get_commodity(data.get("commodity", data.get("commodity_id", data.get("komoditas"))))
        if not commodity: return error("Komoditas tidak ditemukan.", 404)
        delta = Decimal(str(data.get("delta", "")))
        row = Inventory.query.filter_by(partner_id=current_user().id, commodity_id=commodity.id).with_for_update().first()
        if not row: row = Inventory(partner_id=current_user().id, commodity_id=commodity.id, available_quantity=0, reserved_quantity=0); db.session.add(row)
        if row.available_quantity + delta < 0: return error("Stok tidak boleh negatif.", 409)
        row.available_quantity += delta
        audit(current_user().id, "ADJUST_STOCK", "INVENTORY", row.id, {"delta": str(delta)})
        err = commit_or_error(); return err or jsonify({"available": float(row.available_quantity), "reserved": float(row.reserved_quantity)})
    except (ValueError, InvalidOperation): return error("delta harus berupa angka.")


@api.get("/partner/procurements/pending-qc")
@roles_required("MITRA")
def pending_qc_batches():
    rows = ProcurementBatch.query.filter_by(partner_id=current_user().id, status="PENDING_QC").order_by(ProcurementBatch.created_at.asc()).all()
    return jsonify({"items": [{"id": x.id, "farmer_offer_id": x.farmer_offer_id, "farmer_id": x.farmer_id, "listing_id": x.harvest_listing_id, "commodity_id": x.commodity_id, "quantity": float(x.quantity), "purchase_price_per_kg": float(x.purchase_price_per_kg), "status": x.status} for x in rows]})


@api.post("/partner/qc")
@roles_required("MITRA")
def create_qc():
    data = body()
    try:
        commodity = get_commodity(data.get("commodity", data.get("commodity_id", data.get("komoditas"))))
        batch = None
        if data.get("procurement_batch_id"):
            batch = db.session.query(ProcurementBatch).filter_by(id=as_int(data["procurement_batch_id"], "procurement_batch_id"), partner_id=current_user().id).with_for_update().first()
            if not batch or batch.status != "PENDING_QC": return error("Batch tidak ditemukan atau sudah diperiksa.", 404)
            commodity = db.session.get(Commodity, batch.commodity_id)
        if not commodity: return error("Komoditas tidak ditemukan.", 404)
        checked = as_decimal(data.get("quantity_checked", batch.quantity if batch else None), "quantity_checked")
        result = str(data.get("result", "PASS")).upper()
        if result not in ("PASS", "REJECTED"): return error("result harus PASS atau REJECTED.")
        if batch and checked > batch.quantity: return error("Jumlah QC melebihi kuantitas batch.")
        row = QCRecord(partner_id=current_user().id, commodity_id=commodity.id, grade_result=data.get("grade_result", "A"), result=result, quantity_checked=checked, notes=data.get("notes"), photo_url=data.get("photo_url"), inspector_id=current_user().id, procurement_batch_id=batch.id if batch else None, order_id=int(data["order_id"]) if data.get("order_id") else None)
        db.session.add(row)
        if batch:
            inventory = db.session.query(Inventory).filter_by(partner_id=current_user().id, commodity_id=commodity.id).with_for_update().first()
            if not inventory:
                inventory = Inventory(partner_id=current_user().id, commodity_id=commodity.id, available_quantity=0, reserved_quantity=0); db.session.add(inventory)
            if result == "PASS":
                inventory.available_quantity += checked
                db.session.add(LedgerEntry(partner_id=current_user().id, commodity_id=commodity.id, procurement_batch_id=batch.id, entry_type="IN_PURCHASE", quantity_delta=checked, note="Penerimaan hasil QC lolos."))
                rejected_qty = batch.quantity - checked
                if rejected_qty > 0:
                    db.session.add(LedgerEntry(partner_id=current_user().id, commodity_id=commodity.id, procurement_batch_id=batch.id, entry_type="QC_SHRINKAGE", quantity_delta=-rejected_qty, note="Selisih hasil QC."))
                batch.status = "ACCEPTED"
            else:
                db.session.add(LedgerEntry(partner_id=current_user().id, commodity_id=commodity.id, procurement_batch_id=batch.id, entry_type="QC_SHRINKAGE", quantity_delta=-batch.quantity, note="Batch ditolak saat QC."))
                batch.status = "REJECTED"
            create_notification(batch.farmer_id, "Hasil QC pembelian", f"Batch listing #{batch.harvest_listing_id}: {result}.", "lime" if result == "PASS" else "red")
        audit(current_user().id, "CREATE", "QC_RECORD", None, {"result": result, "batch_id": batch.id if batch else None})
        err = commit_or_error(); return err or (jsonify({"id": row.id, "grade_result": row.grade_result, "result": row.result, "quantity_checked": float(row.quantity_checked)}), 201)
    except (ValueError, KeyError) as e: return error(str(e))


@api.get("/partner/ledger")
@roles_required("MITRA")
def partner_ledger():
    rows = LedgerEntry.query.filter_by(partner_id=current_user().id).order_by(LedgerEntry.created_at.desc()).limit(500).all()
    return jsonify({"items": [{"id": x.id, "commodity_id": x.commodity_id, "type": x.entry_type, "quantity_delta": float(x.quantity_delta), "procurement_batch_id": x.procurement_batch_id, "order_id": x.order_id, "note": x.note, "created_at": x.created_at.isoformat()} for x in rows]})


# ------------------------------ ORDERS / DELIVERY --------------------------
@api.get("/orders")
@jwt_required()
def list_orders():
    user = current_user()
    query = Order.query
    if user.role == "PEMBELI": query = query.filter_by(buyer_id=user.id)
    elif user.role == "MITRA": query = query.filter_by(partner_id=user.id)
    elif user.role == "PETANI": return jsonify({"items": []})
    rows = query.order_by(Order.created_at.desc()).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.patch("/orders/<int:order_id>/delivery")
@roles_required("MITRA", "ADMIN")
def update_delivery(order_id):
    row = db.session.get(Order, order_id)
    if not row or (current_user().role == "MITRA" and row.partner_id != current_user().id): return error("Pesanan tidak ditemukan.", 404)
    data = body(); status = str(data.get("status", "")).upper()
    allowed = {"PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"}
    if status not in allowed: return error("Status pengiriman tidak valid.")
    row.delivery_status = status
    if status == "SHIPPED":
        reservation = db.session.query(StockReservation).filter_by(offer_id=row.offer_id, status="RESERVED").with_for_update().first()
        if reservation:
            inv = db.session.query(Inventory).filter_by(partner_id=reservation.partner_id, commodity_id=reservation.commodity_id).with_for_update().first()
            if not inv or inv.reserved_quantity < reservation.quantity: return error("Reservasi stok tidak konsisten.", 409)
            inv.reserved_quantity -= reservation.quantity
            reservation.status = "CONSUMED"
            db.session.add(LedgerEntry(partner_id=row.partner_id, commodity_id=reservation.commodity_id, order_id=row.id, entry_type="OUT_SALE", quantity_delta=-reservation.quantity, note=f"Stok keluar untuk pesanan #{row.id}."))
    delivery = Delivery.query.filter_by(order_id=row.id).first()
    if not delivery: delivery = Delivery(order_id=row.id); db.session.add(delivery)
    delivery.status = status
    if status == "SHIPPED": delivery.shipped_at = datetime.now(timezone.utc); delivery.tracking_number = data.get("tracking_number")
    if status == "DELIVERED": delivery.delivered_at = datetime.now(timezone.utc)
    create_notification(row.buyer_id, "Status pengiriman diperbarui", f"Pesanan #{row.id}: {status}.", "lime")
    err = commit_or_error(); return err or jsonify({"item": row.to_dict()})


@api.post("/orders/<int:order_id>/cancel")
@roles_required("PEMBELI")
def cancel_order(order_id):
    row = db.session.query(Order).filter_by(id=order_id, buyer_id=current_user().id).with_for_update().first()
    if not row: return error("Pesanan tidak ditemukan.", 404)
    if row.delivery_status in ("SHIPPED", "DELIVERED") or row.status != "ACTIVE": return error("Pesanan tidak dapat dibatalkan setelah dikirim.", 409)
    reservation = db.session.query(StockReservation).filter_by(offer_id=row.offer_id, status="RESERVED").with_for_update().first()
    if reservation:
        inv = db.session.query(Inventory).filter_by(partner_id=reservation.partner_id, commodity_id=reservation.commodity_id).with_for_update().first()
        if inv:
            inv.reserved_quantity -= reservation.quantity; inv.available_quantity += reservation.quantity
        reservation.status = "RELEASED"
    row.status = "CANCELLED"
    row.delivery_status = "PROCESSING"
    req = db.session.get(BuyerRequest, row.buyer_request_id)
    if req: req.status = "OPEN"
    create_notification(row.partner_id, "Pesanan dibatalkan", f"Pembeli membatalkan pesanan #{row.id}; stok dikembalikan ke stok bebas.", "red")
    err = commit_or_error(); return err or jsonify({"item": row.to_dict()})


@api.post("/orders/<int:order_id>/receive")
@roles_required("PEMBELI")
def receive_order(order_id):
    row = db.session.get(Order, order_id)
    if not row or row.buyer_id != current_user().id: return error("Pesanan tidak ditemukan.", 404)
    if row.delivery_status != "DELIVERED": return error("Pesanan belum berstatus DELIVERED.", 409)
    data = body(); row.status = "COMPLETED"; row.received_note = data.get("note"); row.received_photo_url = data.get("photo_url")
    err = commit_or_error(); return err or jsonify({"item": row.to_dict()})


# ------------------------------ NOTIFICATIONS ------------------------------
@api.get("/notifications")
@jwt_required()
def notifications():
    rows = Notification.query.filter_by(user_id=int(get_jwt_identity())).order_by(Notification.created_at.desc()).limit(100).all()
    return jsonify({"items": [{"id": str(x.id), "judul": x.title, "detail": x.detail, "waktu": x.created_at.isoformat(), "unread": not x.is_read, "tone": x.tone} for x in rows]})


@api.post("/notifications/read-all")
@jwt_required()
def read_notifications():
    Notification.query.filter_by(user_id=int(get_jwt_identity()), is_read=False).update({"is_read": True})
    db.session.commit(); return jsonify({"message": "Notifikasi ditandai telah dibaca."})


# ------------------------------ ADMIN --------------------------------------
@api.get("/admin/overview")
@roles_required("ADMIN")
def admin_overview():
    return jsonify({"users": User.query.count(), "pending_users": User.query.filter_by(account_status="PENDING_VERIFICATION").count(), "active_users": User.query.filter_by(account_status="ACTIVE").count(), "listings": HarvestListing.query.count(), "open_requests": BuyerRequest.query.filter_by(status="OPEN").count(), "orders": Order.query.count(), "commodities": Commodity.query.count()})


@api.get("/admin/users")
@roles_required("ADMIN")
def admin_users():
    q = User.query
    role = request.args.get("role", "").upper(); status = request.args.get("status", "").upper()
    if role: q = q.filter_by(role=role)
    if status: q = q.filter_by(account_status=status)
    rows = q.order_by(User.created_at.desc()).limit(min(int(request.args.get("limit", 100)), 500)).all()
    return jsonify({"items": [x.public_dict() for x in rows]})


@api.patch("/admin/users/<int:user_id>/status")
@roles_required("ADMIN")
def admin_user_status(user_id):
    row = db.session.get(User, user_id)
    if not row: return error("Pengguna tidak ditemukan.", 404)
    data = body(); status = str(data.get("status", "")).upper()
    if status not in ("ACTIVE", "REJECTED", "SUSPENDED", "PENDING_VERIFICATION"): return error("Status akun tidak valid.")
    if row.role == "ADMIN" and row.id == current_user().id and status != "ACTIVE": return error("Admin tidak dapat menonaktifkan akunnya sendiri.", 409)
    row.account_status = status
    audit(current_user().id, "CHANGE_USER_STATUS", "USER", row.id, {"status": status})
    err = commit_or_error(); return err or jsonify({"user": row.public_dict()})


@api.get("/admin/orders")
@roles_required("ADMIN")
def admin_orders():
    rows = Order.query.order_by(Order.created_at.desc()).limit(500).all()
    return jsonify({"items": [x.to_dict() for x in rows]})


@api.get("/admin/audit-logs")
@roles_required("ADMIN")
def admin_audit_logs():
    rows = AuditLog.query.order_by(AuditLog.created_at.desc()).limit(500).all()
    return jsonify({"items": [{"id": x.id, "actor_id": x.actor_id, "aksi": x.action, "objek": x.object_type, "object_id": x.object_id, "detail": x.detail, "waktu": x.created_at.isoformat()} for x in rows]})


@api.get("/admin/ai-logs")
@roles_required("ADMIN")
def admin_ai_logs():
    rows = AILog.query.order_by(AILog.created_at.desc()).limit(500).all()
    return jsonify({"items": [{"id": x.id, "actor_id": x.actor_id, "agen": x.agent, "konteks": x.context, "mode": x.mode, "durasiMs": x.duration_ms, "status": x.status, "tools": x.tools, "summary": x.summary, "waktu": x.created_at.isoformat()} for x in rows]})


@api.post("/admin/ai-logs")
@roles_required("ADMIN", "MITRA", "PETANI")
def create_ai_log():
    data = body()
    row = AILog(actor_id=current_user().id, agent=data.get("agent", current_user().role.title()), context=data.get("context", ""), mode=data.get("mode", "FALLBACK"), duration_ms=int(data.get("duration_ms", 0)), status=data.get("status", "SUCCESS"), tools=data.get("tools", []), summary=data.get("summary"))
    db.session.add(row); db.session.commit(); return jsonify({"id": row.id}), 201
