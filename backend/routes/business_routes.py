import json
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_auth
from database import get_db

business_bp = Blueprint("business", __name__, url_prefix="/api/business")


def _serialize_business(biz):
    if not biz:
        return None
    d = dict(biz)
    try:
        d["social_links"] = json.loads(d.get("social_links") or "{}")
    except json.JSONDecodeError:
        d["social_links"] = {}
    return d


@business_bp.route("", methods=["GET"])
@require_auth
def get_business():
    if not g.business:
        return jsonify({"business": None}), 200
    return jsonify({"business": _serialize_business(g.business)})


@business_bp.route("", methods=["POST", "PUT"])
@require_auth
def upsert_business():
    data = request.get_json(silent=True) or {}
    business_name = (data.get("business_name") or "").strip()
    category = (data.get("category") or "").strip()
    location = (data.get("location") or "").strip()
    description = (data.get("description") or "").strip()
    target_audience = (data.get("target_audience") or "").strip()
    contact_email = (data.get("contact_email") or "").strip()
    contact_phone = (data.get("contact_phone") or "").strip()
    website = (data.get("website") or "").strip()
    logo_data = data.get("logo_data")
    social_links = data.get("social_links") or {}
    try:
        monthly_budget = float(data.get("monthly_budget") or 5000)
    except (TypeError, ValueError):
        return jsonify({"error": "Monthly budget must be a valid number."}), 400

    if not business_name or len(business_name) < 2:
        return jsonify({"error": "Business name is required (min 2 characters)."}), 400
    if not category:
        return jsonify({"error": "Business category is required."}), 400
    if not location:
        return jsonify({"error": "Location is required."}), 400

    if isinstance(social_links, str):
        try:
            social_links = json.loads(social_links)
        except json.JSONDecodeError:
            social_links = {}

    db = get_db()
    now_str = datetime.utcnow().isoformat(timespec="seconds")

    if g.business:
        final_logo = logo_data if logo_data is not None else g.business.get("logo_data", "")
        db.execute(
            """
            UPDATE business_profiles
            SET business_name = ?, category = ?, location = ?, description = ?,
                target_audience = ?, contact_email = ?, contact_phone = ?, website = ?,
                logo_data = ?, social_links = ?, monthly_budget = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                business_name,
                category,
                location,
                description,
                target_audience,
                contact_email,
                contact_phone,
                website,
                final_logo,
                json.dumps(social_links),
                monthly_budget,
                now_str,
                g.business["id"],
            ),
        )
    else:
        db.execute(
            """
            INSERT INTO business_profiles (
                user_id, business_name, category, location, description,
                target_audience, contact_email, contact_phone, website,
                logo_data, social_links, monthly_budget, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                g.current_user["id"],
                business_name,
                category,
                location,
                description,
                target_audience,
                contact_email,
                contact_phone,
                website,
                logo_data or "",
                json.dumps(social_links),
                monthly_budget,
                now_str,
            ),
        )
    db.commit()

    updated = db.execute(
        "SELECT * FROM business_profiles WHERE user_id = ? LIMIT 1",
        (g.current_user["id"],),
    ).fetchone()

    return jsonify(
        {
            "message": "Business profile saved successfully.",
            "business": _serialize_business(updated),
        }
    )


@business_bp.route("/account", methods=["PUT"])
@require_auth
def update_user_account():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name or len(name) < 2:
        return jsonify({"error": "Name must be at least 2 characters."}), 400

    db = get_db()
    db.execute("UPDATE users SET name = ? WHERE id = ?", (name, g.current_user["id"]))
    db.commit()
    user = db.execute(
        "SELECT id, name, email, role, is_demo, created_at FROM users WHERE id = ?",
        (g.current_user["id"],),
    ).fetchone()
    return jsonify({"message": "Account updated.", "user": dict(user)})
