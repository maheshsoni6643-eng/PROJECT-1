# routes/auth_routes.py
import secrets
from datetime import datetime, timedelta

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, get_jwt,
)

from extensions import db, limiter
from models.user_model import User, LawyerProfile, AuthToken
from services.notification_service import send_email_verification, send_password_reset_email

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


# ── Helpers ───────────────────────────────────────────────────────────────────

def _user_tokens(user: User) -> dict:
    identity = str(user.id)
    additional_claims = {"role": user.role, "uuid": user.uuid}
    return {
        "access_token":  create_access_token(identity=identity, additional_claims=additional_claims),
        "refresh_token": create_refresh_token(identity=identity, additional_claims=additional_claims),
        "user": user.to_dict(include_private=True),
    }


# ── Register ──────────────────────────────────────────────────────────────────

@auth_bp.post("/register")
@limiter.limit("10 per hour")
def register():
    data = request.get_json(silent=True) or {}
    required = ("full_name", "email", "password", "role")
    missing  = [f for f in required if not data.get(f)]
    if missing:
        return jsonify(error=f"Missing fields: {', '.join(missing)}"), 400

    if data["role"] not in ("client", "lawyer"):
        return jsonify(error="Invalid role. Must be 'client' or 'lawyer'."), 400

    if User.query.filter_by(email=data["email"].lower()).first():
        return jsonify(error="Email already registered."), 409

    user = User(
        full_name=data["full_name"].strip(),
        email=data["email"].strip().lower(),
        phone=data.get("phone"),
        role=data["role"],
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.flush()   # get user.id before committing

    if data["role"] == "lawyer":
        if not data.get("bar_council_no"):
            return jsonify(error="bar_council_no is required for lawyers."), 400
        profile = LawyerProfile(
            user_id=user.id,
            bar_council_no=data["bar_council_no"],
            specializations=data.get("specializations", []),
            experience_years=int(data.get("experience_years", 0)),
            languages=data.get("languages", ["English"]),
        )
        db.session.add(profile)

    # Email verification token
    token = AuthToken(
        user_id=user.id,
        token=secrets.token_urlsafe(32),
        token_type="email_verify",
        expires_at=datetime.utcnow() + timedelta(hours=24),
    )
    db.session.add(token)
    db.session.commit()

    send_email_verification(user, token.token)
    return jsonify(message="Registration successful. Please verify your email.", user_id=user.id), 201


# ── Login ─────────────────────────────────────────────────────────────────────

@auth_bp.post("/login")
@limiter.limit("20 per hour")
def login():
    data = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify(error="Email and password are required."), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify(error="Invalid credentials."), 401

    if not user.is_active:
        return jsonify(error="Account suspended. Contact support."), 403

    user.last_login = datetime.utcnow()
    db.session.commit()
    return jsonify(_user_tokens(user)), 200


# ── Refresh Token ─────────────────────────────────────────────────────────────

@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    claims   = get_jwt()
    access_token = create_access_token(
        identity=identity,
        additional_claims={"role": claims.get("role"), "uuid": claims.get("uuid")},
    )
    return jsonify(access_token=access_token), 200


# ── Verify Email ──────────────────────────────────────────────────────────────

@auth_bp.get("/verify-email/<token>")
def verify_email(token: str):
    record = AuthToken.query.filter_by(token=token, token_type="email_verify").first()
    if not record or not record.is_valid:
        return jsonify(error="Token is invalid or has expired."), 400

    record.user.email_verified = True
    record.used_at = datetime.utcnow()
    db.session.commit()
    return jsonify(message="Email verified successfully."), 200


# ── Forgot Password ───────────────────────────────────────────────────────────

@auth_bp.post("/forgot-password")
@limiter.limit("5 per hour")
def forgot_password():
    data  = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    user  = User.query.filter_by(email=email).first()
    # Always return 200 to prevent user enumeration
    if user:
        token = AuthToken(
            user_id=user.id,
            token=secrets.token_urlsafe(32),
            token_type="password_reset",
            expires_at=datetime.utcnow() + timedelta(hours=1),
        )
        db.session.add(token)
        db.session.commit()
        send_password_reset_email(user, token.token)
    return jsonify(message="If that email exists, a reset link has been sent."), 200


# ── Reset Password ────────────────────────────────────────────────────────────

@auth_bp.post("/reset-password")
def reset_password():
    data     = request.get_json(silent=True) or {}
    token    = data.get("token", "")
    new_pass = data.get("password", "")

    if len(new_pass) < 8:
        return jsonify(error="Password must be at least 8 characters."), 400

    record = AuthToken.query.filter_by(token=token, token_type="password_reset").first()
    if not record or not record.is_valid:
        return jsonify(error="Token is invalid or has expired."), 400

    record.user.set_password(new_pass)
    record.used_at = datetime.utcnow()
    db.session.commit()
    return jsonify(message="Password reset successful."), 200


# ── Me ────────────────────────────────────────────────────────────────────────

@auth_bp.get("/me")
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify(error="User not found."), 404
    return jsonify(user.to_dict(include_private=True)), 200