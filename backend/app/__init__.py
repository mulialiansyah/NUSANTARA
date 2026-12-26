import os
from datetime import timedelta
from flask import Flask, jsonify
from sqlalchemy.pool import NullPool
from .extensions import db, migrate, jwt, cors
from .routes import api


def normalize_database_url(url: str) -> str:
    url = url.strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


def create_app(test_config=None):
    app = Flask(__name__)
    database_url = os.getenv("DATABASE_URL", "")
    is_serverless = bool(os.getenv("VERCEL"))
    if is_serverless and not database_url:
        raise RuntimeError("DATABASE_URL wajib dikonfigurasi pada Vercel.")
    if is_serverless and (not os.getenv("SECRET_KEY") or not os.getenv("JWT_SECRET_KEY")):
        raise RuntimeError("SECRET_KEY dan JWT_SECRET_KEY wajib dikonfigurasi pada Vercel.")
    engine_options = {"pool_pre_ping": True, "pool_recycle": 300, "connect_args": {"prepare_threshold": None}}
    if is_serverless:
        engine_options["poolclass"] = NullPool
    app.config.update(
        SECRET_KEY=os.getenv("SECRET_KEY", "dev-only-change-me"),
        JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY", os.getenv("SECRET_KEY", "dev-only-change-me")),
        JWT_ACCESS_TOKEN_EXPIRES=timedelta(minutes=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_MINUTES", "60"))),
        JWT_TOKEN_LOCATION=["cookies"],
        JWT_ACCESS_COOKIE_NAME="nusantara_access",
        JWT_ACCESS_COOKIE_PATH="/",
        JWT_COOKIE_CSRF_PROTECT=True,
        JWT_CSRF_IN_COOKIES=True,
        JWT_ACCESS_CSRF_HEADER_NAME="X-CSRF-TOKEN",
        JWT_COOKIE_SECURE=is_serverless or os.getenv("FLASK_ENV") == "production",
        JWT_COOKIE_SAMESITE=os.getenv("JWT_COOKIE_SAMESITE", "None" if (is_serverless or os.getenv("FLASK_ENV") == "production") else "Lax"),
        SQLALCHEMY_DATABASE_URI=normalize_database_url(database_url) if database_url else "sqlite:///nusantara-dev.db",
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        SQLALCHEMY_ENGINE_OPTIONS=engine_options,
        MAX_CONTENT_LENGTH=8 * 1024 * 1024,
    )
    if test_config: app.config.update(test_config)
    db.init_app(app); migrate.init_app(app, db); jwt.init_app(app)

    @jwt.token_in_blocklist_loader
    def is_token_revoked(_jwt_header, jwt_payload):
        from .models import RevokedToken, User
        if db.session.get(RevokedToken, jwt_payload["jti"]):
            return True
        user = db.session.get(User, int(jwt_payload["sub"]))
        return not user or user.account_status != "ACTIVE"

    origins = [x.strip() for x in os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",") if x.strip()]
    cors.init_app(
        app,
        resources={r"/api/.*": {"origins": origins}},
        supports_credentials=True,
        allow_headers=["Content-Type", "X-CSRF-TOKEN"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    )
    app.register_blueprint(api)

    @app.get("/")
    def index(): return jsonify({"service": "NUSANTARA Backend API", "api_version": "v1", "health": "/api/v1/health"})

    @app.errorhandler(404)
    def not_found(_): return jsonify({"error": "not_found", "message": "Endpoint atau resource tidak ditemukan."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_): return jsonify({"error": "method_not_allowed", "message": "HTTP method tidak diizinkan."}), 405

    @app.errorhandler(413)
    def too_large(_): return jsonify({"error": "payload_too_large", "message": "Ukuran request melebihi batas 8 MB."}), 413

    @app.cli.command("create-admin")
    def create_admin():
        """Create the first administrator. Set ADMIN_NAME/EMAIL/PASSWORD/PHONE."""
        import bcrypt
        from .models import User
        name = os.getenv("ADMIN_NAME"); email = os.getenv("ADMIN_EMAIL", "").lower(); password = os.getenv("ADMIN_PASSWORD"); phone = os.getenv("ADMIN_PHONE", "-")
        if not all((name, email, password)):
            raise SystemExit("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD first.")
        if len(password) < 12: raise SystemExit("ADMIN_PASSWORD must be at least 12 characters.")
        if len(password.encode("utf-8")) > 72: raise SystemExit("ADMIN_PASSWORD must be at most 72 bytes.")
        if User.query.filter_by(email=email).first(): raise SystemExit("Admin email already exists.")
        user = User(name=name, email=email, phone=phone, password_hash=bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8"), role="ADMIN", account_status="ACTIVE")
        db.session.add(user); db.session.commit(); print(f"Admin created: {email}")

    @app.cli.command("seed-demo-users")
    def seed_demo_users():
        """Create or reset the four ACTIVE demo accounts using DEMO_PASSWORD."""
        import bcrypt
        from .models import User
        password = os.getenv("DEMO_PASSWORD", "")
        if len(password) < 12:
            raise SystemExit("Set DEMO_PASSWORD in backend/.env (minimum 12 characters).")
        if len(password.encode("utf-8")) > 72:
            raise SystemExit("DEMO_PASSWORD must be at most 72 bytes.")
        demo_users = [
            ("Admin NUSANTARA", "admin@demo.nusantara", "ADMIN"),
            ("Mitra Niaga Demo", "mitra@demo.nusantara", "MITRA"),
            ("Petani Demo", "petani@demo.nusantara", "PETANI"),
            ("Buyer Demo", "buyer@demo.nusantara", "PEMBELI"),
        ]
        password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8")
        for name, email, role in demo_users:
            user = User.query.filter_by(email=email).first()
            if user:
                user.name = name
                user.password_hash = password_hash
                user.role = role
                user.account_status = "ACTIVE"
            else:
                db.session.add(User(name=name, email=email, phone="-", password_hash=password_hash, role=role, account_status="ACTIVE"))
        db.session.commit()
        print("Demo accounts ready (all use DEMO_PASSWORD):")
        for _, email, _ in demo_users:
            print(f" - {email}")

    @app.cli.command("seed-commodities")
    def seed_commodities():
        """Insert the initial commodity catalog idempotently."""
        from .models import Commodity
        items = [("TOMAT", "Tomat", "kg", 5), ("CABAI", "Cabai", "kg", 7), ("SAYURAN", "Sayuran", "kg", 3)]
        for code, name, unit, shelf in items:
            if not Commodity.query.filter_by(code=code).first(): db.session.add(Commodity(code=code, name=name, unit=unit, shelf_life_days=shelf, origin="SEED"))
        db.session.commit(); print("Commodity seed completed.")

    return app
