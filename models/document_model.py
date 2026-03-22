# models/document_model.py
from datetime import datetime
from extensions import db


class Document(db.Model):
    __tablename__ = "documents"

    id              = db.Column(db.Integer, primary_key=True, autoincrement=True)
    case_id         = db.Column(db.Integer, db.ForeignKey("cases.id", ondelete="SET NULL"), nullable=True)
    uploaded_by     = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_name       = db.Column(db.String(255), nullable=False)   # stored name on disk
    original_name   = db.Column(db.String(255), nullable=False)   # user's filename
    mime_type       = db.Column(db.String(100), nullable=False)
    file_size_bytes = db.Column(db.Integer, nullable=False)
    storage_path    = db.Column(db.String(500), nullable=False)
    doc_type        = db.Column(
        db.Enum("evidence", "contract", "petition", "judgment", "identity", "other"),
        nullable=False, default="other",
    )
    status      = db.Column(
        db.Enum("pending", "under_review", "verified", "rejected"),
        nullable=False, default="pending",
    )
    reviewed_by = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at = db.Column(db.DateTime, nullable=True)
    uploaded_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    case     = db.relationship("Case", back_populates="documents")
    uploader = db.relationship("User", foreign_keys=[uploaded_by])
    reviewer = db.relationship("User", foreign_keys=[reviewed_by])

    @property
    def file_size_display(self) -> str:
        size = self.file_size_bytes
        for unit in ("B", "KB", "MB", "GB"):
            if size < 1024:
                return f"{size:.1f} {unit}"
            size /= 1024
        return f"{size:.1f} TB"

    def to_dict(self) -> dict:
        return {
            "id":            self.id,
            "case_id":       self.case_id,
            "original_name": self.original_name,
            "mime_type":     self.mime_type,
            "file_size":     self.file_size_display,
            "doc_type":      self.doc_type,
            "status":        self.status,
            "uploaded_at":   self.uploaded_at.isoformat(),
            "uploaded_by":   self.uploader.full_name if self.uploader else None,
        }

    def __repr__(self) -> str:
        return f"<Document {self.original_name} [{self.status}]>"


class Notification(db.Model):
    __tablename__ = "notifications"

    id         = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id    = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type       = db.Column(db.String(60), nullable=False)
    title      = db.Column(db.String(200), nullable=False)
    body       = db.Column(db.Text, nullable=True)
    link       = db.Column(db.String(300), nullable=True)
    is_read    = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    user = db.relationship("User", back_populates="notifications")

    def to_dict(self) -> dict:
        return {
            "id":         self.id,
            "type":       self.type,
            "title":      self.title,
            "body":       self.body,
            "link":       self.link,
            "is_read":    self.is_read,
            "created_at": self.created_at.isoformat(),
        }


class Payment(db.Model):
    __tablename__ = "payments"

    id             = db.Column(db.Integer, primary_key=True, autoincrement=True)
    case_id        = db.Column(db.Integer, db.ForeignKey("cases.id", ondelete="RESTRICT"), nullable=False)
    client_id      = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    lawyer_id      = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    amount         = db.Column(db.Numeric(12, 2), nullable=False)
    currency       = db.Column(db.String(3), nullable=False, default="INR")
    gateway_txn_id = db.Column(db.String(120), unique=True, nullable=True)
    payment_type   = db.Column(db.Enum("consultation", "retainer", "milestone", "final"), nullable=False)
    status         = db.Column(db.Enum("pending", "completed", "failed", "refunded"), nullable=False, default="pending")
    paid_at        = db.Column(db.DateTime, nullable=True)
    created_at     = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    case   = db.relationship("Case", back_populates="payments")
    client = db.relationship("User", foreign_keys=[client_id])
    lawyer = db.relationship("User", foreign_keys=[lawyer_id])

    def to_dict(self) -> dict:
        return {
            "id":           self.id,
            "case_id":      self.case_id,
            "amount":       float(self.amount),
            "currency":     self.currency,
            "payment_type": self.payment_type,
            "status":       self.status,
            "paid_at":      self.paid_at.isoformat() if self.paid_at else None,
        }