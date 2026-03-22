# services/messaging_service.py
from datetime import datetime
from extensions import db
from models.document_model import Notification


# ── Conversation model (inline to avoid circular imports) ──────────────────────
# The actual SQLAlchemy models live in models/, but we keep service logic here.

def get_or_create_conversation(participant_a: int, participant_b: int, case_id: int = None):
    """Return an existing conversation or create a new one."""
    from sqlalchemy import or_, and_
    from models.user_model import User     # avoid circular at module level

    # Dynamic import of Conversation model
    from app import db as _db  # noqa: F401 – used only for the query
    from sqlalchemy import text

    # Use raw query to stay model-agnostic (model defined in DB)
    result = db.session.execute(
        text("""
            SELECT id FROM conversations
            WHERE ((participant_a = :a AND participant_b = :b)
                OR (participant_a = :b AND participant_b = :a))
              AND (case_id = :cid OR (:cid IS NULL AND case_id IS NULL))
            LIMIT 1
        """),
        {"a": participant_a, "b": participant_b, "cid": case_id},
    ).fetchone()

    if result:
        return result[0]

    # Create new
    row = db.session.execute(
        text("""
            INSERT INTO conversations (participant_a, participant_b, case_id, created_at)
            VALUES (:a, :b, :cid, :now)
        """),
        {"a": participant_a, "b": participant_b, "cid": case_id, "now": datetime.utcnow()},
    )
    db.session.commit()
    return row.lastrowid


def send_message(conversation_id: int, sender_id: int, content: str) -> dict:
    """Persist a message and update the conversation timestamp."""
    from sqlalchemy import text

    result = db.session.execute(
        text("""
            INSERT INTO messages (conversation_id, sender_id, content, sent_at)
            VALUES (:conv, :sender, :content, :now)
        """),
        {"conv": conversation_id, "sender": sender_id, "content": content, "now": datetime.utcnow()},
    )
    db.session.execute(
        text("UPDATE conversations SET last_message_at = :now WHERE id = :id"),
        {"now": datetime.utcnow(), "id": conversation_id},
    )
    db.session.commit()
    msg_id = result.lastrowid

    # Notify the other participant
    conv = db.session.execute(
        text("SELECT participant_a, participant_b FROM conversations WHERE id = :id"),
        {"id": conversation_id},
    ).fetchone()

    if conv:
        recipient = conv[1] if conv[0] == sender_id else conv[0]
        _push_notification(
            user_id=recipient,
            notif_type="new_message",
            title="New Message",
            body=content[:80] + ("…" if len(content) > 80 else ""),
            link=f"/messages/{conversation_id}",
        )

    return {"id": msg_id, "conversation_id": conversation_id, "sender_id": sender_id,
            "content": content, "sent_at": datetime.utcnow().isoformat()}


def get_messages(conversation_id: int, limit: int = 50, before_id: int = None) -> list:
    """Fetch the last `limit` messages in a conversation."""
    from sqlalchemy import text
    clause = "AND id < :before" if before_id else ""
    rows = db.session.execute(
        text(f"""
            SELECT id, sender_id, content, is_read, sent_at
            FROM messages
            WHERE conversation_id = :conv {clause}
            ORDER BY sent_at DESC
            LIMIT :lim
        """),
        {"conv": conversation_id, "before": before_id, "lim": limit},
    ).fetchall()
    return [
        {"id": r[0], "sender_id": r[1], "content": r[2], "is_read": bool(r[3]),
         "sent_at": r[4].isoformat() if r[4] else None}
        for r in reversed(rows)
    ]


def mark_messages_read(conversation_id: int, reader_id: int) -> int:
    """Mark unread messages in a conversation as read (by the recipient)."""
    from sqlalchemy import text
    result = db.session.execute(
        text("""
            UPDATE messages
            SET is_read = TRUE
            WHERE conversation_id = :conv AND sender_id != :reader AND is_read = FALSE
        """),
        {"conv": conversation_id, "reader": reader_id},
    )
    db.session.commit()
    return result.rowcount


# ── Internal helpers ──────────────────────────────────────────────────────────

def _push_notification(user_id: int, notif_type: str, title: str, body: str = None, link: str = None):
    notif = Notification(
        user_id=user_id,
        type=notif_type,
        title=title,
        body=body,
        link=link,
    )
    db.session.add(notif)
    # Committed by caller or separately