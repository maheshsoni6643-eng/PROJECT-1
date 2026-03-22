# app.py – LexBridge Flask Application Entry Point
import os
from flask import Flask, jsonify
from flask_cors import CORS

from extensions import db, jwt, mail, limiter
from routes.auth_routes   import auth_bp
from routes.client_routes import client_bp
from routes.lawyer_routes import lawyer_bp
from routes.admin_routes  import admin_bp


def create_app(config_name: str = None) -> Flask:
    app = Flask(__name__, static_folder="static", template_folder="templates")

    # ── Configuration ─────────────────────────────────────────────────────────
    env = config_name or os.getenv("FLASK_ENV", "development")

    app.config.update(
        SECRET_KEY             = os.getenv("SECRET_KEY", "change-me-in-production"),
        JWT_SECRET_KEY         = os.getenv("JWT_SECRET_KEY", "jwt-secret-change-me"),
        JWT_ACCESS_TOKEN_EXPIRES  = int(os.getenv("JWT_ACCESS_EXPIRES", 3600)),
        JWT_REFRESH_TOKEN_EXPIRES = int(os.getenv("JWT_REFRESH_EXPIRES", 604800)),

        # ✅ FIXED DATABASE (IMPORTANT)
        SQLALCHEMY_DATABASE_URI = os.getenv(
            "DATABASE_URL",
            "mysql+mysqlconnector://root:Aryan%401206@localhost:3306/lexbridge"
        ),
        SQLALCHEMY_TRACK_MODIFICATIONS = False,
        SQLALCHEMY_ENGINE_OPTIONS = {
            "pool_recycle": 280,
            "pool_pre_ping": True
        },

        # File uploads
        UPLOAD_FOLDER = os.getenv(
            "UPLOAD_FOLDER",
            os.path.join(os.path.dirname(__file__), "uploads")
        ),
        MAX_CONTENT_LENGTH = 10 * 1024 * 1024,

        # Mail
        MAIL_SERVER   = os.getenv("MAIL_SERVER", "smtp.gmail.com"),
        MAIL_PORT     = int(os.getenv("MAIL_PORT", 587)),
        MAIL_USE_TLS  = True,
        MAIL_USERNAME = os.getenv("MAIL_USERNAME", ""),
        MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", ""),
        MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", "noreply@lexbridge.in"),

        BASE_URL = os.getenv("BASE_URL", "http://localhost:5000"),
    )

    if env == "testing":
        app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
        app.config["TESTING"] = True

    # ── Extensions ────────────────────────────────────────────────────────────
    CORS(app, resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", "*")}})
    db.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    limiter.init_app(app)

    # ── Blueprints ────────────────────────────────────────────────────────────
    app.register_blueprint(auth_bp)
    app.register_blueprint(client_bp)
    app.register_blueprint(lawyer_bp)
    app.register_blueprint(admin_bp)

    # ── Messaging routes ──────────────────────────────────────────────────────
    from flask import request
    from flask_jwt_extended import jwt_required, get_jwt_identity
    from services.messaging_service import (
        get_or_create_conversation, send_message, get_messages, mark_messages_read
    )

    @app.post("/api/messages/send")
    @jwt_required()
    def api_send_message():
        sender_id = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        recipient_id = data.get("recipient_id")
        content = (data.get("content") or "").strip()
        case_id = data.get("case_id")

        if not recipient_id or not content:
            return jsonify(error="recipient_id and content are required."), 400

        conv_id = get_or_create_conversation(sender_id, recipient_id, case_id)
        msg = send_message(conv_id, sender_id, content)
        return jsonify(message=msg), 201

    @app.get("/api/messages/<int:conversation_id>")
    @jwt_required()
    def api_get_messages(conversation_id: int):
        reader_id = int(get_jwt_identity())
        before = request.args.get("before_id", type=int)
        msgs = get_messages(conversation_id, limit=50, before_id=before)
        mark_messages_read(conversation_id, reader_id)
        return jsonify(messages=msgs), 200

    # ── Error Handlers ────────────────────────────────────────────────────────
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify(error=str(e)), 400

    @app.errorhandler(401)
    def unauthorized(e):
        return jsonify(error="Unauthorized."), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify(error="Forbidden."), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify(error="Resource not found."), 404

    @app.errorhandler(413)
    def too_large(e):
        return jsonify(error="File too large. Maximum is 10 MB."), 413

    @app.errorhandler(429)
    def rate_limit(e):
        return jsonify(error="Too many requests. Please slow down."), 429

    @app.errorhandler(500)
    def server_error(e):
        return jsonify(error="Internal server error."), 500

    # ── JWT error handlers ────────────────────────────────────────────────────
    @jwt.expired_token_loader
    def expired_token(jwt_header, jwt_payload):
        return jsonify(error="Token has expired."), 401

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return jsonify(error=f"Invalid token: {reason}"), 401

    @jwt.unauthorized_loader
    def missing_token(reason):
        return jsonify(error="Authorization token missing."), 401

    # ── Health check ──────────────────────────────────────────────────────────
    @app.get("/api/health")
    def health():
        return jsonify(status="ok", env=env), 200

    # ── Create upload folder ──────────────────────────────────────────────────
    with app.app_context():
        os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    return app


# ── Entry Point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    application = create_app()

    with application.app_context():
        db.create_all()

    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_ENV", "development") == "development"

    application.run(host="0.0.0.0", port=port, debug=debug)