import json
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import hash_password, verify_password, create_token, require_auth
from database import get_db, reset_demo_data

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _serialize_business(biz):
    if not biz:
        return None
    d = dict(biz)
    try:
        d["social_links"] = json.loads(d.get("social_links") or "{}")
    except json.JSONDecodeError:
        d["social_links"] = {}
    return d


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not name or len(name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters."}), 400
    if not email or "@" not in email:
        return jsonify({"error": "Please provide a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        return jsonify({"error": "An account with this email already exists."}), 409

    now_str = datetime.utcnow().isoformat(timespec="seconds")
    cur = db.execute(
        "INSERT INTO users (name, email, password_hash, role, is_demo, created_at) VALUES (?, ?, ?, 'owner', 0, ?)",
        (name, email, hash_password(password), now_str),
    )
    user_id = cur.lastrowid
    db.commit()

    user = db.execute(
        "SELECT id, name, email, role, is_demo, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    token = create_token(user_id, is_demo=False)

    return jsonify(
        {
            "message": "Account created successfully.",
            "token": token,
            "user": dict(user),
            "business": None,
            "needs_onboarding": True,
        }
    ), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not user or not verify_password(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    biz = db.execute(
        "SELECT * FROM business_profiles WHERE user_id = ? LIMIT 1", (user["id"],)
    ).fetchone()
    token = create_token(user["id"], is_demo=bool(user["is_demo"]))

    user_dict = {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "is_demo": user["is_demo"],
        "created_at": user["created_at"],
    }
    return jsonify(
        {
            "message": "Login successful.",
            "token": token,
            "user": user_dict,
            "business": _serialize_business(biz),
            "needs_onboarding": biz is None,
        }
    )


@auth_bp.route("/demo", methods=["POST"])
def demo_login():
    db = get_db()
    user = db.execute(
        "SELECT id, name, email, role, is_demo, created_at FROM users WHERE is_demo = 1 LIMIT 1"
    ).fetchone()
    if not user:
        reset_demo_data(db)
        user = db.execute(
            "SELECT id, name, email, role, is_demo, created_at FROM users WHERE is_demo = 1 LIMIT 1"
        ).fetchone()

    biz = db.execute(
        "SELECT * FROM business_profiles WHERE user_id = ? LIMIT 1", (user["id"],)
    ).fetchone()
    token = create_token(user["id"], is_demo=True)

    return jsonify(
        {
            "message": "Demo Mode activated. Exploring sample business data.",
            "token": token,
            "user": dict(user),
            "business": _serialize_business(biz),
            "needs_onboarding": False,
        }
    )


@auth_bp.route("/demo/reset", methods=["POST"])
@require_auth
def reset_demo():
    if not g.current_user.get("is_demo"):
        return jsonify({"error": "Demo reset is only available in Demo Mode."}), 403
    db = get_db()
    reset_demo_data(db)
    user = db.execute(
        "SELECT id, name, email, role, is_demo, created_at FROM users WHERE is_demo = 1 LIMIT 1"
    ).fetchone()
    biz = db.execute(
        "SELECT * FROM business_profiles WHERE user_id = ? LIMIT 1", (user["id"],)
    ).fetchone()
    token = create_token(user["id"], is_demo=True)
    return jsonify(
        {
            "message": "Demo data restored to original sample state.",
            "token": token,
            "user": dict(user),
            "business": _serialize_business(biz),
        }
    )


@auth_bp.route("/logout", methods=["POST"])
def logout():
    return jsonify({"message": "Logged out successfully."})


@auth_bp.route("/me", methods=["GET"])
@require_auth
def me():
    return jsonify(
        {
            "user": g.current_user,
            "business": _serialize_business(g.business),
            "needs_onboarding": g.business is None,
        }
    )
