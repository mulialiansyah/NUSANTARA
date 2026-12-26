from datetime import datetime, timezone
from sqlalchemy import CheckConstraint, UniqueConstraint, Index, text
from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)


class User(TimestampMixin, db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(140), nullable=False)
    email = db.Column(db.String(255), nullable=False, unique=True, index=True)
    phone = db.Column(db.String(40), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, index=True)
    account_status = db.Column(db.String(30), nullable=False, default="PENDING_VERIFICATION", index=True)
    business_name = db.Column(db.String(180))
    address = db.Column(db.Text)
    email_verified_at = db.Column(db.DateTime(timezone=True))
    last_login_at = db.Column(db.DateTime(timezone=True))
    __table_args__ = (CheckConstraint("role IN ('ADMIN','PETANI','MITRA','PEMBELI')", name="ck_users_role"), CheckConstraint("account_status IN ('PENDING_VERIFICATION','ACTIVE','SUSPENDED','REJECTED')", name="ck_users_status"))

    def public_dict(self):
        role_id = "buyer" if self.role == "PEMBELI" else self.role.lower()
        return {"id": self.id, "name": self.name, "nama": self.name, "email": self.email, "phone": self.phone, "telepon": self.phone, "role": role_id, "peran": self.role, "account_status": self.account_status, "status": self.account_status, "business_name": self.business_name, "address": self.address, "alamat": self.address, "created_at": self.created_at.isoformat(), "daftar": self.created_at.date().isoformat()}


class RevokedToken(db.Model):
    __tablename__ = "revoked_tokens"
    jti = db.Column(db.String(36), primary_key=True)
    revoked_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class UserPreference(TimestampMixin, db.Model):
    __tablename__ = "user_preferences"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    preferences = db.Column(db.JSON, nullable=False, default=dict)


class Commodity(TimestampMixin, db.Model):
    __tablename__ = "commodities"
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(40), nullable=False, unique=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    unit = db.Column(db.String(20), nullable=False, default="kg")
    shelf_life_days = db.Column(db.Integer)
    origin = db.Column(db.String(20), nullable=False, default="MANUAL")
    is_active = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {"id": self.id, "kode": self.code, "nama": self.name, "satuan": self.unit, "shelfLifeDays": self.shelf_life_days, "dibuatDari": self.origin, "aktif": self.is_active}


class HarvestListing(TimestampMixin, db.Model):
    __tablename__ = "harvest_listings"
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity_initial = db.Column(db.Numeric(14, 2), nullable=False)
    quantity_remaining = db.Column(db.Numeric(14, 2), nullable=False)
    price_per_unit = db.Column(db.Numeric(14, 2), nullable=False)
    harvest_date = db.Column(db.Date, nullable=False)
    grade = db.Column(db.String(2), nullable=False)
    notes = db.Column(db.Text, default="")
    photo_url = db.Column(db.Text)
    status = db.Column(db.String(20), nullable=False, default="ACTIVE")
    committed = db.Column(db.Boolean, nullable=False, default=False)
    __table_args__ = (CheckConstraint("quantity_initial > 0 AND quantity_remaining >= 0 AND quantity_remaining <= quantity_initial", name="ck_listing_quantity"), CheckConstraint("grade IN ('A','B')", name="ck_listing_grade"), CheckConstraint("status IN ('ACTIVE','WITHDRAWN','SOLD_OUT')", name="ck_listing_status"))

    def to_dict(self):
        return {"id": str(self.id), "farmer_id": self.farmer_id, "petani": User.query.get(self.farmer_id).name if User.query.get(self.farmer_id) else None, "commodity_id": self.commodity_id, "komoditas": Commodity.query.get(self.commodity_id).code, "jumlahAwal": float(self.quantity_initial), "sisa": float(self.quantity_remaining), "hargaPerKg": float(self.price_per_unit), "tanggalPanen": self.harvest_date.isoformat(), "grade": self.grade, "catatan": self.notes, "foto": self.photo_url, "status": self.status, "terikatKomitmen": self.committed, "dibuat": self.created_at.isoformat()}


