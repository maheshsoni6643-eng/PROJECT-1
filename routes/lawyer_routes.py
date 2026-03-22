# routes/lawyer_routes.py
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from extensions import db
from models.user_model import User, LawyerProfile
from models.case_model import Case, CaseUpdate

lawyer_bp = Blueprint("lawyer", __name__, url_prefix="/api/lawyer")


def _require_lawyer(fn):
    from functools import wraps
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        if get_jwt().get("role") != "lawyer":
            return jsonify(error="Lawyer access only."), 403
        return fn(*args, **kwargs)
    return wrapper


# ── Profile ───────────────────────────────────────────────────────────────────

@lawyer_bp.get("/profile")
@_require_lawyer
def get_profile():
    user = User.query.get(int(get_jwt_identity()))
    return jsonify(user.to_dict(include_private=True)), 200


@lawyer_bp.put("/profile")
@_require_lawyer
def update_profile():
    lawyer_id = int(get_jwt_identity())
    user      = User.query.get(lawyer_id)
    data      = request.get_json(silent=True) or {}
    profile   = user.lawyer_profile

    if not profile:
        return jsonify(error="Lawyer profile not found."), 404

    # User-level fields
    for field in ("full_name", "phone", "avatar_url"):
        if field in data:
            setattr(user, field, data[field])

    # Profile-level fields
    profile_fields = ("bio", "specializations", "experience_years", "court_levels",
                      "languages", "consultation_fee", "availability_status")
    for field in profile_fields:
        if field in data:
            setattr(profile, field, data[field])

    db.session.commit()
    return jsonify(message="Profile updated.", user=user.to_dict(include_private=True)), 200


# ── Cases ─────────────────────────────────────────────────────────────────────

@lawyer_bp.get("/cases")
@_require_lawyer
def list_cases():
    lawyer_id = int(get_jwt_identity())
    status    = request.args.get("status")
    query     = Case.query.filter_by(lawyer_id=lawyer_id)
    if status:
        query = query.filter_by(status=status)
    cases = query.order_by(Case.updated_at.desc()).all()
    return jsonify(cases=[c.to_dict() for c in cases]), 200


@lawyer_bp.get("/cases/<int:case_id>")
@_require_lawyer
def get_case(case_id: int):
    lawyer_id = int(get_jwt_identity())
    case = Case.query.filter_by(id=case_id, lawyer_id=lawyer_id).first_or_404()
    data = case.to_dict(detailed=True)
    data["updates"] = [u.to_dict() for u in case.updates.order_by(CaseUpdate.created_at.desc()).limit(20)]
    return jsonify(data), 200


@lawyer_bp.post("/cases/<int:case_id>/update")
@_require_lawyer
def add_case_update(case_id: int):
    lawyer_id = int(get_jwt_identity())
    case = Case.query.filter_by(id=case_id, lawyer_id=lawyer_id).first_or_404()
    data = request.get_json(silent=True) or {}

    if not data.get("content"):
        return jsonify(error="content is required."), 400

    update = CaseUpdate(
        case_id=case.id,
        author_id=lawyer_id,
        update_type=data.get("update_type", "note"),
        content=data["content"],
    )
    db.session.add(update)

    # Optionally change case status / stage
    if "status" in data:
        case.status = data["status"]
        if data["status"] == "closed":
            case.closed_at = datetime.utcnow()
    if "stage" in data:
        case.stage = data["stage"]
    if "next_hearing" in data:
        case.next_hearing = datetime.strptime(data["next_hearing"], "%Y-%m-%d").date()

    db.session.commit()
    return jsonify(update=update.to_dict()), 201


# ── Pending Requests ──────────────────────────────────────────────────────────

@lawyer_bp.get("/requests")
@_require_lawyer
def pending_requests():
    """Cases that have no lawyer assigned yet (open marketplace)."""
    cases = Case.query.filter_by(lawyer_id=None, status="pending").order_by(Case.opened_at.desc()).limit(20).all()
    return jsonify(cases=[c.to_dict(detailed=True) for c in cases]), 200


@lawyer_bp.post("/requests/<int:case_id>/accept")
@_require_lawyer
def accept_case(case_id: int):
    lawyer_id = int(get_jwt_identity())
    case = Case.query.filter_by(id=case_id, status="pending").first_or_404()
    if case.lawyer_id is not None:
        return jsonify(error="Case already assigned."), 409
    case.lawyer_id = lawyer_id
    case.status    = "active"

    update = CaseUpdate(case_id=case.id, author_id=lawyer_id,
                        update_type="lawyer_assigned",
                        content="Lawyer accepted the case.")
    db.session.add(update)

    profile = LawyerProfile.query.filter_by(user_id=lawyer_id).first()
    if profile:
        profile.total_cases += 1

    db.session.commit()
    return jsonify(message="Case accepted.", case=case.to_dict()), 200