import json
import random
import re
import requests
from config import Config


def is_gemini_configured() -> bool:
    key = Config.GEMINI_API_KEY
    return bool(key and not key.startswith("your_") and len(key) > 12)


def _extract_json(text: str):
    text = text.strip()
    # Strip markdown code fences if present
    fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fenced:
        text = fenced.group(1).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Attempt to locate outermost JSON object or array
        obj_match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", text)
        if obj_match:
            try:
                return json.loads(obj_match.group(1))
            except json.JSONDecodeError:
                return None
    return None


def _call_gemini(prompt: str, expect_json: bool = True):
    if not is_gemini_configured():
        return None, "fallback"

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{Config.GEMINI_MODEL}:generateContent?key={Config.GEMINI_API_KEY}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.75,
            "topP": 0.9,
            "maxOutputTokens": 1800,
        },
    }
    if expect_json:
        payload["generationConfig"]["responseMimeType"] = "application/json"

    try:
        resp = requests.post(url, json=payload, timeout=20)
        if resp.status_code != 200:
            return None, "fallback"
        data = resp.json()
        candidates = data.get("candidates", [])
        if not candidates:
            return None, "fallback"
        parts = candidates[0].get("content", {}).get("parts", [])
        raw_text = "".join(p.get("text", "") for p in parts).strip()
        if not raw_text:
            return None, "fallback"
        if expect_json:
            parsed = _extract_json(raw_text)
            if parsed is not None:
                return parsed, "gemini"
            return None, "fallback"
        return raw_text, "gemini"
    except Exception:
        return None, "fallback"


def _slug_tag(text: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9]", "", text or "")
    return cleaned[:24] if cleaned else "SmallBusiness"


