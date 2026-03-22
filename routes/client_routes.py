# routes/client_routes.py
import os, uuid
from datetime import datetime

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from werkzeug.utils import secure_filename

from extensions import db
from models.user_model import User
from models.case_model import Case, CaseUpdate
from models.document_model import Document, Notification

client_bp = Blueprint("client", __name__, url_prefix="/api/client")

ALLOWED_MIME_TYPES = {
    "application/pdf", "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg", "image/png",
}
MAX_FILE_BYTES = 10 * 1024 * 1024   # 10 MB


def _require_client(fn):
    """Decorator: ensures caller is an active client."""
    from functools import wraps
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        claims = get_jwt()
        if claims.get("role") != "client":
            return jsonify(error="Client access only."), 403
        return fn(*args, **kwargs)
    return wrapper


# ── Cases ─────────────────────────────────────────────────────────────────────

@client_bp.get("/cases")
@_require_client
def list_cases():
    client_id = int(get_jwt_identity())
    status    = request.args.get("status")
    query     = Case.query.filter_by(client_id=client_id)
    if status:
        query = query.filter_by(status=status)
    cases = query.order_by(Case.opened_at.desc()).all()
    return jsonify(cases=[c.to_dict() for c in cases]), 200


@client_bp.post("/cases")
@_require_client
def create_case():
    client_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    required = ("case_type", "title")
    missing  = [f for f in required if not data.get(f)]
    if missing:
        return jsonify(error=f"Missing fields: {', '.join(missing)}"), 400

    case = Case(
        case_number=Case.generate_case_number(),
        client_id=client_id,
        case_type=data["case_type"],
        title=data["title"],
        description=data.get("description"),
        priority=data.get("priority", "medium"),
        status="pending",
    )
    db.session.add(case)
    db.session.flush()

    update = CaseUpdate(
        case_id=case.id,
        author_id=client_id,
        update_type="status_change",
        content="Case created and awaiting lawyer assignment.",
    )
    db.session.add(update)
    db.session.commit()
    return jsonify(case=case.to_dict(detailed=True)), 201


@client_bp.get("/cases/<int:case_id>")
@_require_client
def get_case(case_id: int):
    client_id = int(get_jwt_identity())
    case = Case.query.filter_by(id=case_id, client_id=client_id).first_or_404()
    data = case.to_dict(detailed=True)
    data["updates"]   = [u.to_dict() for u in case.updates.order_by(CaseUpdate.created_at.desc()).limit(20)]
    data["documents"] = [d.to_dict() for d in case.documents]
    return jsonify(data), 200


# ── Documents ─────────────────────────────────────────────────────────────────

@client_bp.post("/cases/<int:case_id>/documents")
@_require_client
def upload_document(case_id: int):
    client_id = int(get_jwt_identity())
    case = Case.query.filter_by(id=case_id, client_id=client_id).first_or_404()

    if "file" not in request.files:
        return jsonify(error="No file provided."), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify(error="Empty filename."), 400
    if file.mimetype not in ALLOWED_MIME_TYPES:
        return jsonify(error="File type not allowed."), 415
    file.seek(0, 2)
    size = file.tell()
    file.seek(0)
    if size > MAX_FILE_BYTES:
        return jsonify(error="File exceeds 10 MB limit."), 413

    ext       = os.path.splitext(secure_filename(file.filename))[1]
    stored    = f"{uuid.uuid4().hex}{ext}"
    upload_dir = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_dir, exist_ok=True)
    file.save(os.path.join(upload_dir, stored))

    doc = Document(
        case_id=case.id,
        uploaded_by=client_id,
        file_name=stored,
        original_name=secure_filename(file.filename),
        mime_type=file.mimetype,
        file_size_bytes=size,
        storage_path=os.path.join(upload_dir, stored),
        doc_type=request.form.get("doc_type", "other"),
    )
    db.session.add(doc)

    update = CaseUpdate(case_id=case.id, author_id=client_id,
                        update_type="document_added",
                        content=f"Document uploaded: {doc.original_name}")
    db.session.add(update)
    db.session.commit()
    return jsonify(document=doc.to_dict()), 201


@client_bp.get("/documents")
@_require_client
def list_documents():
    client_id = int(get_jwt_identity())
    docs = (
        Document.query
        .join(Case, Document.case_id == Case.id)
        .filter(Case.client_id == client_id)
        .order_by(Document.uploaded_at.desc())
        .all()
    )
    return jsonify(documents=[d.to_dict() for d in docs]), 200


# ── Notifications ─────────────────────────────────────────────────────────────

@client_bp.get("/notifications")
@_require_client
def notifications():
    client_id = int(get_jwt_identity())
    user      = User.query.get(client_id)
    notifs    = user.notifications.order_by(Notification.created_at.desc()).limit(30).all()
    return jsonify(notifications=[n.to_dict() for n in notifs]), 200


@client_bp.post("/notifications/read-all")
@_require_client
def mark_all_read():
    client_id = int(get_jwt_identity())
    Notification.query.filter_by(user_id=client_id, is_read=False).update({"is_read": True})
    db.session.commit()
    return jsonify(message="All notifications marked as read."), 200