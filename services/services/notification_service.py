# services/notification_service.py
import logging
from flask import current_app, render_template_string
from flask_mail import Message as MailMessage
from extensions import mail

logger = logging.getLogger(__name__)

# ── Email Templates (inline for portability) ──────────────────────────────────

_VERIFY_TEMPLATE = """
<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0a0a0f;color:#e8e0d0;padding:2rem">
<div style="max-width:480px;margin:0 auto;background:#12121a;border:1px solid #c9a84c33;border-radius:12px;padding:2rem">
  <h2 style="color:#c9a84c;margin-top:0">Welcome to LexBridge ⚖️</h2>
  <p>Hello <strong>{{ name }}</strong>,</p>
  <p>Please verify your email address to activate your account.</p>
  <a href="{{ link }}"
     style="display:inline-block;background:#c9a84c;color:#0a0a0f;padding:.75rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:700;margin:1rem 0">
    Verify Email
  </a>
  <p style="color:#888;font-size:.85rem">Link expires in 24 hours. If you did not register, ignore this email.</p>
</div>
</body></html>
"""

_RESET_TEMPLATE = """
<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0a0a0f;color:#e8e0d0;padding:2rem">
<div style="max-width:480px;margin:0 auto;background:#12121a;border:1px solid #c9a84c33;border-radius:12px;padding:2rem">
  <h2 style="color:#c9a84c;margin-top:0">Password Reset — LexBridge</h2>
  <p>Hello <strong>{{ name }}</strong>,</p>
  <p>Click below to reset your password. This link is valid for <strong>1 hour</strong>.</p>
  <a href="{{ link }}"
     style="display:inline-block;background:#c9a84c;color:#0a0a0f;padding:.75rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:700;margin:1rem 0">
    Reset Password
  </a>
  <p style="color:#888;font-size:.85rem">If you did not request this, please secure your account.</p>
</div>
</body></html>
"""

_CASE_UPDATE_TEMPLATE = """
<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0a0a0f;color:#e8e0d0;padding:2rem">
<div style="max-width:480px;margin:0 auto;background:#12121a;border:1px solid #c9a84c33;border-radius:12px;padding:2rem">
  <h2 style="color:#c9a84c;margin-top:0">Case Update — {{ case_number }}</h2>
  <p>Hello <strong>{{ name }}</strong>,</p>
  <p>There is a new update on your case <strong>{{ case_title }}</strong>:</p>
  <blockquote style="border-left:3px solid #c9a84c;padding-left:1rem;color:#c9a84c">{{ update }}</blockquote>
  <a href="{{ link }}"
     style="display:inline-block;background:#c9a84c;color:#0a0a0f;padding:.75rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:700;margin:1rem 0">
    View Case
  </a>
</div>
</body></html>
"""


# ── Helpers ───────────────────────────────────────────────────────────────────

def _send_email(to: str, subject: str, html_body: str) -> bool:
    try:
        msg = MailMessage(
            subject=subject,
            recipients=[to],
            html=html_body,
            sender=current_app.config.get("MAIL_DEFAULT_SENDER", "noreply@lexbridge.in"),
        )
        mail.send(msg)
        return True
    except Exception as exc:
        logger.error("Failed to send email to %s: %s", to, exc)
        return False


def _render(template: str, **ctx) -> str:
    return render_template_string(template, **ctx)


# ── Public API ────────────────────────────────────────────────────────────────

def send_email_verification(user, token: str) -> bool:
    base = current_app.config.get("BASE_URL", "http://localhost:5000")
    link = f"{base}/api/auth/verify-email/{token}"
    html = _render(_VERIFY_TEMPLATE, name=user.full_name, link=link)
    return _send_email(user.email, "Verify your LexBridge email", html)


def send_password_reset_email(user, token: str) -> bool:
    base = current_app.config.get("BASE_URL", "http://localhost:5000")
    link = f"{base}/reset-password?token={token}"
    html = _render(_RESET_TEMPLATE, name=user.full_name, link=link)
    return _send_email(user.email, "Reset your LexBridge password", html)


def send_case_update_email(user, case, update_content: str) -> bool:
    base = current_app.config.get("BASE_URL", "http://localhost:5000")
    link = f"{base}/client_dashboard.html#cases"
    html = _render(
        _CASE_UPDATE_TEMPLATE,
        name=user.full_name,
        case_number=case.case_number,
        case_title=case.title,
        update=update_content,
        link=link,
    )
    return _send_email(user.email, f"Case Update — {case.case_number}", html)


def send_welcome_email(user) -> bool:
    template = """
    <!DOCTYPE html><html><body style="font-family:sans-serif;background:#0a0a0f;color:#e8e0d0;padding:2rem">
    <div style="max-width:480px;margin:0 auto;background:#12121a;border:1px solid #c9a84c33;border-radius:12px;padding:2rem">
      <h2 style="color:#c9a84c;margin-top:0">Welcome aboard, {{ name }}! ⚖️</h2>
      <p>Your LexBridge account is ready. Get started by exploring verified lawyers or managing your cases.</p>
      <a href="{{ link }}"
         style="display:inline-block;background:#c9a84c;color:#0a0a0f;padding:.75rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:700;margin:1rem 0">
        Go to Dashboard
      </a>
    </div>
    </body></html>
    """
    base = current_app.config.get("BASE_URL", "http://localhost:5000")
    link = f"{base}/client_dashboard.html" if user.role == "client" else f"{base}/lawyer_dashboard.html"
    html = _render(template, name=user.full_name, link=link)
    return _send_email(user.email, "Welcome to LexBridge ⚖️", html)