def generate_marketing_content(business: dict, params: dict) -> dict:
    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    b_loc = business.get("location", "your city")
    product = params.get("product_name", "Featured Offering")
    desc = params.get("product_description", "")
    audience = params.get("target_audience") or business.get("target_audience") or "local customers"
    platform = params.get("platform", "Instagram")
    language = params.get("language", "English")
    content_type = params.get("content_type", "Social Media Caption")
    tone = params.get("tone", "Friendly")
    festival = params.get("festival_tag", "").strip()
    variation_seed = params.get("variation", 0)

    prompt = f"""
You are a senior small-business marketing copywriter.
Generate tailored marketing content for:
- Business Name: {b_name} ({b_cat}, located in {b_loc})
- Product/Service: {product}
- Product Description: {desc}
- Target Audience: {audience}
- Platform: {platform}
- Output Language: {language} (write caption, promotional_description, cta_text, ad_copy naturally in {language})
- Content Type: {content_type}
- Tone: {tone}
- Festival/Occasion: {festival or 'None'}
- Variation hint: {variation_seed}

Return ONLY valid JSON with keys:
"caption" (string),
"promotional_description" (string),
"hashtags" (array of 5-7 hashtag strings starting with #),
"cta_text" (string),
"ad_copy" (string)
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    if ai_res and isinstance(ai_res, dict) and ai_res.get("caption"):
        hashtags = ai_res.get("hashtags", [])
        if isinstance(hashtags, str):
            hashtags = [h.strip() for h in hashtags.split() if h.strip()]
        return {
            "caption": ai_res.get("caption", ""),
            "promotional_description": ai_res.get("promotional_description", ""),
            "hashtags": hashtags[:8],
            "cta_text": ai_res.get("cta_text", ""),
            "ad_copy": ai_res.get("ad_copy", ""),
            "ai_mode": mode,
        }

    # Dynamic context-aware fallback engine
    city_short = b_loc.split(",")[0].strip() or "Town"
    fest_prefix = f"{festival} Special: " if festival else ""
    fest_tag = f"#{_slug_tag(festival)}Special" if festival else f"#{_slug_tag(b_cat)}"
    tone_openers = {
        "Professional": [
            f"Elevate your experience with {product} by {b_name}.",
            f"Crafted with precision for {audience}: discover {product}.",
        ],
        "Friendly": [
            f"Hey {city_short}! Ready to brighten your day with {product}?",
            f"Your neighborhood favorite {b_name} just made {product} even better for you!",
        ],
        "Promotional": [
            f"{fest_prefix}Don't miss out on {product} at {b_name}!",
            f"Limited-time spotlight on {product} — specially curated for {audience}!",
        ],
        "Creative": [
            f"Every detail of {product} tells a story from {b_loc}.",
            f"Why settle for ordinary when {product} at {b_name} hits differently?",
        ],
    }
    opener_list = tone_openers.get(tone, tone_openers["Friendly"])
    opener = opener_list[(variation_seed + len(product)) % len(opener_list)]
    detail = f" {desc.strip()}" if desc.strip() else f" Thoughtfully designed for {audience} right here in {b_loc}."

    platform_cta = {
        "Instagram": "Tap the link in bio or DM us to reserve yours today!",
        "Facebook": f"Visit {b_name} in {city_short} or message our page to order now.",
        "WhatsApp": f"Reply to this message with 'ORDER' for quick pickup or doorstep delivery from {b_name}!",
        "LinkedIn": f"Connect with {b_name} to explore bulk orders, partnerships, and custom packages.",
    }.get(platform, f"Visit {b_name} today!")

    if language == "Hindi":
        fest_hi = f"{festival} के शुभ अवसर पर " if festival else ""
        caption = (
            f"{fest_hi}{b_name} ({city_short}) लेकर आया है खास {product}! "
            f"{audience} के लिए बेहतरीन क्वालिटी और भरोसा। {desc or 'आज ही अनुभव करें और फर्क महसूस करें।'}"
        )
        promo_desc = f"{b_name} की ओर से {product} — ताज़गी, गुणवत्ता और किफ़ायती दाम का सही संगम।"
        cta = "आज ही ऑर्डर करें या हमारे स्टोर पर आएं — सीमित समय का विशेष अवसर!"
        ad_copy = f"{fest_hi}{product} अब {b_name} पर उपलब्ध। {city_short} में अपनी पसंद अभी बुक करें!"
    elif language == "Kannada":
        fest_kn = f"{festival} ಹಬ್ಬದ ವಿಶೇಷ! " if festival else ""
        caption = (
            f"{fest_kn}{b_name} ({city_short}) ನಿಂದ ನಿಮ್ಮ ನೆಚ್ಚಿನ {product}. "
            f"{audience} ಗಾಗಿ ವಿಶೇಷವಾಗಿ ತಯಾರಿಸಲಾಗಿದೆ. {desc or 'ಇಂದೇ ಭೇಟಿ ನೀಡಿ ಮತ್ತು ಗುಣಮಟ್ಟವನ್ನು ಅನುಭವಿಸಿ!'}"
        )
        promo_desc = f"{b_name} ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಶ್ರೇಷ್ಠ ಗುಣಮಟ್ಟದ {product} — ಸ್ಥಳೀಯರ ಮೆಚ್ಚಿನ ಆಯ್ಕೆ."
        cta = "ಇಂದೇ WhatsApp ಅಥವಾ ಅಂಗಡಿಗೆ ಭೇಟಿ ನೀಡಿ ನಿಮ್ಮ ಆರ್ಡರ್ ಬುಕ್ ಮಾಡಿ!"
        ad_copy = f"{fest_kn}{city_short} ನಲ್ಲಿ {product} ಬೇಕೇ? {b_name} ನಲ್ಲಿ ವಿಶೇಷ ಕೊಡುಗೆಯೊಂದಿಗೆ ಇಂದೇ ಪಡೆಯಿರಿ."
    elif language == "Hinglish":
        fest_hg = f"Iss {festival} par " if festival else ""
        caption = (
            f"{fest_hg}{b_name} ({city_short}) ka signature {product} try kiya kya? "
            f"Specially {audience} ke liye bana — {desc or 'fresh quality, great value, aur full local vibe!'}"
        )
        promo_desc = f"{b_name} ka {product}: har occasion ke liye perfect choice in {city_short}."
        cta = "Abhi DM ya WhatsApp karein aur apna order lock karein!"
        ad_copy = f"{fest_hg}{product} at {b_name}! {audience} ke liye best deal — aaj hi grab karein."
    else:
        caption = f"{opener}{detail}"
        if festival:
            caption = f"[{festival} Edition] {caption}"
        promo_desc = (
            f"{b_name} presents {product} ({content_type}) — tailored for {audience} in {b_loc}. "
            f"{'Celebrate ' + festival + ' with local craftsmanship.' if festival else 'Crafted for memorable everyday value.'}"
        )
        cta = platform_cta
        ad_copy = (
            f"{fest_prefix}{product} by {b_name} | Built for {audience} in {city_short}. {cta}"
        )

    hashtags = [
        f"#{_slug_tag(b_name)}",
        f"#{_slug_tag(product)}",
        f"#{_slug_tag(city_short)}Business",
        fest_tag,
        "#SupportLocal",
        f"#{_slug_tag(platform)}Marketing",
    ]

    return {
        "caption": caption,
        "promotional_description": promo_desc,
        "hashtags": hashtags,
        "cta_text": cta,
        "ad_copy": ad_copy,
        "ai_mode": "fallback",
    }


def generate_campaign_plan(business: dict, params: dict) -> dict:
    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    b_loc = business.get("location", "your city")
    c_name = params.get("name", "Growth Campaign")
    product = params.get("product_name", "Core Offering")
    objective = params.get("objective", "Increase Sales")
    audience = params.get("target_audience") or business.get("target_audience") or "Local shoppers"
    platform = params.get("platform", "Instagram")
    budget = float(params.get("budget") or 3000)
    duration = int(params.get("duration_days") or 14)

    prompt = f"""
