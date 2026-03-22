# models/case_model.py
from datetime import datetime
from extensions import db


class Case(db.Model):
    __tablename__ = "cases"

    id           = db.Column(db.Integer, primary_key=True, autoincrement=True)
    case_number  = db.Column(db.String(30), unique=True, nullable=False)
    client_id    = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    lawyer_id    = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    case_type    = db.Column(db.String(80), nullable=False)
    title        = db.Column(db.String(255), nullable=False)
    description  = db.Column(db.Text, nullable=True)
    priority     = db.Column(db.Enum("low", "medium", "high", "urgent"), nullable=False, default="medium")
    status       = db.Column(db.Enum("pending", "active", "in_progress", "closed", "dismissed"), nullable=False, default="pending")
    stage        = db.Column(db.String(80), nullable=True)
    next_hearing = db.Column(db.Date, nullable=True)
    opened_at    = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    closed_at    = db.Column(db.DateTime, nullable=True)
    updated_at   = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    client  = db.relationship("User", foreign_keys=[client_id], back_populates="cases_as_client")
    lawyer  = db.relationship("User", foreign_keys=[lawyer_id], back_populates="cases_as_lawyer")
    updates = db.relationship("CaseUpdate", back_populates="case", lazy="dynamic", cascade="all, delete-orphan")
    documents = db.relationship("Document", back_populates="case", lazy="dynamic")
    payments  = db.relationship("Payment", back_populates="case", lazy="dynamic")

    @staticmethod
    def generate_case_number() -> str:
        from datetime import datetime
        import random, string
        year = datetime.utcnow().year
        suffix = ''.join(random.choices(string.digits, k=4))
        return f"CASE-{year}-{suffix}"

    def to_dict(self, detailed: bool = False) -> dict:
        data = {
            "id":           self.id,
            "case_number":  self.case_number,
            "case_type":    self.case_type,
            "title":        self.title,
            "priority":     self.priority,
            "status":       self.status,
            "stage":        self.stage,
            "next_hearing": self.next_hearing.isoformat() if self.next_hearing else None,
            "opened_at":    self.opened_at.isoformat() if self.opened_at else None,
            "updated_at":   self.updated_at.isoformat() if self.updated_at else None,
        }
        if detailed:
            data["description"] = self.description
            data["client"] = {"id": self.client_id, "name": self.client.full_name if self.client else None}
            data["lawyer"] = {"id": self.lawyer_id, "name": self.lawyer.full_name if self.lawyer else None}
        return data

    def __repr__(self) -> str:
        return f"<Case {self.case_number} [{self.status}]>"


class CaseUpdate(db.Model):
    __tablename__ = "case_updates"

    id          = db.Column(db.Integer, primary_key=True, autoincrement=True)
    case_id     = db.Column(db.Integer, db.ForeignKey("cases.id", ondelete="CASCADE"), nullable=False)
    author_id   = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    update_type = db.Column(
        db.Enum("status_change", "note", "hearing_scheduled", "document_added", "lawyer_assigned"),
        nullable=False,
    )
    content    = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    case   = db.relationship("Case", back_populates="updates")
    author = db.relationship("User", foreign_keys=[author_id])

    def to_dict(self) -> dict:
        return {
            "id":          self.id,
            "update_type": self.update_type,
            "content":     self.content,
            "created_at":  self.created_at.isoformat(),
            "author":      self.author.full_name if self.author else None,
        }