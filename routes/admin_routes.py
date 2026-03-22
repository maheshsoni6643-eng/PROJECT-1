# routes/admin_routes.py
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from sqlalchemy import func
from extensions import db
from models.user_model import User, LawyerProfile
from models.case_model import Case
from models.document_model import Document

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


def _require_admin(fn):
    from functools import wraps
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        if get_jwt().get("role") != "admin":
            return jsonify(error="Admin access only."), 403
        return fn(*args, **kwargs)
    return wrapper


# ── Platform Stats ────────────────────────────────────────────────────────────

@admin_bp.get("/stats")
@_require_admin
def platform_stats():
    total_users    = User.query.filter_by(role="client").count()
    total_lawyers  = User.query.filter_by(role="lawyer").count()
    total_cases    = Case.query.count()
    active_cases   = Case.query.filter(Case.status.in_(["active", "in_progress"])).count()
    pending_docs   = Document.query.filter_by(status="pending").count()
    return jsonify({
        "total_clients":  total_users,
        "total_lawyers":  total_lawyers,
        "total_cases":    total_cases,
        "active_cases":   active_cases,
        "pending_docs":   pending_docs,
    }), 200


# ── Users ─────────────────────────────────────────────────────────────────────

@admin_bp.get("/users")
@_require_admin
def list_users():
    role   = request.args.get("role", "client")
    page   = int(request.args.get("page", 1))
    per    = int(request.args.get("per_page", 20))
    search = request.args.get("q", "")

    query = User.query.filter_by(role=role)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            db.or_(User.full_name.ilike(pattern), User.email.ilike(pattern))
        )
    paginated = query.order_by(User.created_at.desc()).paginate(page=page, per_page=per, error_out=False)
    return jsonify({
        "users":       [u.to_dict() for u in paginated.items],
        "total":       paginated.total,
        "pages":       paginated.pages,
        "current_page": page,
    }), 200


@admin_bp.put("/users/<int:user_id>/status")
@_require_admin
def toggle_user_status(user_id: int):
    user = User.query.get_or_404(user_id)
    data = request.get_json(silent=True) or {}
    new_status = data.get("is_active")
    if new_status is None:
        user.is_active = not user.is_active
    else:
        user.is_active = bool(new_status)
    db.session.commit()
    action = "activated" if user.is_active else "suspended"
    return jsonify(message=f"User {action}.", user=user.to_dict()), 200


# ── Lawyer Verification ───────────────────────────────────────────────────────

@admin_bp.get("/verifications/pending")
@_require_admin
def pending_verifications():
    profiles = (
        LawyerProfile.query
        .filter(LawyerProfile.verified_at.is_(None))
        .join(User, LawyerProfile.user_id == User.id)
        .filter_by(is_active=True)
        .all()
    )
    data = []
    for p in profiles:
        d = p.to_dict()
        d["user"] = p.user.to_dict()
        data.append(d)
    return jsonify(profiles=data), 200


@admin_bp.post("/verifications/<int:lawyer_id>/approve")
@_require_admin
def approve_lawyer(lawyer_id: int):
    admin_id = int(get_jwt_identity())
    profile  = LawyerProfile.query.filter_by(user_id=lawyer_id).first_or_404()
    profile.verified_at = datetime.utcnow()
    profile.verified_by = admin_id
    profile.user.is_verified = True
    db.session.commit()
    return jsonify(message="Lawyer approved."), 200


@admin_bp.post("/verifications/<int:lawyer_id>/reject")
@_require_admin
def reject_lawyer(lawyer_id: int):
    profile = LawyerProfile.query.filter_by(user_id=lawyer_id).first_or_404()
    profile.user.is_active = False
    db.session.commit()
    return jsonify(message="Lawyer verification rejected."), 200


# ── Documents ─────────────────────────────────────────────────────────────────

@admin_bp.get("/documents")
@_require_admin
def list_documents():
    status = request.args.get("status")
    query  = Document.query
    if status:
        query = query.filter_by(status=status)
    docs = query.order_by(Document.uploaded_at.desc()).limit(100).all()
    return jsonify(documents=[d.to_dict() for d in docs]), 200


@admin_bp.post("/documents/<int:doc_id>/verify")
@_require_admin
def verify_document(doc_id: int):
    admin_id = int(get_jwt_identity())
    doc = Document.query.get_or_404(doc_id)
    doc.status      = "verified"
    doc.reviewed_by = admin_id
    doc.reviewed_at = datetime.utcnow()
    db.session.commit()
    return jsonify(message="Document verified.", document=doc.to_dict()), 200


# ── Cases ─────────────────────────────────────────────────────────────────────

@admin_bp.get("/cases")
@_require_admin
def list_cases():
    status = request.args.get("status")
    page   = int(request.args.get("page", 1))
    per    = int(request.args.get("per_page", 20))
    query  = Case.query
    if status:
        query = query.filter_by(status=status)
    paginated = query.order_by(Case.opened_at.desc()).paginate(page=page, per_page=per, error_out=False)
    return jsonify({
        "cases": [c.to_dict(detailed=True) for c in paginated.items],
        "total": paginated.total,
        "pages": paginated.pages,
    }), 200