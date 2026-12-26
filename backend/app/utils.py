from datetime import date
from flask import jsonify, request
from sqlalchemy.exc import IntegrityError
from .extensions import db
from .models import AuditLog


def body():
    return request.get_json(silent=True) or {}


def error(message, status=400, code="bad_request"):
    return jsonify({"error": code, "message": message}), status


def parse_date(value, field):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field} harus menggunakan format YYYY-MM-DD.")


def commit_or_error():
    try:
        db.session.commit()
        return None
    except IntegrityError:
        db.session.rollback()
        return error("Data bertentangan dengan aturan database atau sudah terdaftar.", 409, "conflict")


def audit(actor_id, action, object_type, object_id=None, detail=None):
    db.session.add(AuditLog(actor_id=actor_id, action=action, object_type=object_type, object_id=str(object_id) if object_id is not None else None, detail=detail or {}, ip_address=request.headers.get("X-Forwarded-For", request.remote_addr)))
