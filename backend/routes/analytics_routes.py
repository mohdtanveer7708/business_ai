import csv
import io
from datetime import datetime
from flask import Blueprint, request, jsonify, g, Response
from auth import require_business
from database import get_db
from analytics_service import get_analytics_summary

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@analytics_bp.route("", methods=["GET"])
@require_business
def get_analytics():
    days_raw = request.args.get("days", "30")
    try:
        days = int(days_raw)
    except ValueError:
        days = 30
    platform = request.args.get("platform", "All")
    campaign_id = request.args.get("campaign_id", "All")

    summary = get_analytics_summary(
        get_db(),
        g.business["id"],
        days=days,
        platform=platform,
        campaign_id=campaign_id,
    )
    return jsonify(summary)


@analytics_bp.route("/log", methods=["POST"])
@require_business
def log_analytics_entry():
    """Allow users to record real campaign performance metrics."""
    data = request.get_json(silent=True) or {}
    platform = (data.get("platform") or "Instagram").strip()
    metric_date = (data.get("metric_date") or datetime.utcnow().strftime("%Y-%m-%d")).strip()
    campaign_id = data.get("campaign_id")

    try:
        reach = int(data.get("reach") or 0)
        engagements = int(data.get("engagements") or 0)
        conversions = int(data.get("conversions") or 0)
        spend = float(data.get("spend") or 0)
    except (TypeError, ValueError):
        return jsonify({"error": "Metrics must be valid numbers."}), 400

    if reach < 0 or engagements < 0 or conversions < 0 or spend < 0:
        return jsonify({"error": "Metrics cannot be negative."}), 400

    db = get_db()
    cid = int(campaign_id) if campaign_id else None
    if cid:
        camp = db.execute(
            "SELECT id FROM campaigns WHERE id = ? AND business_id = ?",
            (cid, g.business["id"]),
        ).fetchone()
        if not camp:
            return jsonify({"error": "Selected campaign not found."}), 404
        db.execute(
            """
            UPDATE campaigns
            SET reach = reach + ?, engagements = engagements + ?, conversions = conversions + ?, spend = spend + ?
            WHERE id = ?
            """,
            (reach, engagements, conversions, spend, cid),
        )

    db.execute(
        """
        INSERT INTO analytics (
            business_id, campaign_id, metric_date, platform, reach, impressions,
            engagements, clicks, conversions, spend, revenue_attributed, is_simulated
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
        """,
        (
            g.business["id"],
            cid,
            metric_date,
            platform,
            reach,
            int(reach * 1.35),
            engagements,
            int(engagements * 0.4),
            conversions,
            spend,
            round(conversions * 300.0, 2),
        ),
    )
    db.commit()
    return jsonify({"message": "Analytics metric logged successfully."}), 201


@analytics_bp.route("/export", methods=["GET"])
@require_business
def export_analytics_csv():
    days_raw = request.args.get("days", "30")
    try:
        days = int(days_raw)
    except ValueError:
        days = 30
    platform = request.args.get("platform", "All")
    campaign_id = request.args.get("campaign_id", "All")

    summary = get_analytics_summary(
        get_db(),
        g.business["id"],
        days=days,
        platform=platform,
        campaign_id=campaign_id,
    )

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["MarketMate AI Analytics Export", g.business["business_name"]])
    writer.writerow(["Note", "Simulated demo metrics" if summary["is_simulated_data"] else "User-recorded metrics"])
    writer.writerow([])
    writer.writerow(["Date", "Reach", "Engagements", "Conversions", "Spend (INR)"])
    for row in summary["daily_trend"]:
        writer.writerow([row["date"], row["reach"], row["engagements"], row["conversions"], row["spend"]])

    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=marketmate-analytics-report.csv"},
    )