You are a growth marketing strategist for small businesses.
Create a realistic, actionable campaign plan:
- Business: {b_name} ({b_cat} in {b_loc})
- Campaign Name: {c_name}
- Product/Service: {product}
- Objective: {objective}
- Target Audience: {audience}
- Primary Platform: {platform}
- Total Budget: INR {budget}
- Duration: {duration} days

Return ONLY valid JSON with:
"strategy" (string),
"suggested_audience" (string),
"content_ideas" (array of 3-4 concise strings),
"posting_schedule" (array of 3 objects with "day", "time", "format"),
"budget_allocation" (array of 3 objects with "channel", "percentage" summing to 100, "amount" summing to {budget}),
"suggested_kpis" (array of 3-4 measurable KPI strings)
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    if ai_res and isinstance(ai_res, dict) and ai_res.get("strategy"):
        return {
            "strategy": ai_res.get("strategy", ""),
            "suggested_audience": ai_res.get("suggested_audience", audience),
            "content_ideas": ai_res.get("content_ideas", []),
            "posting_schedule": ai_res.get("posting_schedule", []),
            "budget_allocation": ai_res.get("budget_allocation", []),
            "suggested_kpis": ai_res.get("suggested_kpis", []),
            "ai_mode": mode,
        }

    # Context-aware fallback
    city = b_loc.split(",")[0].strip() or "local area"
    p1 = round(budget * 0.55, 2)
    p2 = round(budget * 0.25, 2)
    p3 = round(budget - p1 - p2, 2)

    strategy = (
        f"Run a {duration}-day {platform}-first '{c_name}' sprint for {b_name} spotlighting {product} to achieve "
        f"'{objective}'. Pair hyper-local {city} geo-targeting (3-5 km radius) with creator/customer proof and a trackable offer CTA."
    )
    suggested_audience = (
        f"Primary: {audience} within 5 km of {b_loc}. Lookalike/Secondary: Frequent local shoppers engaging with {b_cat} content."
    )
    content_ideas = [
        f"Short vertical video: 20-sec behind-the-scenes showcase of {product} at {b_name}",
        f"Customer social proof carousel highlighting why {audience} choose {product}",
        f"Urgency reminder post for the final 48 hours of the {duration}-day {c_name} offer",
        f"Interactive {platform} poll/Q&A to capture warm leads and DMs",
    ]
    posting_schedule = [
        {"day": "Mon, Wed, Fri", "time": "11:30 AM", "format": f"{platform} Short Video / Reel"},
        {"day": "Tue, Thu", "time": "6:30 PM", "format": "Carousel / Offer Post"},
        {"day": "Saturday", "time": "10:00 AM", "format": "Weekend Community Story & CTA"},
    ]
    budget_allocation = [
        {"channel": f"{platform} Local Reach & Lead Ads", "percentage": 55, "amount": p1},
        {"channel": "Creative Production & Micro-Creators", "percentage": 25, "amount": p2},
        {"channel": "Warm Retargeting & Offer Boosts", "percentage": 20, "amount": p3},
    ]
    est_reach = int(max(1200, budget * 3.8))
    est_conv = int(max(15, budget / 85))
    suggested_kpis = [
        f"Estimated Reach: {est_reach:,}+ local views in {duration} days",
        f"Target Engagement Rate: > 5.5% on {platform}",
        f"Conversion Goal: {est_conv}+ inquiries/orders (~₹{round(budget / max(1, est_conv), 0):.0f} CPA)",
    ]

    return {
        "strategy": strategy,
        "suggested_audience": suggested_audience,
        "content_ideas": content_ideas,
        "posting_schedule": posting_schedule,
        "budget_allocation": budget_allocation,
        "suggested_kpis": suggested_kpis,
        "ai_mode": "fallback",
    }


