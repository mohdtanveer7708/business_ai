from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db
from scoring import calculate_marketing_score
from analytics_service import get_analytics_summary
from ai_engine import (
    generate_chat_reply,
    generate_competitor_comparison,
    is_gemini_configured,
)

extras_bp = Blueprint("extras", __name__, url_prefix="/api")

INDIAN_FESTIVALS = [
    {"id": "makar-sankranti", "name": "Makar Sankranti / Pongal", "month": "January", "date_label": "Jan 14-15", "category": "Harvest Festival", "marketing_angle": "Family hampers, sweet combos, regional greetings & early-year renewal deals."},
    {"id": "republic-day", "name": "Republic Day Sale Window", "month": "January", "date_label": "Jan 26", "category": "National Holiday", "marketing_angle": "Long-weekend flat discounts, tricolor themed combos & local pride messaging."},
    {"id": "valentines", "name": "Valentine's Week", "month": "February", "date_label": "Feb 7-14", "category": "Gifting & Dining", "marketing_angle": "Couples combos, custom gift boxes, limited-edition desserts & personalized notes."},
    {"id": "holi", "name": "Holi Festival", "month": "March", "date_label": "March", "category": "Cultural Festival", "marketing_angle": "Colorful festive packs, group party orders, refreshing drinks & playful Reels."},
    {"id": "ugadi-gudi", "name": "Ugadi / Gudi Padwa / Baisakhi", "month": "March-April", "date_label": "Spring New Year", "marketing_angle": "New-beginnings regional language captions (Kannada/Hindi/Marathi) & family treats."},
    {"id": "eid", "name": "Eid-ul-Fitr", "month": "Spring / Lunar", "date_label": "Lunar Calendar", "category": "Cultural Festival", "marketing_angle": "Festive family platters, evening specials, gifting boxes & warm community wishes."},
    {"id": "independence-day", "name": "Independence Day", "month": "August", "date_label": "Aug 15", "category": "National Holiday", "marketing_angle": "Made-in-India local craftsmanship spotlight & weekend flash offers."},
    {"id": "raksha-bandhan", "name": "Raksha Bandhan", "month": "August", "date_label": "August", "category": "Gifting", "marketing_angle": "Sibling gift hampers, personalized cards & express local delivery promos."},
    {"id": "ganesh-chaturthi", "name": "Ganesh Chaturthi / Onam", "month": "Aug-Sept", "date_label": "Aug - Sept", "category": "Regional & Cultural", "marketing_angle": "Traditional sweets, festive family boxes & hyper-local apartment group broadcasts."},
    {"id": "navratri-dussehra", "name": "Navratri & Dussehra", "month": "October", "date_label": "Oct", "category": "Mega Festive Season", "marketing_angle": "9-day themed offers, fasting-friendly specials & pre-Diwali loyalty building."},
    {"id": "diwali", "name": "Diwali (Peak Gifting)", "month": "Oct-Nov", "date_label": "Oct - Nov", "category": "Mega Festive Season", "marketing_angle": "Corporate & family gift hampers, early-bird pre-bookings & festive countdown ads."},
    {"id": "christmas-nye", "name": "Christmas & New Year", "month": "December", "date_label": "Dec 20-31", "category": "Year-End Celebration", "marketing_angle": "Plum cakes, winter specials, year-end gratitude campaigns & New Year vouchers."},
]


# --- AI Marketing Score ---
@extras_bp.route("/score", methods=["GET"])
@require_business
def get_score():
    score_data = calculate_marketing_score(get_db(), g.business)
    score_data["gemini_configured"] = is_gemini_configured()
    return jsonify(score_data)


# --- AI Marketing Assistant Chatbot ---
@extras_bp.route("/chat", methods=["GET"])
@require_business
def get_chat_history():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM chat_history WHERE business_id = ? ORDER BY id ASC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"messages": [dict(r) for r in rows]})