class BuyerRequest(TimestampMixin, db.Model):
    __tablename__ = "buyer_requests"
    id = db.Column(db.Integer, primary_key=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    grade = db.Column(db.String(2), nullable=False)
    max_budget = db.Column(db.Numeric(14, 2), nullable=False)
    delivery_location = db.Column(db.Text, nullable=False)
    required_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(20), nullable=False, default="OPEN")
    __table_args__ = (CheckConstraint("quantity > 0 AND max_budget >= 0", name="ck_request_amounts"), CheckConstraint("grade IN ('A','B')", name="ck_request_grade"), CheckConstraint("status IN ('OPEN','CANCELLED','COMPLETED')", name="ck_request_status"))

    def to_dict(self):
        return {"id": str(self.id), "buyer_id": self.buyer_id, "pembeli": User.query.get(self.buyer_id).name if User.query.get(self.buyer_id) else None, "komoditas": Commodity.query.get(self.commodity_id).code, "commodity_id": self.commodity_id, "jumlah": float(self.quantity), "grade": self.grade, "anggaran": float(self.max_budget), "lokasi": self.delivery_location, "jadwal": self.required_date.isoformat(), "status": self.status, "dibuat": self.created_at.isoformat()}


class Offer(TimestampMixin, db.Model):
    __tablename__ = "offers"
    id = db.Column(db.Integer, primary_key=True)
    buyer_request_id = db.Column(db.Integer, db.ForeignKey("buyer_requests.id", ondelete="CASCADE"), nullable=False, index=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    harvest_listing_id = db.Column(db.Integer, db.ForeignKey("harvest_listings.id"))
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    price_per_kg = db.Column(db.Numeric(14, 2), nullable=False)
    total_price = db.Column(db.Numeric(14, 2), nullable=False)
    delivery_date = db.Column(db.Date, nullable=False)
    grade = db.Column(db.String(2), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="PENDING")
    __table_args__ = (CheckConstraint("quantity > 0 AND price_per_kg >= 0 AND total_price >= 0", name="ck_offer_amounts"), CheckConstraint("status IN ('PENDING','APPROVED','REJECTED')", name="ck_offer_status"))

    def to_dict(self):
        req = db.session.get(BuyerRequest, self.buyer_request_id)
        return {"id": str(self.id), "mitra_id": self.partner_id, "mitra": User.query.get(self.partner_id).name if User.query.get(self.partner_id) else None, "permintaanId": str(self.buyer_request_id), "komoditas": Commodity.query.get(req.commodity_id).code if req else None, "jumlah": float(self.quantity), "hargaPerKg": float(self.price_per_kg), "total": float(self.total_price), "jadwal": self.delivery_date.isoformat(), "grade": self.grade, "status": self.status, "dibuat": self.created_at.isoformat()}


class FarmerOffer(TimestampMixin, db.Model):
    __tablename__ = "farmer_offers"
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    harvest_listing_id = db.Column(db.Integer, db.ForeignKey("harvest_listings.id"), nullable=False, index=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey("proposals.id"), nullable=True, index=True)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    price_per_kg = db.Column(db.Numeric(14, 2), nullable=False)
    total_price = db.Column(db.Numeric(16, 2), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="PENDING")
    source = db.Column(db.String(20), nullable=False, default="MANUAL")
    decided_at = db.Column(db.DateTime(timezone=True))
    __table_args__ = (CheckConstraint("status IN ('PENDING','APPROVED','REJECTED')", name="ck_farmer_offer_status"), CheckConstraint("quantity > 0 AND price_per_kg >= 0", name="ck_farmer_offer_amounts"))

    def to_dict(self):
        listing = db.session.get(HarvestListing, self.harvest_listing_id)
        partner = db.session.get(User, self.partner_id)
        return {"id": str(self.id), "mitra_id": self.partner_id, "mitra": partner.name if partner else None, "listingId": str(self.harvest_listing_id), "komoditas": db.session.get(Commodity, listing.commodity_id).code if listing else None, "jumlah": float(self.quantity), "hargaPerKg": float(self.price_per_kg), "total": float(self.total_price), "tanggalPengajuan": self.created_at.isoformat(), "status": self.status, "sumber": self.source}


class Proposal(TimestampMixin, db.Model):
    __tablename__ = "proposals"
    id = db.Column(db.Integer, primary_key=True)
    buyer_request_id = db.Column(db.Integer, db.ForeignKey("buyer_requests.id", ondelete="CASCADE"), nullable=False, index=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    version = db.Column(db.Integer, nullable=False, default=1)
    shortage_kg = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    partner_stock_used_kg = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    covered_kg = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    total_cost = db.Column(db.Numeric(16, 2), nullable=False, default=0)
    status = db.Column(db.String(30), nullable=False, default="PENDING_APPROVAL")
    partner_note = db.Column(db.Text)
    status_reason = db.Column(db.Text)
    decided_at = db.Column(db.DateTime(timezone=True))
    __table_args__ = (UniqueConstraint("buyer_request_id", "partner_id", "version", name="uq_proposal_version"), CheckConstraint("status IN ('PENDING_APPROVAL','EXECUTED','REJECTED','STALE')", name="ck_proposal_status"))

    def to_dict(self):
        items = ProposalItem.query.filter_by(proposal_id=self.id).all()
        return {"id": str(self.id), "permintaanId": str(self.buyer_request_id), "mitra_id": self.partner_id, "versi": self.version, "items": [{"listingId": str(i.harvest_listing_id), "farmer_id": i.farmer_id, "petaniNama": db.session.get(User, i.farmer_id).name if db.session.get(User, i.farmer_id) else None, "commodity_id": i.commodity_id, "jumlah": float(i.quantity), "hargaPerKg": float(i.price_per_kg), "subtotal": float(i.subtotal), "alasan": i.reason, "sisaAwalKg": float(i.available_at_planning_kg)} for i in items], "kekuranganKg": float(self.shortage_kg), "stokMitraTerpakaiKg": float(self.partner_stock_used_kg), "tercakupKg": float(self.covered_kg), "totalBiaya": float(self.total_cost), "status": self.status, "catatanMitra": self.partner_note, "alasanStatus": self.status_reason, "dibuat": self.created_at.isoformat(), "diputuskan": self.decided_at.isoformat() if self.decided_at else None}


Index("uq_one_pending_proposal_per_request_partner", Proposal.buyer_request_id, Proposal.partner_id, unique=True, postgresql_where=text("status = 'PENDING_APPROVAL'"), sqlite_where=text("status = 'PENDING_APPROVAL'"))


class ProposalItem(db.Model):
    __tablename__ = "proposal_items"
    id = db.Column(db.Integer, primary_key=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey("proposals.id", ondelete="CASCADE"), nullable=False, index=True)
    harvest_listing_id = db.Column(db.Integer, db.ForeignKey("harvest_listings.id"), nullable=False)
    farmer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    price_per_kg = db.Column(db.Numeric(14, 2), nullable=False)
    subtotal = db.Column(db.Numeric(16, 2), nullable=False)
    reason = db.Column(db.JSON, nullable=False, default=list)
    available_at_planning_kg = db.Column(db.Numeric(14, 2), nullable=False)


class Inventory(TimestampMixin, db.Model):
    __tablename__ = "inventory"
    id = db.Column(db.Integer, primary_key=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    available_quantity = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    reserved_quantity = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    __table_args__ = (UniqueConstraint("partner_id", "commodity_id", name="uq_inventory_partner_commodity"), CheckConstraint("available_quantity >= 0 AND reserved_quantity >= 0", name="ck_inventory_nonnegative"))


class StockReservation(TimestampMixin, db.Model):
    __tablename__ = "stock_reservations"
    id = db.Column(db.Integer, primary_key=True)
    offer_id = db.Column(db.Integer, db.ForeignKey("offers.id"), nullable=False, unique=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="RESERVED")
    __table_args__ = (CheckConstraint("status IN ('RESERVED','RELEASED','CONSUMED')", name="ck_stock_reservation_status"), CheckConstraint("quantity > 0", name="ck_stock_reservation_qty"))


class Order(TimestampMixin, db.Model):
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True)
    buyer_request_id = db.Column(db.Integer, db.ForeignKey("buyer_requests.id"), nullable=False)
    offer_id = db.Column(db.Integer, db.ForeignKey("offers.id"), nullable=False, unique=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    subtotal = db.Column(db.Numeric(16, 2), nullable=False)
    shipping_cost = db.Column(db.Numeric(14, 2), nullable=False, default=0)
    payment_status = db.Column(db.String(20), nullable=False, default="UNPAID")
    delivery_status = db.Column(db.String(30), nullable=False, default="PROCESSING")
    status = db.Column(db.String(20), nullable=False, default="ACTIVE")
    received_note = db.Column(db.Text)
    received_photo_url = db.Column(db.Text)
    __table_args__ = (CheckConstraint("payment_status IN ('UNPAID','PARTIAL','PAID')", name="ck_order_payment"), CheckConstraint("delivery_status IN ('PROCESSING','READY_TO_SHIP','SHIPPED','DELIVERED')", name="ck_order_delivery"), CheckConstraint("status IN ('ACTIVE','CANCELLED','COMPLETED')", name="ck_order_status"))

    def to_dict(self):
        items = OrderItem.query.filter_by(order_id=self.id).all()
        first = items[0] if items else None
        commodity = db.session.get(Commodity, first.commodity_id) if first else None
        return {"id": str(self.id), "permintaanId": str(self.buyer_request_id), "penawaranId": str(self.offer_id), "buyer_id": self.buyer_id, "mitra_id": self.partner_id, "komoditas": commodity.code if commodity else None, "jumlah": float(first.quantity) if first else 0, "grade": first.grade if first else None, "total": float(self.subtotal), "ongkir": float(self.shipping_cost), "pembayaran": self.payment_status, "pengiriman": self.delivery_status, "status": self.status, "catatanTerima": self.received_note, "fotoTerima": self.received_photo_url, "dibuat": self.created_at.isoformat()}


class OrderItem(db.Model):
    __tablename__ = "order_items"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    grade = db.Column(db.String(2), nullable=False)
    unit_price = db.Column(db.Numeric(14, 2), nullable=False)


class Delivery(TimestampMixin, db.Model):
    __tablename__ = "deliveries"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    courier_name = db.Column(db.String(120))
    tracking_number = db.Column(db.String(120))
    status = db.Column(db.String(30), nullable=False, default="PROCESSING")
    shipped_at = db.Column(db.DateTime(timezone=True))
    delivered_at = db.Column(db.DateTime(timezone=True))


class ProcurementBatch(TimestampMixin, db.Model):
    __tablename__ = "procurement_batches"
    id = db.Column(db.Integer, primary_key=True)
    farmer_offer_id = db.Column(db.Integer, db.ForeignKey("farmer_offers.id"), nullable=False, unique=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    harvest_listing_id = db.Column(db.Integer, db.ForeignKey("harvest_listings.id"), nullable=False)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    quantity = db.Column(db.Numeric(14, 2), nullable=False)
    purchase_price_per_kg = db.Column(db.Numeric(14, 2), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="PENDING_QC")
    __table_args__ = (CheckConstraint("status IN ('PENDING_QC','ACCEPTED','REJECTED')", name="ck_procurement_batch_status"),)


class LedgerEntry(db.Model):
    __tablename__ = "inventory_ledger"
    id = db.Column(db.Integer, primary_key=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    procurement_batch_id = db.Column(db.Integer, db.ForeignKey("procurement_batches.id"))
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"))
    entry_type = db.Column(db.String(30), nullable=False)
    quantity_delta = db.Column(db.Numeric(14, 2), nullable=False)
    note = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    __table_args__ = (CheckConstraint("entry_type IN ('IN_PURCHASE','QC_SHRINKAGE','DAMAGE_ADJUSTMENT','OUT_SALE')", name="ck_ledger_type"),)


class QCRecord(TimestampMixin, db.Model):
    __tablename__ = "qc_records"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), index=True)
    procurement_batch_id = db.Column(db.Integer, db.ForeignKey("procurement_batches.id"), index=True)
    partner_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    commodity_id = db.Column(db.Integer, db.ForeignKey("commodities.id"), nullable=False)
    grade_result = db.Column(db.String(2), nullable=False)
    result = db.Column(db.String(20), nullable=False, default="PASS")
    quantity_checked = db.Column(db.Numeric(14, 2), nullable=False)
    notes = db.Column(db.Text)
    photo_url = db.Column(db.Text)
    inspector_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)


class Notification(TimestampMixin, db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = db.Column(db.String(180), nullable=False)
    detail = db.Column(db.Text, nullable=False)
    tone = db.Column(db.String(20), nullable=False, default="grey")
    is_read = db.Column(db.Boolean, nullable=False, default=False)


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    actor_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    action = db.Column(db.String(120), nullable=False)
    object_type = db.Column(db.String(80), nullable=False)
    object_id = db.Column(db.String(80))
    detail = db.Column(db.JSON, nullable=False, default=dict)
    ip_address = db.Column(db.String(64))
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class AILog(db.Model):
    __tablename__ = "ai_logs"
    id = db.Column(db.Integer, primary_key=True)
    actor_id = db.Column(db.Integer, db.ForeignKey("users.id"), index=True)
    agent = db.Column(db.String(40), nullable=False)
    context = db.Column(db.Text, nullable=False)
    mode = db.Column(db.String(20), nullable=False)
    duration_ms = db.Column(db.Integer, nullable=False, default=0)
    status = db.Column(db.String(20), nullable=False)
    tools = db.Column(db.JSON, nullable=False, default=list)
    summary = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)

Index("ix_listing_status_date", HarvestListing.status, HarvestListing.harvest_date)
Index("ix_request_status_date", BuyerRequest.status, BuyerRequest.required_date)
