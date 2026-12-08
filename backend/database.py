import json
import sqlite3
from datetime import datetime, timedelta
from flask import g
from werkzeug.security import generate_password_hash
from config import Config

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS business_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    business_name TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    target_audience TEXT NOT NULL DEFAULT '',
    contact_email TEXT NOT NULL DEFAULT '',
    contact_phone TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    logo_data TEXT NOT NULL DEFAULT '',
    social_links TEXT NOT NULL DEFAULT '{}',
    monthly_budget REAL NOT NULL DEFAULT 5000,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    price REAL NOT NULL DEFAULT 0,
    profit_margin REAL NOT NULL DEFAULT 30,
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS generated_content (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    product_description TEXT NOT NULL DEFAULT '',
    target_audience TEXT NOT NULL DEFAULT '',
    platform TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'English',
    content_type TEXT NOT NULL DEFAULT 'Social Media Caption',
    tone TEXT NOT NULL DEFAULT 'Friendly',
    festival_tag TEXT NOT NULL DEFAULT '',
    caption TEXT NOT NULL,
    promotional_description TEXT NOT NULL DEFAULT '',
    hashtags TEXT NOT NULL DEFAULT '[]',
    cta_text TEXT NOT NULL DEFAULT '',
    ad_copy TEXT NOT NULL DEFAULT '',
    ai_mode TEXT NOT NULL DEFAULT 'fallback',
    is_saved INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    product_name TEXT NOT NULL,
    objective TEXT NOT NULL,
    target_audience TEXT NOT NULL,
    platform TEXT NOT NULL,
    budget REAL NOT NULL DEFAULT 0,
    duration_days INTEGER NOT NULL DEFAULT 14,
    status TEXT NOT NULL DEFAULT 'Active',
    strategy TEXT NOT NULL DEFAULT '',
    suggested_audience TEXT NOT NULL DEFAULT '',
    content_ideas TEXT NOT NULL DEFAULT '[]',
    posting_schedule TEXT NOT NULL DEFAULT '[]',
    budget_allocation TEXT NOT NULL DEFAULT '[]',
    suggested_kpis TEXT NOT NULL DEFAULT '[]',
    reach INTEGER NOT NULL DEFAULT 0,
    engagements INTEGER NOT NULL DEFAULT 0,
    conversions INTEGER NOT NULL DEFAULT 0,
    spend REAL NOT NULL DEFAULT 0,
    ai_mode TEXT NOT NULL DEFAULT 'fallback',
    is_simulated INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS customer_segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    segment_name TEXT NOT NULL,
    share_percentage REAL NOT NULL DEFAULT 0,
    interests TEXT NOT NULL DEFAULT '[]',
    buying_behaviour TEXT NOT NULL DEFAULT '',
    preferred_platforms TEXT NOT NULL DEFAULT '[]',
    suggested_strategy TEXT NOT NULL DEFAULT '',
    is_ai_estimate INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    offer_type TEXT NOT NULL,
    product_name TEXT NOT NULL,
    original_price REAL NOT NULL,
    profit_margin_pct REAL NOT NULL,
    discount_pct REAL NOT NULL,
    final_price REAL NOT NULL,
    estimated_profit REAL NOT NULL,
    duration_text TEXT NOT NULL,
    promo_code TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Active',
    ai_mode TEXT NOT NULL DEFAULT 'fallback',
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analytics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    campaign_id INTEGER,
    metric_date TEXT NOT NULL,
    platform TEXT NOT NULL,
    reach INTEGER NOT NULL DEFAULT 0,
    impressions INTEGER NOT NULL DEFAULT 0,
    engagements INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    conversions INTEGER NOT NULL DEFAULT 0,
    spend REAL NOT NULL DEFAULT 0,
    revenue_attributed REAL NOT NULL DEFAULT 0,
    is_simulated INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ai_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    problem_identified TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    reason TEXT NOT NULL,
    expected_benefit TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'Medium',
    status TEXT NOT NULL DEFAULT 'Open',
    is_preliminary INTEGER NOT NULL DEFAULT 0,
    ai_mode TEXT NOT NULL DEFAULT 'fallback',
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    message TEXT NOT NULL,
    ai_mode TEXT NOT NULL DEFAULT 'fallback',
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS competitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    positioning TEXT NOT NULL DEFAULT '',
    key_offers TEXT NOT NULL DEFAULT '',
    active_platforms TEXT NOT NULL DEFAULT '',
    price_tier TEXT NOT NULL DEFAULT 'Mid-Range',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
);
"""


def get_db():
    if "db" not in g:
        conn = sqlite3.connect(Config.DATABASE_PATH)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        g.db = conn
    return g.db


def close_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    conn = sqlite3.connect(Config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA_SQL)
    conn.commit()
    seed_demo_data(conn)
    conn.close()


def reset_demo_data(conn):
    demo_user = conn.execute(
        "SELECT id FROM users WHERE is_demo = 1 LIMIT 1"
    ).fetchone()
    if demo_user:
        conn.execute("DELETE FROM users WHERE id = ?", (demo_user["id"],))
        conn.commit()
    seed_demo_data(conn)


def seed_demo_data(conn):
    existing = conn.execute(
        "SELECT id FROM users WHERE is_demo = 1 LIMIT 1"
    ).fetchone()
    if existing:
        return

    now = datetime.utcnow()
    now_str = now.isoformat(timespec="seconds")

    # 1. Demo User
    cur = conn.execute(
        """
        INSERT INTO users (name, email, password_hash, role, is_demo, created_at)
        VALUES (?, ?, ?, 'owner', 1, ?)
        """,
        (
            "Ananya Rao",
            "demo@marketmate.ai",
            generate_password_hash("demo1234"),
            now_str,
        ),
    )
    user_id = cur.lastrowid

    # 2. Demo Business Profile
    social_links = json.dumps(
        {
            "instagram": "https://instagram.com/artisanbrewbake",
            "facebook": "https://facebook.com/artisanbrewbake",
            "whatsapp": "https://wa.me/919845012345",
            "linkedin": "https://linkedin.com/company/artisanbrewbake",
        }
    )
    cur = conn.execute(
        """
        INSERT INTO business_profiles (
            user_id, business_name, category, location, description,
            target_audience, contact_email, contact_phone, website,
            logo_data, social_links, monthly_budget, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            "Artisan Brew & Bake",
            "Cafe & Bakery",
            "Indiranagar, Bengaluru",
            "Neighborhood specialty coffee roastery and sourdough bakery crafting filter coffee blends, artisanal croissants, and millet desserts.",
            "Young working professionals, college students, remote workers, and weekend families in Bengaluru",
            "hello@artisanbrewbake.in",
            "+91 98450 12345",
            "https://artisanbrewbake.in",
            "",
            social_links,
            15000.0,
            now_str,
        ),
    )
    biz_id = cur.lastrowid

    # 3. Products
    demo_products = [
        ("Filter Kaapi Cold Brew", "Beverages", 240.0, 62.0, "Slow-steeped Chikmagalur Arabica cold brew infused with chicory notes."),
        ("Almond Jaggery Croissant", "Bakery", 190.0, 55.0, "Flaky French butter croissant laminated with organic palm jaggery and toasted almonds."),
        ("Festive Millet Gift Hamper", "Seasonal Boxes", 850.0, 48.0, "Curated box of ragi brownies, cardamom cookies, and single-estate roast."),
        ("Remote Work Day Pass Combo", "Combos", 420.0, 58.0, "Unlimited Wi-Fi table, 2 specialty coffees, and 1 savory sourdough toast."),
    ]
    for name, cat, price, margin, desc in demo_products:
        conn.execute(
            """
            INSERT INTO products (business_id, name, category, price, profit_margin, description, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (biz_id, name, cat, price, margin, desc, now_str),
        )

    # 4. Campaigns (Simulated demo data marked is_simulated=1)
    demo_campaigns = [
        {
            "name": "Morning Workday Brew Rush",
            "product_name": "Remote Work Day Pass Combo",
            "objective": "Drive Footfall & Store Visits",
            "target_audience": "Remote workers & startup teams in Indiranagar",
            "platform": "Instagram",
            "budget": 4500.0,
            "duration_days": 21,
            "status": "Active",
            "strategy": "Geo-targeted Instagram Reels & Stories within 4 km of Indiranagar highlighting quiet seating, fast Wi-Fi, and affordable day-pass combos.",
            "suggested_audience": "Ages 22-36, Startup & Tech professionals, Freelancers within 5 km radius",
            "content_ideas": [
                "15-sec ASMR coffee pour + laptop desk setup Reel",
                "Carousel comparing coffee shop Wi-Fi speed vs working from home",
                "Customer spotlight testimonial from a local designer",
            ],
            "posting_schedule": [
                {"day": "Mon, Wed, Fri", "time": "8:30 AM", "format": "Instagram Reel / Story"},
                {"day": "Tue, Thu", "time": "1:00 PM", "format": "Carousel Post"},
                {"day": "Saturday", "time": "10:00 AM", "format": "Weekend Community Poll"},
            ],
            "budget_allocation": [
                {"channel": "Instagram Reels Ads", "percentage": 55, "amount": 2475},
                {"channel": "Local Creator Micro-Collabs", "percentage": 30, "amount": 1350},
                {"channel": "Story Boosts & Retargeting", "percentage": 15, "amount": 675},
            ],
            "suggested_kpis": ["Walk-in redemptions (target 120/mo)", "Cost per store visit < ₹40", "Reel save rate > 4.5%"],
            "reach": 18400,
            "engagements": 1490,
            "conversions": 138,
            "spend": 3850.0,
        },
        {
            "name": "WhatsApp Weekend Bakery Drops",
            "product_name": "Almond Jaggery Croissant",
            "objective": "Boost Repeat Orders",
            "target_audience": "Repeat neighborhood customers & families",
            "platform": "WhatsApp",
            "budget": 2000.0,
            "duration_days": 30,
            "status": "Active",
            "strategy": "Send Friday 5 PM fresh-batch pre-order menus on WhatsApp Broadcast with 1-tap UPI booking to prevent Sunday stockouts.",
            "suggested_audience": "Past walk-in customers & local apartment groups within 3 km",
            "content_ideas": [
                "Warm oven-fresh croissant photo with batch countdown",
                "Sunday family box bundle flash message",
            ],
            "posting_schedule": [
                {"day": "Friday", "time": "5:00 PM", "format": "WhatsApp Menu Broadcast"},
                {"day": "Sunday", "time": "8:00 AM", "format": "Fresh Batch Alert"},
            ],
            "budget_allocation": [
                {"channel": "WhatsApp Business Catalog & Offers", "percentage": 60, "amount": 1200},
                {"channel": "QR Table Tent Printouts", "percentage": 40, "amount": 800},
            ],
            "suggested_kpis": ["Broadcast open rate > 72%", "Pre-order conversion rate > 14%"],
            "reach": 6200,
            "engagements": 940,
            "conversions": 112,
            "spend": 1450.0,
        },
        {
            "name": "Cold Brew Summer Refresh",
            "product_name": "Filter Kaapi Cold Brew",
            "objective": "Brand Awareness & Trial",
            "target_audience": "College students & young coffee lovers",
            "platform": "Facebook",
            "budget": 3500.0,
            "duration_days": 14,
            "status": "Completed",
            "strategy": "Local awareness ads paired with 'Bring a friend for 20% off' afternoon happy-hour coupon between 3 PM and 6 PM.",
            "suggested_audience": "College students & young adults aged 19-28 in East Bengaluru",
            "content_ideas": [
                "Behind-the-scenes 18-hour cold brew extraction timelapse",
                "Student ID afternoon happy hour creative",
            ],
            "posting_schedule": [
                {"day": "Daily", "time": "2:30 PM", "format": "Afternoon Boost Ad"},
            ],
            "budget_allocation": [
                {"channel": "Facebook Local Radius Ads", "percentage": 75, "amount": 2625},
                {"channel": "In-store Sampling", "percentage": 25, "amount": 875},
            ],
            "suggested_kpis": ["Coupon claims > 150", "Afternoon footfall +25%"],
            "reach": 12900,
            "engagements": 710,
            "conversions": 84,
            "spend": 3400.0,
        },
    ]

    campaign_ids = []
    for idx, c in enumerate(demo_campaigns):
        created = (now - timedelta(days=25 - idx * 6)).isoformat(timespec="seconds")
        cur = conn.execute(
            """
            INSERT INTO campaigns (
                business_id, name, product_name, objective, target_audience, platform,
                budget, duration_days, status, strategy, suggested_audience,
                content_ideas, posting_schedule, budget_allocation, suggested_kpis,
                reach, engagements, conversions, spend, ai_mode, is_simulated, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'fallback', 1, ?)
            """,
            (
                biz_id,
                c["name"],
                c["product_name"],
                c["objective"],
                c["target_audience"],
                c["platform"],
                c["budget"],
                c["duration_days"],
                c["status"],
                c["strategy"],
                c["suggested_audience"],
                json.dumps(c["content_ideas"]),
                json.dumps(c["posting_schedule"]),
                json.dumps(c["budget_allocation"]),
                json.dumps(c["suggested_kpis"]),
                c["reach"],
                c["engagements"],
                c["conversions"],
                c["spend"],
                created,
            ),
        )
        campaign_ids.append((cur.lastrowid, c["platform"]))

    # 5. Generated Content History
    demo_contents = [
        (
            "Filter Kaapi Cold Brew",
            "Slow-steeped Chikmagalur Arabica cold brew infused with chicory notes.",
            "Young working professionals",
            "Instagram",
            "English",
            "Social Media Caption",
            "Friendly",
            "",
            "Beat the afternoon slump in Indiranagar with a glass of our 18-hour Filter Kaapi Cold Brew. Smooth, bold Chikmagalur Arabica meets authentic South Indian soul over ice.",
            "Handcrafted daily in small batches with zero refined sugar.",
            json.dumps(["#ArtisanBrewBake", "#FilterKaapiColdBrew", "#IndiranagarEats", "#BengaluruCoffee", "#SmallBatchCoffee"]),
            "Drop by before 6 PM or order on WhatsApp for 15-min pickup!",
            "Need an afternoon recharge? Grab our signature Filter Kaapi Cold Brew today at Artisan Brew & Bake.",
        ),
        (
            "Festive Millet Gift Hamper",
            "Curated box of ragi brownies, cardamom cookies, and single-estate roast.",
            "Families & Corporate Gifting",
            "WhatsApp",
            "Hinglish",
            "Festival Marketing",
            "Promotional",
            "Diwali",
            "Iss Diwali apno ko dein swaad aur sehat ka perfect gift! Artisan Brew & Bake ka Festive Millet Gift Hamper ab ready hai — ragi brownies, cardamom cookies aur fresh coffee roast ke saath.",
            "Guilt-free artisanal festive hampers handcrafted in Indiranagar.",
            json.dumps(["#DiwaliGifting", "#MilletGoodness", "#BengaluruBakery", "#ShopLocalIndia"]),
            "Pre-book karein aaj hi — custom corporate ribbons available!",
            "Limited Diwali batch! Reserve your Festive Millet Gift Hamper before Friday.",
        ),
    ]
    for idx, item in enumerate(demo_contents):
        conn.execute(
            """
            INSERT INTO generated_content (
                business_id, product_name, product_description, target_audience,
                platform, language, content_type, tone, festival_tag,
                caption, promotional_description, hashtags, cta_text, ad_copy,
                ai_mode, is_saved, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'fallback', 1, ?)
            """,
            (biz_id, *item, (now - timedelta(days=3 - idx)).isoformat(timespec="seconds")),
        )

    # 6. Customer Segments (AI Estimates)
    demo_segments = [
        (
            "Working Professionals",
            34.0,
            ["Specialty coffee", "Quiet workspace", "Quick healthy breakfasts"],
            "High weekday morning and mid-day frequency; values speed, Wi-Fi, and consistent quality.",
            ["Instagram", "LinkedIn", "WhatsApp"],
            "Promote Remote Work Day Passes and morning subscription combos via geo-targeted Reels.",
        ),
        (
            "Local Customers",
            22.0,
            ["Fresh sourdough", "Neighborhood community", "Weekend treats"],
            "Walk-in repeat buyers living within 2-3 km; responsive to WhatsApp batch alerts.",
            ["WhatsApp", "Instagram"],
            "Build a WhatsApp VIP broadcast list for fresh-out-of-the-oven weekend drops.",
        ),
        (
            "Students",
            16.0,
            ["Iced beverages", "Affordable combos", "Aesthetic hangout spots"],
            "Price-sensitive, afternoon hangout visits in groups of 2-4; shares reels & tags friends.",
            ["Instagram", "WhatsApp"],
            "Run 3 PM - 6 PM student happy hours and 'Tag a friend' giveaway Reels.",
        ),
        (
            "Families",
            14.0,
            ["Celebration cakes", "Millet hampers", "Weekend brunch"],
            "Higher average order value on weekends and festivals; prefers bundled boxes.",
            ["Facebook", "WhatsApp"],
            "Highlight family brunch platters and festive gift hampers ahead of Indian holidays.",
        ),
        (
            "Repeat Customers",
            14.0,
            ["Loyalty rewards", "Exclusive seasonal flavours", "Consistent brew"],
            "Predictable weekly spend; highest retention and referral potential.",
            ["WhatsApp", "Instagram"],
            "Offer a 'Buy 5 Coffees, 6th Free' digital loyalty punch card on WhatsApp.",
        ),
    ]
    for seg_name, share, interests, behaviour, platforms, strat in demo_segments:
        conn.execute(
            """
            INSERT INTO customer_segments (
                business_id, segment_name, share_percentage, interests, buying_behaviour,
                preferred_platforms, suggested_strategy, is_ai_estimate, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (
                biz_id,
                seg_name,
                share,
                json.dumps(interests),
                behaviour,
                json.dumps(platforms),
                strat,
                now_str,
            ),
        )

    # 7. Smart Offers
    demo_offers = [
        (
            "Morning Remote Work Bundle",
            "Bundle Offer",
            "Remote Work Day Pass Combo",
            420.0,
            58.0,
            15.0,
            357.0,
            180.6,
            "Mon-Fri (9 AM - 1 PM) for 14 days",
            "WORKBREW15",
            "15% off on Work Day Pass Combo to boost weekday morning seat occupancy while keeping a healthy 43% net margin.",
        ),
        (
            "First-Time Kaapi Welcome",
            "First-Time Customer Offer",
            "Filter Kaapi Cold Brew",
            240.0,
            62.0,
            20.0,
            192.0,
            100.8,
            "Valid for 30 days on first store visit",
            "HELLO20",
            "20% welcome discount for new neighborhood walk-ins to convert first-time tasters into repeat subscribers.",
        ),
    ]
    for title, otype, prod, orig, margin, disc, final_p, est_profit, dur, code, desc in demo_offers:
        conn.execute(
            """
            INSERT INTO offers (
                business_id, title, offer_type, product_name, original_price,
                profit_margin_pct, discount_pct, final_price, estimated_profit,
                duration_text, promo_code, description, status, ai_mode, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', 'fallback', ?)
            """,
            (biz_id, title, otype, prod, orig, margin, disc, final_p, est_profit, dur, code, desc, now_str),
        )

    # 8. Analytics (30 days of simulated platform + campaign metrics clearly marked is_simulated=1)
    platforms_cycle = ["Instagram", "WhatsApp", "Facebook", "LinkedIn"]
    for day_offset in range(29, -1, -1):
        dt = (now - timedelta(days=day_offset)).strftime("%Y-%m-%d")
        # Generate realistic fluctuating metrics per day across active platforms
        for p_idx, (cid, plat) in enumerate(campaign_ids):
            base_reach = 480 if plat == "Instagram" else (210 if plat == "WhatsApp" else 360)
            wave = ((day_offset + p_idx * 3) % 7) * 45
            weekend_boost = 1.25 if (now - timedelta(days=day_offset)).weekday() >= 4 else 1.0
            reach = int((base_reach + wave) * weekend_boost)
            impressions = int(reach * 1.38)
            eng_rate = 0.082 if plat == "Instagram" else (0.148 if plat == "WhatsApp" else 0.054)
            engagements = int(reach * eng_rate)
            clicks = int(engagements * 0.42)
            conversions = max(1, int(clicks * (0.24 if plat == "WhatsApp" else 0.14)))
            spend = round((120 + (day_offset % 4) * 20) if plat != "WhatsApp" else 48, 2)
            revenue = round(conversions * 295.0, 2)
            conn.execute(
                """
                INSERT INTO analytics (
                    business_id, campaign_id, metric_date, platform, reach, impressions,
                    engagements, clicks, conversions, spend, revenue_attributed, is_simulated
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (biz_id, cid, dt, plat, reach, impressions, engagements, clicks, conversions, spend, revenue),
            )
        # Also add light organic LinkedIn presence twice a week
        if day_offset % 4 == 0:
            conn.execute(
                """
                INSERT INTO analytics (
                    business_id, campaign_id, metric_date, platform, reach, impressions,
                    engagements, clicks, conversions, spend, revenue_attributed, is_simulated
                ) VALUES (?, NULL, ?, 'LinkedIn', 190, 260, 18, 9, 2, 0, 840.0, 1)
                """,
                (biz_id, dt),
            )

    # 9. AI Recommendations
    demo_recs = [
        (
            "Budget Allocation",
            "Facebook Cold Brew campaign has lower engagement rate (5.5%) and higher cost per conversion than Instagram & WhatsApp.",
            "Shift 30% of Facebook ad spend toward Instagram Reels and WhatsApp pre-order drops.",
            "Instagram shows 8.2% engagement and WhatsApp converts repeat buyers at 14%+.",
            "Projected +22% increase in total monthly conversions within the same ₹15,000 budget.",
            "High",
        ),
        (
            "Festival Readiness",
            "Upcoming seasonal gifting window lacks an active pre-order campaign for Festive Millet Gift Hampers.",
            "Launch a 10-day early-bird Festival Hamper campaign with 10% bulk corporate discount.",
            "Your Festive Millet Gift Hamper carries a strong 48% margin, leaving ample room for early-bird incentives.",
            "Capture high-ticket family & corporate orders 2 weeks before peak competition.",
            "High",
        ),
        (
            "Audience Focus",
            "Afternoon hours (3 PM - 6 PM) show underutilized seating compared to morning remote-worker rush.",
            "Target the Students segment with an afternoon Iced Kaapi + Croissant combo offer.",
            "Students represent an estimated 16% local segment and actively visit cafes in groups during late afternoons.",
            "Increase off-peak daily revenue by an estimated 15-18%.",
            "Medium",
        ),
    ]
    for cat, prob, act, reason, benefit, prio in demo_recs:
        conn.execute(
            """
            INSERT INTO ai_recommendations (
                business_id, category, problem_identified, recommended_action,
                reason, expected_benefit, priority, status, is_preliminary, ai_mode, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', 0, 'fallback', ?)
            """,
            (biz_id, cat, prob, act, reason, benefit, prio, now_str),
        )

    # 10. Competitors (user-entered sample competitors for Demo Mode)
    demo_competitors = [
        (
            "Third Wave Roasters (Nearby Chain)",
            "Premium urban specialty coffee chain with standardized menu",
            "App loyalty points, seasonal cold brews",
            "Instagram, Google Maps, Swiggy",
            "Premium",
            "Strong brand recall, but less personalized neighborhood warmth and higher pricing.",
        ),
        (
            "Corner Crust Bakery",
            "Traditional neighborhood bakery focused on daily breads & puffs",
            "Evening clearance discounts after 8 PM",
            "WhatsApp, Local Posters",
            "Budget",
            "Low prices, minimal social media content or specialty coffee pairings.",
        ),
    ]
    for cname, pos, offers, plats, tier, notes in demo_competitors:
        conn.execute(
            """
            INSERT INTO competitors (
                business_id, name, positioning, key_offers, active_platforms, price_tier, notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (biz_id, cname, pos, offers, plats, tier, notes, now_str),
        )

    # 11. Chat History
    conn.execute(
        """
        INSERT INTO chat_history (business_id, role, message, ai_mode, created_at)
        VALUES (?, 'assistant', ?, 'fallback', ?)
        """,
        (
            biz_id,
            "Hi Ananya! I'm MarketMate AI, your marketing strategist for Artisan Brew & Bake in Indiranagar. Ask me for campaign ideas, festival promotions, pricing offers, or ways to boost weekday afternoon footfall!",
            now_str,
        ),
    )

    conn.commit()