@extras_bp.route("/chat", methods=["POST"])
@require_business
def send_chat_message():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"error": "Message cannot be empty."}), 400

    db = get_db()
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    db.execute(
        "INSERT INTO chat_history (business_id, role, message, ai_mode, created_at) VALUES (?, 'user', ?, 'user', ?)",
        (g.business["id"], message, now_str),
    )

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

    reply, ai_mode = generate_chat_reply(g.business, campaigns, products, message)
    reply_time = datetime.utcnow().isoformat(timespec="seconds")
    cur = db.execute(
        "INSERT INTO chat_history (business_id, role, message, ai_mode, created_at) VALUES (?, 'assistant', ?, ?, ?)",
        (g.business["id"], reply, ai_mode, reply_time),
    )
    db.commit()

    assistant_row = db.execute(
        "SELECT * FROM chat_history WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    return jsonify({"reply": dict(assistant_row), "ai_mode": ai_mode})


@extras_bp.route("/chat", methods=["DELETE"])
@require_business
def clear_chat():
    db = get_db()
    db.execute("DELETE FROM chat_history WHERE business_id = ?", (g.business["id"],))
    db.commit()
    return jsonify({"message": "Chat history cleared."})


# --- Festival Marketing Calendar ---
@extras_bp.route("/festivals", methods=["GET"])
@require_business
def list_festivals():
    return jsonify({"festivals": INDIAN_FESTIVALS})


# --- Competitor Analysis (Manual Entry + AI Comparison) ---
@extras_bp.route("/competitors", methods=["GET"])
@require_business
def list_competitors():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM competitors WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    competitors = [dict(r) for r in rows]
    comparison = generate_competitor_comparison(g.business, competitors)
    return jsonify({"competitors": competitors, "comparison": comparison})


@extras_bp.route("/competitors", methods=["POST"])
@require_business
def add_competitor():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Competitor name is required."}), 400

    db = get_db()
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    cur = db.execute(
        """
        INSERT INTO competitors (
            business_id, name, positioning, key_offers, active_platforms, price_tier, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            g.business["id"],
            name,
            (data.get("positioning") or "").strip(),
            (data.get("key_offers") or "").strip(),
            (data.get("active_platforms") or "").strip(),
            (data.get("price_tier") or "Mid-Range").strip(),
            (data.get("notes") or "").strip(),
            now_str,
        ),
    )
    db.commit()
    row = db.execute("SELECT * FROM competitors WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify({"message": "Competitor added.", "competitor": dict(row)}), 201


@extras_bp.route("/competitors/<int:comp_id>", methods=["DELETE"])
@require_business
def delete_competitor(comp_id):
    db = get_db()
    cur = db.execute(
        "DELETE FROM competitors WHERE id = ? AND business_id = ?",
        (comp_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Competitor not found."}), 404
    return jsonify({"message": "Competitor removed."})


# --- Global Search, Notifications, and Full Report Summary ---
@extras_bp.route("/search", methods=["GET"])
@require_business
def global_search():
    q = (request.args.get("q") or "").strip().lower()
    if not q:
        return jsonify({"results": []})
    db = get_db()
    like = f"%{q}%"
    results = []

    for row in db.execute(
        "SELECT id, name, category, price FROM products WHERE business_id = ? AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ?) LIMIT 5",
        (g.business["id"], like, like),
    ):
        results.append({"type": "Product", "title": row["name"], "subtitle": f"{row['category']} • ₹{row['price']}", "route": "/products"})

    for row in db.execute(
        "SELECT id, name, platform, status FROM campaigns WHERE business_id = ? AND (LOWER(name) LIKE ? OR LOWER(platform) LIKE ?) LIMIT 5",
        (g.business["id"], like, like),
    ):
        results.append({"type": "Campaign", "title": row["name"], "subtitle": f"{row['platform']} • {row['status']}", "route": "/campaigns"})

    for row in db.execute(
        "SELECT id, title, offer_type, promo_code FROM offers WHERE business_id = ? AND (LOWER(title) LIKE ? OR LOWER(promo_code) LIKE ?) LIMIT 5",
        (g.business["id"], like, like),
    ):
        results.append({"type": "Offer", "title": row["title"], "subtitle": f"{row['offer_type']} • {row['promo_code']}", "route": "/offers"})

    for row in db.execute(
        "SELECT id, product_name, platform, language FROM generated_content WHERE business_id = ? AND (LOWER(product_name) LIKE ? OR LOWER(caption) LIKE ?) LIMIT 5",
        (g.business["id"], like, like),
    ):
        results.append({"type": "Content", "title": row["product_name"], "subtitle": f"{row['platform']} ({row['language']})", "route": "/content-studio"})

    return jsonify({"results": results})


@extras_bp.route("/notifications", methods=["GET"])
@require_business
def get_notifications():
    db = get_db()
    score = calculate_marketing_score(db, g.business)
    recs = db.execute(
        "SELECT category, recommended_action, priority FROM ai_recommendations WHERE business_id = ? AND status = 'Open' LIMIT 3",
        (g.business["id"],),
    ).fetchall()

    notifications = [
        {
            "id": "score",
            "title": f"Marketing Score: {score['total_score']}/100 ({score['grade']})",
            "detail": score["breakdown"][0]["tip"] if score["total_score"] < 85 else "All core marketing pillars are healthy.",
            "route": "/overview",
            "type": "info",
        }
    ]
    for idx, r in enumerate(recs):
        notifications.append(
            {
                "id": f"rec-{idx}",
                "title": f"[{r['priority']}] {r['category']} Tip",
                "detail": r["recommended_action"],
                "route": "/recommendations",
                "type": "warning" if r["priority"] == "High" else "info",
            }
        )
    notifications.append(
        {
            "id": "fest",
            "title": "Upcoming Festival Window",
            "detail": "Plan your next Indian festival promotion in the Festival Marketing Calendar.",
            "route": "/recommendations",
            "type": "success",
        }
    )
    return jsonify({"notifications": notifications})


@extras_bp.route("/report/summary", methods=["GET"])
@require_business
def get_full_report_summary():
    db = get_db()
    analytics = get_analytics_summary(db, g.business["id"], days=30)
    score = calculate_marketing_score(db, g.business)
    campaigns = [
        dict(r)
        for r in db.execute(
            "SELECT name, product_name, platform, status, budget, reach, engagements, conversions FROM campaigns WHERE business_id = ?",
            (g.business["id"],),
        ).fetchall()
    ]
    recs = [
        dict(r)
        for r in db.execute(
            "SELECT category, problem_identified, recommended_action, expected_benefit, priority FROM ai_recommendations WHERE business_id = ?",
            (g.business["id"],),
        ).fetchall()
    ]
    segments = [
        dict(r)
        for r in db.execute(
            "SELECT segment_name, share_percentage, suggested_strategy FROM customer_segments WHERE business_id = ?",
            (g.business["id"],),
        ).fetchall()
    ]
    return jsonify(
        {
            "generated_at": datetime.utcnow().isoformat(timespec="seconds"),
            "business": dict(g.business),
            "score": score,
            "analytics": analytics,
            "campaigns": campaigns,
            "recommendations": recs,
            "segments": segments,
        }
    )
