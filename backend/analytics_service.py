from datetime import datetime, timedelta


def get_analytics_summary(
    db,
    business_id: int,
    days: int = 30,
    platform: str = "All",
    campaign_id: str = "All",
) -> dict:
    params = [business_id]
    filters = ["business_id = ?"]

    if days and days > 0:
        cutoff = (datetime.utcnow() - timedelta(days=days)).strftime("%Y-%m-%d")
        filters.append("metric_date >= ?")
        params.append(cutoff)

    if platform and platform != "All":
        filters.append("platform = ?")
        params.append(platform)

    if campaign_id and campaign_id != "All":
        try:
            cid = int(campaign_id)
            filters.append("campaign_id = ?")
            params.append(cid)
        except ValueError:
            pass

    where_sql = " AND ".join(filters)

    # KPI totals
    totals_row = db.execute(
        f"""
        SELECT
            COALESCE(SUM(reach), 0) AS total_reach,
            COALESCE(SUM(impressions), 0) AS total_impressions,
            COALESCE(SUM(engagements), 0) AS total_engagements,
            COALESCE(SUM(clicks), 0) AS total_clicks,
            COALESCE(SUM(conversions), 0) AS total_conversions,
            COALESCE(SUM(spend), 0) AS total_spend,
            COALESCE(SUM(revenue_attributed), 0) AS total_revenue,
            COALESCE(MAX(is_simulated), 0) AS has_simulated
        FROM analytics
        WHERE {where_sql}
        """,
        params,
    ).fetchone()

    total_reach = int(totals_row["total_reach"])
    total_impressions = int(totals_row["total_impressions"])
    total_engagements = int(totals_row["total_engagements"])
    total_clicks = int(totals_row["total_clicks"])
    total_conversions = int(totals_row["total_conversions"])
    total_spend = round(float(totals_row["total_spend"]), 2)
    total_revenue = round(float(totals_row["total_revenue"]), 2)
    engagement_rate = round((total_engagements / total_reach) * 100, 2) if total_reach > 0 else 0.0
    has_simulated = bool(totals_row["has_simulated"])

    camp_stats = db.execute(
        """
        SELECT
            COUNT(*) AS total_campaigns,
            SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_campaigns,
            COALESCE(MAX(is_simulated), 0) AS camp_sim
        FROM campaigns WHERE business_id = ?
        """,
        (business_id,),
    ).fetchone()

    content_count = db.execute(
        "SELECT COUNT(*) FROM generated_content WHERE business_id = ?",
        (business_id,),
    ).fetchone()[0]

    # Daily / Weekly trend
    daily_rows = db.execute(
        f"""
        SELECT
            metric_date,
            SUM(reach) AS reach,
            SUM(engagements) AS engagements,
            SUM(conversions) AS conversions,
            ROUND(SUM(spend), 2) AS spend
        FROM analytics
        WHERE {where_sql}
        GROUP BY metric_date
        ORDER BY metric_date ASC
        """,
        params,
    ).fetchall()

    daily_trend = [
        {
            "date": r["metric_date"],
            "label": r["metric_date"][5:],  # MM-DD
            "reach": int(r["reach"]),
            "engagements": int(r["engagements"]),
            "conversions": int(r["conversions"]),
            "spend": float(r["spend"]),
        }
        for r in daily_rows
    ]

    # Weekly grouped trend (for Weekly Campaign Performance chart)
    weekly_map = {}
    for item in daily_trend:
        dt = datetime.strptime(item["date"], "%Y-%m-%d")
        week_start = (dt - timedelta(days=dt.weekday())).strftime("%b %d")
        if week_start not in weekly_map:
            weekly_map[week_start] = {
                "week": f"Wk {week_start}",
                "reach": 0,
                "engagements": 0,
                "conversions": 0,
            }
        weekly_map[week_start]["reach"] += item["reach"]
        weekly_map[week_start]["engagements"] += item["engagements"]
        weekly_map[week_start]["conversions"] += item["conversions"]
    weekly_performance = list(weekly_map.values())

    # Monthly engagement trend (group by YYYY-MM or 5-day buckets if single month so chart always looks rich)
    monthly_rows = db.execute(
        f"""
        SELECT
            substr(metric_date, 1, 7) AS month,
            SUM(reach) AS reach,
            SUM(engagements) AS engagements,
            SUM(conversions) AS conversions
        FROM analytics
        WHERE {where_sql}
        GROUP BY substr(metric_date, 1, 7)
        ORDER BY month ASC
        """,
        params,
    ).fetchall()
    monthly_trends = [
        {
            "month": r["month"],
            "reach": int(r["reach"]),
            "engagements": int(r["engagements"]),
            "engagement_rate": round((r["engagements"] / r["reach"]) * 100, 2) if r["reach"] > 0 else 0.0,
            "conversions": int(r["conversions"]),
        }
        for r in monthly_rows
    ]

    # Platform-wise performance
    plat_rows = db.execute(
        f"""
        SELECT
            platform,
            SUM(reach) AS reach,
            SUM(engagements) AS engagements,
            SUM(clicks) AS clicks,
            SUM(conversions) AS conversions,
            ROUND(SUM(spend), 2) AS spend
        FROM analytics
        WHERE {where_sql}
        GROUP BY platform
        ORDER BY reach DESC
        """,
        params,
    ).fetchall()
    platform_breakdown = [
        {
            "platform": r["platform"],
            "reach": int(r["reach"]),
            "engagements": int(r["engagements"]),
            "clicks": int(r["clicks"]),
            "conversions": int(r["conversions"]),
            "spend": float(r["spend"]),
            "engagement_rate": round((r["engagements"] / r["reach"]) * 100, 2) if r["reach"] > 0 else 0.0,
        }
        for r in plat_rows
    ]

    # Campaign comparison
    camp_rows = db.execute(
        """
        SELECT id, name, platform, status, budget, spend, reach, engagements, conversions, is_simulated
        FROM campaigns
        WHERE business_id = ?
        ORDER BY reach DESC
        """,
        (business_id,),
    ).fetchall()
    campaign_comparison = [
        {
            "id": r["id"],
            "name": r["name"],
            "short_name": r["name"][:18] + ("…" if len(r["name"]) > 18 else ""),
            "platform": r["platform"],
            "status": r["status"],
            "budget": float(r["budget"]),
            "spend": float(r["spend"]),
            "reach": int(r["reach"]),
            "engagements": int(r["engagements"]),
            "conversions": int(r["conversions"]),
            "engagement_rate": round((r["engagements"] / r["reach"]) * 100, 2) if r["reach"] > 0 else 0.0,
            "is_simulated": bool(r["is_simulated"]),
        }
        for r in camp_rows
    ]

    # Customer segment distribution
    seg_rows = db.execute(
        "SELECT segment_name, share_percentage FROM customer_segments WHERE business_id = ? ORDER BY share_percentage DESC",
        (business_id,),
    ).fetchall()
    segment_distribution = [
        {"name": r["segment_name"], "value": float(r["share_percentage"])}
        for r in seg_rows
    ]

    return {
        "kpis": {
            "total_campaigns": int(camp_stats["total_campaigns"] or 0),
            "active_campaigns": int(camp_stats["active_campaigns"] or 0),
            "total_content_generated": int(content_count or 0),
            "total_impressions": total_impressions,
            "total_reach": total_reach,
            "total_engagements": total_engagements,
            "total_clicks": total_clicks,
            "engagement_rate": engagement_rate,
            "estimated_conversions": total_conversions,
            "total_spend": total_spend,
            "total_revenue_attributed": total_revenue,
        },
        "total_reach": total_reach,
        "engagement_rate": engagement_rate,
        "total_conversions": total_conversions,
        "active_campaigns": int(camp_stats["active_campaigns"] or 0),
        "daily_trend": daily_trend,
        "weekly_performance": weekly_performance,
        "monthly_trends": monthly_trends,
        "platform_breakdown": platform_breakdown,
        "campaign_comparison": campaign_comparison,
        "segment_distribution": segment_distribution,
        "is_simulated_data": has_simulated or bool(camp_stats["camp_sim"]),
    }