def generate_customer_segments(business: dict, products: list) -> tuple:
    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    b_loc = business.get("location", "your city")
    b_aud = business.get("target_audience", "local customers")
    prod_names = ", ".join(p.get("name", "") for p in products[:6]) or "core offerings"

    prompt = f"""
You are a consumer insights analyst. Generate 5 realistic estimated customer segments for this small business.
NOTE: These are AI-estimated behavioral archetypes, NOT real personal customer data.
- Business: {b_name} ({b_cat} in {b_loc})
- Target Audience Description: {b_aud}
- Products/Services: {prod_names}

Choose relevant segments from categories like: Working Professionals, Students, Families, Local Customers, Premium Buyers, Budget-Conscious Buyers, Repeat Customers.

Return ONLY a JSON array of 5 objects, each with:
"segment_name" (string),
"share_percentage" (number, 5 sizes summing to 100),
"interests" (array of 3 strings),
"buying_behaviour" (string),
"preferred_platforms" (array of 2-3 platform names),
"suggested_strategy" (string)
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    if isinstance(ai_res, list) and len(ai_res) >= 3:
        return ai_res[:7], mode

    # Dynamic context-aware fallback
    segments = [
        {
            "segment_name": "Working Professionals",
            "share_percentage": 30,
            "interests": [f"Time-saving {b_cat} options", "Quality consistency", "Digital ordering"],
            "buying_behaviour": f"Frequent weekday buyers near {b_loc}; values convenience and quick UPI/online checkout.",
            "preferred_platforms": ["Instagram", "LinkedIn", "WhatsApp"],
            "suggested_strategy": f"Highlight convenience and quick turnaround for {prod_names} during weekday hours.",
        },
        {
            "segment_name": "Local Customers",
            "share_percentage": 25,
            "interests": ["Neighborhood trust", "Fresh local offerings", "Word-of-mouth deals"],
            "buying_behaviour": f"Walk-in and nearby repeat visitors within 3 km of {b_loc}; responds well to personal touch.",
            "preferred_platforms": ["WhatsApp", "Instagram"],
            "suggested_strategy": "Use WhatsApp Broadcast updates for weekly specials and neighborhood referral rewards.",
        },
        {
            "segment_name": "Students",
            "share_percentage": 16,
            "interests": ["Affordable combos", "Trendy reels", "Group hangout value"],
            "buying_behaviour": "Price-conscious, active on social media, often buys in groups during afternoons or weekends.",
            "preferred_platforms": ["Instagram", "WhatsApp"],
            "suggested_strategy": "Run student-friendly combo offers and shareable Instagram Reels challenges.",
        },
        {
            "segment_name": "Families",
            "share_percentage": 15,
            "interests": ["Weekend packages", "Festival gifting", "Trusted quality"],
            "buying_behaviour": "Larger basket sizes on weekends and festivals; researches reviews before visiting.",
            "preferred_platforms": ["Facebook", "WhatsApp"],
            "suggested_strategy": f"Promote family-sized bundles and festival packs featuring {prod_names}.",
        },
        {
            "segment_name": "Repeat Customers",
            "share_percentage": 14,
            "interests": ["VIP perks", "New arrivals", "Loyalty discounts"],
            "buying_behaviour": f"High-trust advocates for {b_name} who purchase monthly or weekly and refer friends.",
            "preferred_platforms": ["WhatsApp", "Instagram"],
            "suggested_strategy": "Launch a simple loyalty punch card or early-bird access to seasonal launches.",
        },
    ]
    return segments, "fallback"


def generate_smart_offer(business: dict, params: dict) -> dict:
    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    product_name = params.get("product_name", "Featured Product")
    original_price = max(1.0, float(params.get("original_price") or 500))
    margin_pct = min(95.0, max(5.0, float(params.get("profit_margin_pct") or 40)))
    offer_type = params.get("offer_type", "Percentage Discount")
    occasion = params.get("occasion", "").strip()

    # Deterministic profitability guardrails
    cost_price = original_price * (1.0 - margin_pct / 100.0)
    # Safe max discount preserves at least 35% of gross margin
    max_safe_discount = round(max(5.0, min(35.0, margin_pct * 0.55)), 1)
    suggested_discount = round(min(max_safe_discount, max(8.0, margin_pct * 0.35)), 1)

    if offer_type == "Buy 1 Get 1":
        # BOGO effective discount on 2 units: bundle price = 1.5x or 1.4x if margin < 55%, else true BOGO (50% off effective if margin >= 60%)
        if margin_pct >= 62:
            suggested_discount = 40.0  # Effective 40% off on 2-pack or 2nd item 80% off to protect profit
        else:
            suggested_discount = round(min(30.0, max_safe_discount), 1)
    elif offer_type == "First-Time Customer Offer":
        suggested_discount = round(min(25.0, max(10.0, margin_pct * 0.4)), 1)
    elif offer_type == "Festival Offer":
        suggested_discount = round(min(25.0, max(10.0, margin_pct * 0.38)), 1)

    final_price = round(original_price * (1.0 - suggested_discount / 100.0), 2)
    estimated_profit = round(final_price - cost_price, 2)
    if estimated_profit <= 0:
        suggested_discount = round(max(5.0, margin_pct * 0.25), 1)
        final_price = round(original_price * (1.0 - suggested_discount / 100.0), 2)
        estimated_profit = round(final_price - cost_price, 2)

    prompt = f"""
