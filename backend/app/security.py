from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt, get_jwt_identity, verify_jwt_in_request
from .models import User


def roles_required(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            if claims.get("role") not in roles:
                return jsonify({"error": "forbidden", "message": "Anda tidak memiliki izin untuk mengakses resource ini."}), 403
            user = User.query.get(int(get_jwt_identity()))
            if not user or user.account_status != "ACTIVE":
                return jsonify({"error": "account_inactive", "message": "Akun tidak aktif."}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def current_user():
    return User.query.get(int(get_jwt_identity()))
