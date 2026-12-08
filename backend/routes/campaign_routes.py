import json
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db
from ai_engine import generate_campaign_plan

campaign_bp = Blueprint("campaigns", __name__, url_prefix="/api/campaigns")


def _serialize_campaign(row):
    d = dict(row)
    for field in ("content_ideas", "posting_schedule", "budget_allocation", "suggested_kpis"):
        try:
            d[field] = json.loads(d.get(field) or "[]")
        except json.JSONDecodeError:
            d[field] = []
    d["is_simulated"] = bool(d.get("is_simulated"))
    return d


@campaign_bp.route("", methods=["GET"])
@require_business
def list_campaigns():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM campaigns WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"campaigns": [_serialize_campaign(r) for r in rows]})


@campaign_bp.route("/generate", methods=["POST"])
@require_business
def generate_and_optionally_create():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    product_name = (data.get("product_name") or "").strip()
    objective = (data.get("objective") or "Increase Sales").strip()
    target_audience = (data.get("target_audience") or g.business.get("target_audience") or "Local shoppers").strip()
    platform = (data.get("platform") or "Instagram").strip()

    if not name or not product_name:
        return jsonify({"error": "Campaign name and product are required."}), 400

    try:
        budget = float(data.get("budget") or 3000)
        duration_days = int(data.get("duration_days") or 14)
    except (TypeError, ValueError):
        return jsonify({"error": "Budget and duration must be valid numbers."}), 400

    if budget < 0 or duration_days < 1:
        return jsonify({"error": "Budget must be non-negative and duration at least 1 day."}), 400

    plan = generate_campaign_plan(
        g.business,
        {
            "name": name,
            "product_name": product_name,
            "objective": objective,
            "target_audience": target_audience,
            "platform": platform,
            "budget": budget,
            "duration_days": duration_days,
        },
    )

    if data.get("save", True):
        db = get_db()
        now_str = datetime.utcnow().isoformat(timespec="seconds")
        status = (data.get("status") or "Active").strip()
        cur = db.execute(
            """
            INSERT INTO campaigns (
                business_id, name, product_name, objective, target_audience, platform,
                budget, duration_days, status, strategy, suggested_audience,
                content_ideas, posting_schedule, budget_allocation, suggested_kpis,
                reach, engagements, conversions, spend, ai_mode, is_simulated, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, ?, 0, ?)
            """,
            (
                g.business["id"],
                name,
                product_name,
                objective,
                target_audience,
                platform,
                budget,
                duration_days,
                status,
                plan["strategy"],
                plan["suggested_audience"],
                json.dumps(plan["content_ideas"]),
                json.dumps(plan["posting_schedule"]),
                json.dumps(plan["budget_allocation"]),
                json.dumps(plan["suggested_kpis"]),
                plan["ai_mode"],
                now_str,
            ),
        )
        db.commit()
        row = db.execute("SELECT * FROM campaigns WHERE id = ?", (cur.lastrowid,)).fetchone()
        return jsonify(
            {
                "message": "AI campaign generated and saved.",
                "campaign": _serialize_campaign(row),
                "plan": plan,
            }
        ), 201

    return jsonify({"plan": plan})


@campaign_bp.route("/<int:campaign_id>", methods=["PUT"])
@require_business
def update_campaign(campaign_id):
    data = request.get_json(silent=True) or {}
    db = get_db()
    existing = db.execute(
        "SELECT * FROM campaigns WHERE id = ? AND business_id = ?",
        (campaign_id, g.business["id"]),
    ).fetchone()
    if not existing:
        return jsonify({"error": "Campaign not found."}), 404

    name = (data.get("name") or existing["name"]).strip()
    product_name = (data.get("product_name") or existing["product_name"]).strip()
    objective = (data.get("objective") or existing["objective"]).strip()
    target_audience = (data.get("target_audience") or existing["target_audience"]).strip()
    platform = (data.get("platform") or existing["platform"]).strip()
    status = (data.get("status") or existing["status"]).strip()
    strategy = (data.get("strategy") if data.get("strategy") is not None else existing["strategy"]).strip()

    try:
        budget = float(data.get("budget", existing["budget"]))
        duration_days = int(data.get("duration_days", existing["duration_days"]))
        reach = int(data.get("reach", existing["reach"]))
        engagements = int(data.get("engagements", existing["engagements"]))
        conversions = int(data.get("conversions", existing["conversions"]))
        spend = float(data.get("spend", existing["spend"]))
    except (TypeError, ValueError):
        return jsonify({"error": "Numeric campaign fields must be valid numbers."}), 400

    db.execute(
        """
        UPDATE campaigns
        SET name = ?, product_name = ?, objective = ?, target_audience = ?, platform = ?,
            budget = ?, duration_days = ?, status = ?, strategy = ?,
            reach = ?, engagements = ?, conversions = ?, spend = ?
        WHERE id = ? AND business_id = ?
        """,
        (
            name,
            product_name,
            objective,
            target_audience,
            platform,
            budget,
            duration_days,
            status,
            strategy,
            reach,
            engagements,
            conversions,
            spend,
            campaign_id,
            g.business["id"],
        ),
    )

    # Also log today's real delta into analytics if metrics were explicitly logged
    if data.get("log_metric_today"):
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        add_reach = max(0, reach - int(existing["reach"]))
        add_eng = max(0, engagements - int(existing["engagements"]))
        add_conv = max(0, conversions - int(existing["conversions"]))
        add_spend = max(0.0, spend - float(existing["spend"]))
        if add_reach > 0 or add_eng > 0 or add_conv > 0 or add_spend > 0:
            db.execute(
                """
                INSERT INTO analytics (
                    business_id, campaign_id, metric_date, platform, reach, impressions,
                    engagements, clicks, conversions, spend, revenue_attributed, is_simulated
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                """,
                (
                    g.business["id"],
                    campaign_id,
                    today_str,
                    platform,
                    add_reach,
                    int(add_reach * 1.3),
                    add_eng,
                    int(add_eng * 0.4),
                    add_conv,
                    add_spend,
                    round(add_conv * 300.0, 2),
                ),
            )

    db.commit()
    updated = db.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,)).fetchone()
    return jsonify({"message": "Campaign updated.", "campaign": _serialize_campaign(updated)})


@campaign_bp.route("/<int:campaign_id>", methods=["DELETE"])
@require_business
def delete_campaign(campaign_id):
    db = get_db()
    cur = db.execute(
        "DELETE FROM campaigns WHERE id = ? AND business_id = ?",
        (campaign_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Campaign not found."}), 404
    return jsonify({"message": "Campaign deleted."})
