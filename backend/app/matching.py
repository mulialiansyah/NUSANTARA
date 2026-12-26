"""Deterministic T-11 matching service. No LLM is allowed to calculate quantities."""
from decimal import Decimal
from sqlalchemy import func
from .extensions import db
from .models import User, Commodity, BuyerRequest, HarvestListing, Proposal, ProposalItem, FarmerOffer, Inventory, Notification


def normalize_commodity_name(value):
    return " ".join(str(value or "").strip().split())


def ensure_commodity(value, source):
    name = normalize_commodity_name(value)
    if len(name) < 2:
        raise ValueError("Nama komoditas minimal 2 karakter.")
    code = name.upper()
    if len(code) > 40 or len(name) > 100:
        raise ValueError("Nama komoditas maksimal 40 karakter untuk kode dan 100 karakter untuk nama.")
    row = Commodity.query.filter_by(code=code).first()
    if row:
        return row, False
    row = Commodity(code=code, name=name.title(), unit="kg", shelf_life_days=None, origin=source)
    db.session.add(row)
    db.session.flush()
    return row, True


def _pending_listing_allocations(listing_id, exclude_proposal_id=None, exclude_farmer_offer_id=None):
    proposal_q = db.session.query(func.coalesce(func.sum(ProposalItem.quantity), 0)).join(Proposal, Proposal.id == ProposalItem.proposal_id).filter(
        ProposalItem.harvest_listing_id == listing_id,
        Proposal.status == "PENDING_APPROVAL",
    )
    if exclude_proposal_id is not None:
        proposal_q = proposal_q.filter(Proposal.id != exclude_proposal_id)
    pending_proposals = Decimal(str(proposal_q.scalar() or 0))
    offer_q = db.session.query(func.coalesce(func.sum(FarmerOffer.quantity), 0)).filter(
        FarmerOffer.harvest_listing_id == listing_id,
        FarmerOffer.status == "PENDING",
        FarmerOffer.source == "AGEN",
    )
    if exclude_farmer_offer_id is not None:
        offer_q = offer_q.filter(FarmerOffer.id != exclude_farmer_offer_id)
    pending_offers = Decimal(str(offer_q.scalar() or 0))
    return pending_proposals + pending_offers


def available_listing_quantity(listing, exclude_proposal_id=None, exclude_farmer_offer_id=None):
    return max(Decimal("0"), Decimal(listing.quantity_remaining) - _pending_listing_allocations(listing.id, exclude_proposal_id, exclude_farmer_offer_id))


def run_matching(request_id=None, notify_waiting=False):
    """Create at most one pending proposal per request/partner, reserving nothing."""
    query = BuyerRequest.query.filter_by(status="OPEN")
    if request_id is not None:
        query = query.filter_by(id=request_id)
    requests = query.order_by(BuyerRequest.id.desc()).all()
    created = []
    partners = User.query.filter_by(role="MITRA", account_status="ACTIVE").order_by(User.id.asc()).all()
    for req_candidate in requests:
        req = db.session.query(BuyerRequest).filter_by(id=req_candidate.id).with_for_update().first()
        if not req or req.status != "OPEN":
            continue
        request_created = []
        waiting_partner_ids = []
        fully_covered_from_partner_stock = False
        request_has_pending = False
        for partner in partners:
            pending = Proposal.query.filter_by(buyer_request_id=req.id, partner_id=partner.id, status="PENDING_APPROVAL").first()
            if pending:
                request_has_pending = True
                continue
            inv = db.session.query(Inventory).filter_by(partner_id=partner.id, commodity_id=req.commodity_id).with_for_update().first()
            free_stock = Decimal(inv.available_quantity) if inv else Decimal("0")
            stock_used = min(free_stock, Decimal(req.quantity))
            shortage = Decimal(req.quantity) - stock_used
            if shortage <= 0:
                fully_covered_from_partner_stock = True
                continue
            candidates = db.session.query(HarvestListing).filter_by(status="ACTIVE", commodity_id=req.commodity_id, grade=req.grade).filter(HarvestListing.quantity_remaining > 0).order_by(HarvestListing.price_per_unit.asc(), HarvestListing.harvest_date.asc(), HarvestListing.id.asc()).with_for_update().all()
            available = [(listing, available_listing_quantity(listing)) for listing in candidates]
            available = [(listing, qty) for listing, qty in available if qty > 0]
            available.sort(key=lambda pair: (Decimal(pair[0].price_per_unit), pair[0].harvest_date, pair[0].id))
            remaining = shortage
            allocations = []
            for listing, qty in available:
                if remaining <= 0:
                    break
                take = min(qty, remaining)
                if take <= 0:
                    continue
                price = Decimal(listing.price_per_unit)
                reasons = [f"Stok tersedia {qty} kg · Grade {listing.grade}", f"Harga Rp{price:,.0f}/kg" + (" — termurah" if not allocations and len(available) > 1 else ""), f"Tanggal panen {listing.harvest_date.isoformat()}"]
                left = qty - take
                reasons.append(f"{left} kg tetap bebas." if left > 0 else "Seluruh stok tersedia dialokasikan.")
                allocations.append((listing, take, price, qty, reasons))
                remaining -= take
            if not allocations:
                waiting_partner_ids.append(partner.id)
                continue
            previous_version = db.session.query(func.max(Proposal.version)).filter_by(buyer_request_id=req.id, partner_id=partner.id).scalar() or 0
            proposal = Proposal(buyer_request_id=req.id, partner_id=partner.id, version=previous_version + 1, shortage_kg=shortage, partner_stock_used_kg=stock_used, covered_kg=sum((x[1] for x in allocations), Decimal("0")), total_cost=sum((x[1] * x[2] for x in allocations), Decimal("0")), status="PENDING_APPROVAL")
            db.session.add(proposal)
            db.session.flush()
            for listing, qty, price, available_at_plan, reasons in allocations:
                db.session.add(ProposalItem(proposal_id=proposal.id, harvest_listing_id=listing.id, farmer_id=listing.farmer_id, commodity_id=listing.commodity_id, quantity=qty, price_per_kg=price, subtotal=qty * price, reason=reasons, available_at_planning_kg=available_at_plan))
                db.session.add(Notification(user_id=listing.farmer_id, title="Agen Mitra menemukan pasokanmu", detail=f"Listing #{listing.id} masuk rencana pengadaan untuk permintaan #{req.id}; menunggu persetujuan Mitra.", tone="amber"))
            db.session.add(Notification(user_id=partner.id, title="Rencana pengadaan siap", detail=f"Permintaan #{req.id}: {proposal.covered_kg} kg dialokasikan dari {len(allocations)} listing. Menunggu persetujuan.", tone="amber"))
            created.append(proposal)
            request_created.append(proposal)
        if notify_waiting and request_id == req.id and not request_created and not request_has_pending and not fully_covered_from_partner_stock:
            commodity_name = db.session.get(Commodity, req.commodity_id).name
            for partner_id in waiting_partner_ids:
                db.session.add(Notification(user_id=partner_id, title=f"Permintaan {req.id} menunggu pasokan", detail=f"{req.quantity} kg komoditas {commodity_name}, grade {req.grade}. Agen akan memantau listing petani.", tone="amber"))
    return created
