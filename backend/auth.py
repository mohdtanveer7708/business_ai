from functools import wraps
from flask import request, jsonify, g
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config
from database import get_db

DEMO_USER_EMAIL = "demo@marketmate.ai"


def get_serializer():
    return URLSafeTimedSerializer(Config.SECRET_KEY, salt="marketmate-auth-v1")


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    return check_password_hash(password_hash, password)


def create_token(user_id: int, is_demo: bool = False) -> str:
    s = get_serializer()
    return s.dumps({"user_id": user_id, "is_demo": is_demo})


def decode_token(token: str):
    s = get_serializer()
    try:
        return s.loads(token, max_age=Config.TOKEN_EXPIRY_SECONDS)
    except (BadSignature, SignatureExpired):
        return None


def get_current_user_from_request():
    auth_header = request.headers.get("Authorization", "")
    token = ""
    if auth_header.startswith("Bearer "):
        token = auth_header[7:].strip()

    db = get_db()
    if token:
        payload = decode_token(token)
        if not payload:
            return None
        user = db.execute(
            "SELECT id, name, email, role, is_demo, created_at FROM users WHERE id = ?",
            (payload["user_id"],),
        ).fetchone()
        return dict(user) if user else None

    # Allow explicit demo mode header if no token passed
    if request.headers.get("X-Demo-Mode", "").lower() == "true":
        user = db.execute(
            "SELECT id, name, email, role, is_demo, created_at FROM users WHERE is_demo = 1 LIMIT 1"
        ).fetchone()
        return dict(user) if user else None

    return None


def require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        user = get_current_user_from_request()
        if not user:
            return jsonify({"error": "Authentication required. Please log in or launch Demo Mode."}), 401
        g.current_user = user
        db = get_db()
        biz = db.execute(
            "SELECT * FROM business_profiles WHERE user_id = ? ORDER BY id ASC LIMIT 1",
            (user["id"],),
        ).fetchone()
        g.business = dict(biz) if biz else None
        return f(*args, **kwargs)

    return wrapper


def require_business(f):
    @wraps(f)
    @require_auth
    def wrapper(*args, **kwargs):
        if not g.business:
            return jsonify({"error": "Business profile not found. Please complete onboarding first."}), 400
        return f(*args, **kwargs)

    return wrapper
