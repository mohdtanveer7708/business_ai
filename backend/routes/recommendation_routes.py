from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db
from analytics_service import get_analytics_summary
from ai_engine import generate_recommendations

recommendation_bp = Blueprint("recommendations", __name__, url_prefix="/api/recommendations")


@recommendation_bp.route("", methods=["GET"])
@require_business
def list_recommendations():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM ai_recommendations WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"recommendations": [dict(r) for r in rows]})


@recommendation_bp.route("/generate", methods=["POST"])
@require_business
def refresh_recommendations():
    db = get_db()
    campaigns = [
        dict(r)
        for r in db.execute(
            "SELECT * FROM campaigns WHERE business_id = ?", (g.business["id"],)
        ).fetchall()
    ]
    products = [
        dict(r)
        for r in db.execute(
            "SELECT * FROM products WHERE business_id = ?", (g.business["id"],)
        ).fetchall()
    ]
    analytics_summary = get_analytics_summary(db, g.business["id"], days=30)

    recs, ai_mode = generate_recommendations(g.business, campaigns, analytics_summary, products)

    db.execute("DELETE FROM ai_recommendations WHERE business_id = ?", (g.business["id"],))
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    for rec in recs:
        db.execute(
            """
            INSERT INTO ai_recommendations (
                business_id, category, problem_identified, recommended_action,
                reason, expected_benefit, priority, status, is_preliminary, ai_mode, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?)
            """,
            (
                g.business["id"],
                rec["category"],
                rec["problem_identified"],
                rec["recommended_action"],
                rec["reason"],
                rec["expected_benefit"],
                rec["priority"],
                rec["is_preliminary"],
                ai_mode,
                now_str,
            ),
        )
    db.commit()

    rows = db.execute(
        "SELECT * FROM ai_recommendations WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify(
        {
            "message": "AI recommendations refreshed from your latest business & campaign data.",
            "ai_mode": ai_mode,
            "recommendations": [dict(r) for r in rows],
        }
    )


@recommendation_bp.route("/<int:rec_id>", methods=["PUT"])
@require_business
def update_recommendation_status(rec_id):
    data = request.get_json(silent=True) or {}
    status = (data.get("status") or "Applied").strip()
    db = get_db()
    cur = db.execute(
        "UPDATE ai_recommendations SET status = ? WHERE id = ? AND business_id = ?",
        (status, rec_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Recommendation not found."}), 404
    row = db.execute("SELECT * FROM ai_recommendations WHERE id = ?", (rec_id,)).fetchone()
    return jsonify({"message": "Recommendation status updated.", "recommendation": dict(row)})
