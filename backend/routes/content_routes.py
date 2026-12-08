import json
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db
from ai_engine import generate_marketing_content

content_bp = Blueprint("content", __name__, url_prefix="/api/content")


def _serialize_content(row):
    d = dict(row)
    try:
        d["hashtags"] = json.loads(d.get("hashtags") or "[]")
    except json.JSONDecodeError:
        d["hashtags"] = []
    return d


@content_bp.route("", methods=["GET"])
@require_business
def list_content():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM generated_content WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"history": [_serialize_content(r) for r in rows]})


@content_bp.route("/generate", methods=["POST"])
@require_business
def generate_content():
    data = request.get_json(silent=True) or {}
    product_name = (data.get("product_name") or "").strip()
    if not product_name:
        return jsonify({"error": "Product or service name is required."}), 400

    params = {
        "product_name": product_name,
        "product_description": (data.get("product_description") or "").strip(),
        "target_audience": (data.get("target_audience") or "").strip(),
        "platform": (data.get("platform") or "Instagram").strip(),
        "language": (data.get("language") or "English").strip(),
        "content_type": (data.get("content_type") or "Social Media Caption").strip(),
        "tone": (data.get("tone") or "Friendly").strip(),
        "festival_tag": (data.get("festival_tag") or "").strip(),
        "variation": int(data.get("variation") or 0),
    }

    result = generate_marketing_content(g.business, params)
    auto_save = bool(data.get("save", True))
    saved_item = None

    if auto_save:
        db = get_db()
        now_str = datetime.utcnow().isoformat(timespec="seconds")
        cur = db.execute(
            """
            INSERT INTO generated_content (
                business_id, product_name, product_description, target_audience,
                platform, language, content_type, tone, festival_tag,
                caption, promotional_description, hashtags, cta_text, ad_copy,
                ai_mode, is_saved, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (
                g.business["id"],
                params["product_name"],
                params["product_description"],
                params["target_audience"] or g.business.get("target_audience", ""),
                params["platform"],
                params["language"],
                params["content_type"],
                params["tone"],
                params["festival_tag"],
                result["caption"],
                result["promotional_description"],
                json.dumps(result["hashtags"]),
                result["cta_text"],
                result["ad_copy"],
                result["ai_mode"],
                now_str,
            ),
        )
        db.commit()
        row = db.execute("SELECT * FROM generated_content WHERE id = ?", (cur.lastrowid,)).fetchone()
        saved_item = _serialize_content(row)

    return jsonify(
        {
            "generated": {**params, **result},
            "saved_item": saved_item,
        }
    )


@content_bp.route("/save", methods=["POST"])
@require_business
def save_content_explicit():
    data = request.get_json(silent=True) or {}
    caption = (data.get("caption") or "").strip()
    product_name = (data.get("product_name") or "").strip()
    if not caption or not product_name:
        return jsonify({"error": "Product name and caption are required."}), 400

    hashtags = data.get("hashtags") or []
    if isinstance(hashtags, str):
        hashtags = [h.strip() for h in hashtags.split() if h.strip()]

    db = get_db()
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    cur = db.execute(
        """
        INSERT INTO generated_content (
            business_id, product_name, product_description, target_audience,
            platform, language, content_type, tone, festival_tag,
            caption, promotional_description, hashtags, cta_text, ad_copy,
            ai_mode, is_saved, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        """,
        (
            g.business["id"],
            product_name,
            data.get("product_description", ""),
            data.get("target_audience", ""),
            data.get("platform", "Instagram"),
            data.get("language", "English"),
            data.get("content_type", "Social Media Caption"),
            data.get("tone", "Friendly"),
            data.get("festival_tag", ""),
            caption,
            data.get("promotional_description", ""),
            json.dumps(hashtags),
            data.get("cta_text", ""),
            data.get("ad_copy", ""),
            data.get("ai_mode", "fallback"),
            now_str,
        ),
    )
    db.commit()
    row = db.execute("SELECT * FROM generated_content WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify({"message": "Content saved to history.", "item": _serialize_content(row)}), 201


@content_bp.route("/<int:content_id>", methods=["DELETE"])
@require_business
def delete_content(content_id):
    db = get_db()
    cur = db.execute(
        "DELETE FROM generated_content WHERE id = ? AND business_id = ?",
        (content_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Content entry not found."}), 404
    return jsonify({"message": "Content deleted from history."})