You are a retail pricing strategist. Write promotional copy for a profitable small-business offer:
- Business: {b_name} ({b_cat})
- Product: {product_name}
- Offer Type: {offer_type}
- Occasion: {occasion or 'General Growth'}
- Original Price: INR {original_price}
- Profit Margin: {margin_pct}%
- Recommended Safe Discount: {suggested_discount}%
- Final Offer Price: INR {final_price} (Profit per unit: INR {estimated_profit})

Return ONLY valid JSON with:
"title" (short catchy offer title),
"duration_text" (e.g. "7 days (Fri-Thu)" or "14 days limited run"),
"promo_code" (uppercase alphanumeric code 6-12 chars),
"description" (2-sentence persuasive offer explanation mentioning why it protects margin and drives conversions)
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    code_prefix = _slug_tag(product_name)[:5].upper() or "SAVE"
    default_code = f"{code_prefix}{int(suggested_discount)}"

    if ai_res and isinstance(ai_res, dict) and ai_res.get("title"):
        return {
            "title": ai_res.get("title", f"{offer_type} on {product_name}"),
            "offer_type": offer_type,
            "product_name": product_name,
            "original_price": round(original_price, 2),
            "profit_margin_pct": round(margin_pct, 1),
            "discount_pct": suggested_discount,
            "final_price": final_price,
            "estimated_profit": estimated_profit,
            "duration_text": ai_res.get("duration_text", "10 days limited window"),
            "promo_code": re.sub(r"[^A-Z0-9]", "", str(ai_res.get("promo_code", default_code)).upper())[:12] or default_code,
            "description": ai_res.get("description", ""),
            "ai_mode": mode,
        }

    # Context-aware fallback copy
    occ_text = f"{occasion} " if occasion else ""
    type_titles = {
        "Percentage Discount": f"{occ_text}Smart {int(suggested_discount)}% Off {product_name}",
        "Buy 1 Get 1": f"{occ_text}Duo Value Deal on {product_name}",
        "Festival Offer": f"{occasion or 'Festive'} Celebration Deal: {product_name}",
        "First-Time Customer Offer": f"Welcome Treat: {int(suggested_discount)}% Off {product_name}",
        "Loyalty Reward": f"VIP Repeat Member Perk: {product_name}",
        "Bundle Offer": f"Value Combo Savings on {product_name}",
    }
    title = type_titles.get(offer_type, f"{offer_type}: {product_name}")
    duration_text = (
        "10 days (Festive Pre-Booking Window)"
        if offer_type == "Festival Offer"
        else ("14 days (Off-Peak Boost)" if offer_type == "Bundle Offer" else "7-Day Flash Campaign")
    )
    description = (
        f"Offer {suggested_discount}% savings on {product_name} (down from ₹{original_price:.0f} to ₹{final_price:.0f}) "
        f"using code {default_code}. Engineered around your {margin_pct:.0f}% margin so {b_name} retains ₹{estimated_profit:.0f} net profit per sale."
    )

    return {
        "title": title,
        "offer_type": offer_type,
        "product_name": product_name,
        "original_price": round(original_price, 2),
        "profit_margin_pct": round(margin_pct, 1),
        "discount_pct": suggested_discount,
        "final_price": final_price,
        "estimated_profit": estimated_profit,
        "duration_text": duration_text,
        "promo_code": default_code,
        "description": description,
        "ai_mode": "fallback",
    }


