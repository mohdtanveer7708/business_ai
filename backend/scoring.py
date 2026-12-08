import json


def calculate_marketing_score(db, business: dict) -> dict:
    """
    Transparently calculates a 0-100 AI Marketing Readiness Score across 4 pillars:
    1. Business Profile Completeness (25 pts)
    2. Product & Offer Readiness (25 pts)
    3. Content & Campaign Execution (30 pts)
    4. Audience & Analytics Intelligence (20 pts)
    """
    biz_id = business["id"]

    # 1. Profile completeness (25 pts)
    profile_checks = [
        ("Business name & category", bool(business.get("business_name") and business.get("category")), 5),
        ("Location & description", bool(business.get("location") and len(business.get("description", "")) >= 15), 6),
        ("Target audience defined", bool(len(business.get("target_audience", "")) >= 8), 5),
        ("Contact details (email/phone)", bool(business.get("contact_email") or business.get("contact_phone")), 5),
        ("Social media links added", any(json.loads(business.get("social_links") or "{}").values()), 4),
    ]
    profile_score = sum(pts for _, ok, pts in profile_checks if ok)

    # 2. Products & Offers (25 pts)
    prod_count = db.execute("SELECT COUNT(*) FROM products WHERE business_id = ?", (biz_id,)).fetchone()[0]
    offer_count = db.execute("SELECT COUNT(*) FROM offers WHERE business_id = ?", (biz_id,)).fetchone()[0]
    prod_pts = min(15, prod_count * 5)
    offer_pts = min(10, offer_count * 5)
    product_offer_score = prod_pts + offer_pts

    # 3. Content & Campaigns (30 pts)
    content_count = db.execute("SELECT COUNT(*) FROM generated_content WHERE business_id = ?", (biz_id,)).fetchone()[0]
    campaign_count = db.execute("SELECT COUNT(*) FROM campaigns WHERE business_id = ?", (biz_id,)).fetchone()[0]
    content_pts = min(15, content_count * 5)
    campaign_pts = min(15, campaign_count * 5)
    execution_score = content_pts + campaign_pts

    # 4. Insights & Analytics (20 pts)
    seg_count = db.execute("SELECT COUNT(*) FROM customer_segments WHERE business_id = ?", (biz_id,)).fetchone()[0]
    analytics_count = db.execute("SELECT COUNT(*) FROM analytics WHERE business_id = ?", (biz_id,)).fetchone()[0]
    seg_pts = 10 if seg_count >= 3 else min(9, seg_count * 3)
    ana_pts = 10 if analytics_count >= 5 else min(8, analytics_count * 2)
    intelligence_score = seg_pts + ana_pts

    total = min(100, profile_score + product_offer_score + execution_score + intelligence_score)

    if total >= 85:
        grade = "Excellent"
    elif total >= 65:
        grade = "Strong"
    elif total >= 45:
        grade = "Growing"
    else:
        grade = "Getting Started"

    breakdown = [
        {
            "pillar": "Business Profile Completeness",
            "score": profile_score,
            "max_score": 25,
            "details": ", ".join(label for label, ok, _ in profile_checks if ok) or "Complete your profile fields",
            "tip": "Fill all business details, social links, and audience description." if profile_score < 25 else "Profile fully optimized!",
        },
        {
            "pillar": "Products & Smart Offers",
            "score": product_offer_score,
            "max_score": 25,
            "details": f"{prod_count} product(s), {offer_count} smart offer(s)",
            "tip": "Add at least 3 products with margins and 2 smart offers." if product_offer_score < 25 else "Strong product & offer catalog!",
        },
        {
            "pillar": "Content & Campaign Execution",
            "score": execution_score,
            "max_score": 30,
            "details": f"{content_count} AI content pieces, {campaign_count} campaign(s)",
            "tip": "Generate 3+ content pieces and run 3+ planned campaigns." if execution_score < 30 else "Active multi-channel execution!",
        },
        {
            "pillar": "Audience & Analytics Intelligence",
            "score": intelligence_score,
            "max_score": 20,
            "details": f"{seg_count} customer segments, {analytics_count} tracked metric entries",
            "tip": "Generate AI customer segments and log campaign metrics." if intelligence_score < 20 else "Data-driven feedback loop active!",
        },
    ]

    return {
        "total_score": total,
        "max_score": 100,
        "grade": grade,
        "breakdown": breakdown,
        "methodology": "Calculated deterministically out of 100 across Profile Completeness (25), Products & Offers (25), Content & Campaigns (30), and Customer/Analytics Intelligence (20).",
    }
