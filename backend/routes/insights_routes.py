import json
from datetime import datetime
from flask import Blueprint, jsonify, g
from auth import require_business
from database import get_db
from ai_engine import generate_customer_segments

insights_bp = Blueprint("insights", __name__, url_prefix="/api/insights")


def _serialize_segment(row):
    d = dict(row)
    for field in ("interests", "preferred_platforms"):
        try:
            d[field] = json.loads(d.get(field) or "[]")
        except json.JSONDecodeError:
            d[field] = []
    d["is_ai_estimate"] = bool(d.get("is_ai_estimate", 1))
    return d


@insights_bp.route("/segments", methods=["GET"])
@require_business
def list_segments():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM customer_segments WHERE business_id = ? ORDER BY share_percentage DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify(
        {
            "segments": [_serialize_segment(r) for r in rows],
            "disclaimer": "All customer segments and personas below are AI-generated estimates based on your business profile and products — not verified customer identities or actual personal data.",
        }
    )


@insights_bp.route("/segments/generate", methods=["POST"])
@require_business
def regenerate_segments():
    db = get_db()
    products = [
        dict(r)
        for r in db.execute(
            "SELECT * FROM products WHERE business_id = ?", (g.business["id"],)
        ).fetchall()
    ]
    segments, ai_mode = generate_customer_segments(g.business, products)

    db.execute("DELETE FROM customer_segments WHERE business_id = ?", (g.business["id"],))
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    for seg in segments:
        db.execute(
            """
            INSERT INTO customer_segments (
                business_id, segment_name, share_percentage, interests, buying_behaviour,
                preferred_platforms, suggested_strategy, is_ai_estimate, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (
                g.business["id"],
                seg.get("segment_name", "Local Customers"),
                float(seg.get("share_percentage", 20)),
                json.dumps(seg.get("interests", [])),
                seg.get("buying_behaviour", ""),
                json.dumps(seg.get("preferred_platforms", [])),
                seg.get("suggested_strategy", ""),
                now_str,
            ),
        )
    db.commit()

    rows = db.execute(
        "SELECT * FROM customer_segments WHERE business_id = ? ORDER BY share_percentage DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify(
        {
            "message": "AI-estimated customer segments updated.",
            "ai_mode": ai_mode,
            "segments": [_serialize_segment(r) for r in rows],
            "disclaimer": "All customer segments and personas below are AI-generated estimates based on your business profile and products — not verified customer identities or actual personal data.",
        }
    )