def generate_recommendations(business: dict, campaigns: list, analytics_summary: dict, products: list) -> tuple:
    has_sufficient_data = len(campaigns) >= 1 and analytics_summary.get("total_reach", 0) > 0
    is_preliminary = 0 if has_sufficient_data else 1

    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    b_loc = business.get("location", "your city")

    prompt = f"""
You are a senior AI marketing advisor analyzing real business metrics.
Business: {b_name} ({b_cat}, {b_loc})
Campaign Count: {len(campaigns)}
Active Campaigns: {analytics_summary.get('active_campaigns', 0)}
Total Reach: {analytics_summary.get('total_reach', 0)}
Engagement Rate: {analytics_summary.get('engagement_rate', 0)}%
Total Conversions: {analytics_summary.get('total_conversions', 0)}
Platform Breakdown: {json.dumps(analytics_summary.get('platform_breakdown', []))}
Products Count: {len(products)}
Data Sufficiency: {"Sufficient real/demo campaign data" if has_sufficient_data else "Sparse data - mark recommendations preliminary"}

Generate 4 specific, actionable recommendations. Return ONLY a JSON array of 4 objects with:
"category" (one of: "Engagement", "Promotional Offers", "Audience Focus", "Posting Frequency", "Content Quality", "Budget Allocation"),
"problem_identified" (string),
"recommended_action" (string),
"reason" (string),
"expected_benefit" (string),
"priority" ("High", "Medium", or "Low")
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    if isinstance(ai_res, list) and len(ai_res) >= 2:
        recs = []
        for r in ai_res[:5]:
            recs.append(
                {
                    "category": r.get("category", "Engagement"),
                    "problem_identified": r.get("problem_identified", ""),
                    "recommended_action": r.get("recommended_action", ""),
                    "reason": r.get("reason", ""),
                    "expected_benefit": r.get("expected_benefit", ""),
                    "priority": r.get("priority", "Medium"),
                    "is_preliminary": is_preliminary,
                }
            )
        return recs, mode

    # Data-driven fallback recommendations
    recs = []
    plat_data = analytics_summary.get("platform_breakdown", [])
    if not has_sufficient_data:
        recs = [
            {
                "category": "Content Quality",
                "problem_identified": f"{b_name} currently has no tracked campaign performance logs yet (Preliminary insight).",
                "recommended_action": "Launch your first 14-day local awareness campaign in Campaign Planner and generate 3 platform posts in AI Content Studio.",
                "reason": "Consistent multi-format content builds baseline reach and engagement metrics for deeper optimization.",
                "expected_benefit": "Establish baseline CTR and conversion benchmarks within 2 weeks.",
                "priority": "High",
                "is_preliminary": 1,
            },
            {
                "category": "Promotional Offers",
                "problem_identified": "No active margin-protected introductory offer detected for first-time local buyers (Preliminary insight).",
                "recommended_action": "Create a First-Time Customer Offer (10-15% off) in Offers & Discounts using your highest-margin product.",
                "reason": "Low-friction welcome offers accelerate initial trial for neighborhood businesses.",
                "expected_benefit": "Higher initial conversion rate while protecting unit profitability.",
                "priority": "Medium",
                "is_preliminary": 1,
            },
            {
                "category": "Posting Frequency",
                "problem_identified": "Irregular posting cadence limits organic discovery in local feeds (Preliminary insight).",
                "recommended_action": "Publish 3 posts per week (2 short visual reels/photos + 1 WhatsApp/community update).",
                "reason": "Algorithmic consistency favors accounts that maintain steady 3x/week local engagement.",
                "expected_benefit": "Projected 25-40% lift in organic local impressions over 30 days.",
                "priority": "Medium",
                "is_preliminary": 1,
            },
        ]
        return recs, "fallback"

    # Analyze real platform breakdown
    sorted_plats = sorted(
        plat_data,
        key=lambda x: (x.get("engagements", 0) / max(1, x.get("reach", 1))),
        reverse=True,
    )
    top_plat = sorted_plats[0]["platform"] if sorted_plats else "Instagram"
    low_plat = sorted_plats[-1]["platform"] if len(sorted_plats) > 1 else "Facebook"
    eng_rate = analytics_summary.get("engagement_rate", 0)

    recs.append(
        {
            "category": "Budget Allocation",
            "problem_identified": f"{low_plat} is trailing {top_plat} in engagement efficiency across your current campaigns.",
            "recommended_action": f"Reallocate 25-30% of {low_plat} spend into {top_plat} short-form creatives and direct CTA offers.",
            "reason": f"Your live metrics show {top_plat} delivering higher engagement and lower cost per conversion.",
            "expected_benefit": "Projected +18% to +24% more conversions without increasing monthly ad spend.",
            "priority": "High",
            "is_preliminary": 0,
        }
    )

    if eng_rate < 6.0:
        recs.append(
            {
                "category": "Engagement",
                "problem_identified": f"Overall engagement rate is {eng_rate:.1f}%, below the 6.5% local small-business benchmark.",
                "recommended_action": "Switch 50% of static posts to local Reels, customer stories, and bilingual (English + Hinglish/regional) captions.",
                "reason": "Localized vernacular storytelling and behind-the-scenes clips drive 2x higher saves and shares.",
                "expected_benefit": "Raise engagement rate above 6.5% over the next 2-3 weeks.",
                "priority": "High",
                "is_preliminary": 0,
            }
        )
    else:
        recs.append(
            {
                "category": "Promotional Offers",
                "problem_identified": f"Strong engagement ({eng_rate:.1f}%) can be monetized more aggressively via margin-safe bundles.",
                "recommended_action": f"Pair top-performing {top_plat} posts with a limited-time Bundle Offer or Loyalty Reward.",
                "reason": "High audience attention converts best when paired with a time-bound promo code.",
                "expected_benefit": "Convert passive engagement into measurable repeat store visits.",
                "priority": "Medium",
                "is_preliminary": 0,
            }
        )

    top_prod = products[0]["name"] if products else "your flagship product"
    recs.append(
        {
            "category": "Audience Focus",
            "problem_identified": f"Off-peak weekday demand for {top_prod} is under-indexed compared to weekend spikes.",
            "recommended_action": f"Run a targeted weekday promo for Working Professionals & Students near {b_loc}.",
            "reason": "Segmenting peak vs off-peak messaging maximizes capacity utilization.",
            "expected_benefit": "Smooth out weekday revenue dips by an estimated 12-16%.",
            "priority": "Medium",
            "is_preliminary": 0,
        }
    )

    recs.append(
        {
            "category": "Posting Frequency",
            "problem_identified": "Festive and seasonal pre-booking windows require a 14-day lead time to capture early orders.",
            "recommended_action": "Schedule festival-specific campaigns from the Festival Calendar at least 10 days before major holidays.",
            "reason": "Early-bird festive promotions avoid last-minute ad auction cost spikes.",
            "expected_benefit": "Lower CPC by ~20% and stronger pre-order volume.",
            "priority": "Low",
            "is_preliminary": 0,
        }
    )

    return recs, "fallback"


def generate_chat_reply(business: dict, campaigns: list, products: list, user_message: str) -> tuple:
    b_name = business.get("business_name", "your business")
    b_cat = business.get("category", "small business")
    b_loc = business.get("location", "your area")
    prod_list = ", ".join(p["name"] for p in products[:5]) or "your products"
    camp_list = ", ".join(f"{c['name']} ({c['status']})" for c in campaigns[:4]) or "no active campaigns yet"

    prompt = f"""
You are MarketMate AI, an upbeat, practical senior marketing assistant for small businesses.
Business context:
- Name: {b_name} ({b_cat} in {b_loc})
- Target Audience: {business.get('target_audience', 'local customers')}
- Products: {prod_list}
- Campaigns: {camp_list}

User question: {user_message}

Provide a concise, actionable, tailored response (3-6 bullet points or short paragraphs) with concrete numbers, ideas, or next steps inside MarketMate AI.
"""
    ai_res, mode = _call_gemini(prompt, expect_json=False)
    if ai_res:
        return ai_res, mode

    q = user_message.lower()
    if any(k in q for k in ["festival", "diwali", "holi", "eid", "christmas", "ugadi", "pongal", "navratri"]):
        reply = (
            f"For {b_name}'s upcoming festival push in {b_loc}, here's a quick 3-step playbook:\n"
            f"1. Launch a Festive Bundle around {prod_list.split(',')[0]} at least 10 days early using the Offers & Discounts module.\n"
            f"2. Generate bilingual captions (English + Hinglish/Hindi/Kannada) in AI Content Studio with the Festival Marketing type.\n"
            f"3. Send a WhatsApp Broadcast with a limited-batch pre-order CTA to repeat customers first."
        )
    elif any(k in q for k in ["budget", "spend", "cost", "money", "cheap", "affordable"]):
        reply = (
            f"With a lean budget for {b_name}, prioritize high-ROI hyper-local channels:\n"
            f"• 50% on local Instagram/Facebook radius ads (3-5 km around {b_loc})\n"
            f"• 30% on WhatsApp Business broadcasts & QR table/counter offers for repeat buyers\n"
            f"• 20% on micro-creator collaborations or sampling.\n"
            f"Use the Campaign Planner to automatically split any budget you enter!"
        )
    elif any(k in q for k in ["instagram", "reel", "caption", "social", "content", "whatsapp"]):
        reply = (
            f"To boost {b_name}'s social traction around {prod_list}:\n"
            f"• Post 3x weekly: 1 behind-the-scenes Reel, 1 customer story/testimonial, and 1 clear offer post.\n"
            f"• Always include a single clear CTA (e.g., 'DM ORDER' or WhatsApp link).\n"
            f"• Head to AI Content Studio to generate platform-ready captions and hashtags in seconds."
        )
    else:
        reply = (
            f"Great question for {b_name} ({b_cat} in {b_loc})! Based on your current setup ({camp_list}):\n"
            f"• Spotlight your top offering ({prod_list.split(',')[0]}) with a time-bound Welcome or Bundle Offer to drive trial.\n"
            f"• Focus on your highest-converting local segments (Working Professionals & Repeat Customers) via Instagram + WhatsApp.\n"
            f"• Check Analytics & AI Recommendations weekly to shift budget toward whichever platform gives the lowest cost per conversion."
        )

    return reply, "fallback"


def generate_competitor_comparison(business: dict, competitors: list) -> dict:
    b_name = business.get("business_name", "Your Business")
    b_cat = business.get("category", "Local Business")
    b_loc = business.get("location", "your city")

    if not competitors:
        return {
            "summary": "Add at least one competitor manually above to generate an AI positioning comparison.",
            "strengths": [],
            "gaps": [],
            "action_plan": [],
            "ai_mode": "fallback",
        }

    comp_text = "\n".join(
        f"- {c['name']} (Tier: {c['price_tier']}, Platforms: {c['active_platforms']}, Offers: {c['key_offers']}, Positioning: {c['positioning']})"
        for c in competitors
    )
    prompt = f"""
Compare {b_name} ({b_cat} in {b_loc}, description: {business.get('description', '')}) strictly against ONLY the user-entered competitors below. Do NOT invent outside facts or unverified competitor metrics.
Competitors:
{comp_text}

Return ONLY valid JSON:
"summary" (string),
"strengths" (array of 3 strings for {b_name}),
"gaps" (array of 2-3 areas to watch),
"action_plan" (array of 3 differentiation actions)
"""
    ai_res, mode = _call_gemini(prompt, expect_json=True)
    if ai_res and isinstance(ai_res, dict) and ai_res.get("summary"):
        ai_res["ai_mode"] = mode
        return ai_res

    names = ", ".join(c["name"] for c in competitors)
    return {
        "summary": f"Based strictly on the {len(competitors)} competitor profile(s) you entered ({names}), {b_name} can win by combining neighborhood warmth with agile AI-powered offers and multi-language local storytelling.",
        "strengths": [
            f"Closer local connection in {b_loc} compared to larger or less digital rivals.",
            "Ability to launch rapid margin-protected bundles and personalized WhatsApp drops.",
            "Consistent multi-platform brand presence across Instagram, WhatsApp, Facebook, and LinkedIn.",
        ],
        "gaps": [
            "Competitors with established loyalty programs or aggressive off-peak discounting may capture price-sensitive buyers.",
            "Ensure your Google Maps / WhatsApp catalog visibility matches active competitors.",
        ],
        "action_plan": [
            f"Differentiate {b_name}'s flagship products with value-add bundles rather than pure price cuts.",
            "Launch a WhatsApp VIP repeat-buyer reward to beat generic loyalty apps.",
            "Publish weekly localized content highlighting authentic quality and community roots.",
        ],
        "ai_mode": "fallback",
    }
