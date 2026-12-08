from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db
from ai_engine import generate_smart_offer

offer_bp = Blueprint("offers", __name__, url_prefix="/api/offers")


@offer_bp.route("", methods=["GET"])
@require_business
def list_offers():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM offers WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"offers": [dict(r) for r in rows]})


@offer_bp.route("/generate", methods=["POST"])
@require_business
def generate_offer():
    data = request.get_json(silent=True) or {}
    product_name = (data.get("product_name") or "").strip()
    offer_type = (data.get("offer_type") or "Percentage Discount").strip()
    occasion = (data.get("occasion") or "").strip()

    if not product_name:
        return jsonify({"error": "Product name is required."}), 400

    try:
        original_price = float(data.get("original_price"))
        profit_margin_pct = float(data.get("profit_margin_pct"))
    except (TypeError, ValueError):
        return jsonify({"error": "Original price and profit margin must be valid numbers."}), 400

    if original_price <= 0:
        return jsonify({"error": "Original price must be greater than 0."}), 400
    if profit_margin_pct < 5 or profit_margin_pct > 95:
        return jsonify({"error": "Profit margin must be between 5% and 95%."}), 400

    offer = generate_smart_offer(
        g.business,
        {
            "product_name": product_name,
            "original_price": original_price,
            "profit_margin_pct": profit_margin_pct,
            "offer_type": offer_type,
            "occasion": occasion,
        },
    )

    if data.get("save", True):
        db = get_db()
        now_str = datetime.utcnow().isoformat(timespec="seconds")
        cur = db.execute(
            """
            INSERT INTO offers (
                business_id, title, offer_type, product_name, original_price,
                profit_margin_pct, discount_pct, final_price, estimated_profit,
                duration_text, promo_code, description, status, ai_mode, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?)
            """,
            (
                g.business["id"],
                offer["title"],
                offer["offer_type"],
                offer["product_name"],
                offer["original_price"],
                offer["profit_margin_pct"],
                offer["discount_pct"],
                offer["final_price"],
                offer["estimated_profit"],
                offer["duration_text"],
                offer["promo_code"],
                offer["description"],
                offer["ai_mode"],
                now_str,
            ),
        )
        db.commit()
        row = db.execute("SELECT * FROM offers WHERE id = ?", (cur.lastrowid,)).fetchone()
        return jsonify({"message": "Smart offer generated & saved.", "offer": dict(row)}), 201

    return jsonify({"offer": offer})


@offer_bp.route("/<int:offer_id>", methods=["PUT"])
@require_business
def toggle_offer_status(offer_id):
    data = request.get_json(silent=True) or {}
    db = get_db()
    existing = db.execute(
        "SELECT * FROM offers WHERE id = ? AND business_id = ?",
        (offer_id, g.business["id"]),
    ).fetchone()
    if not existing:
        return jsonify({"error": "Offer not found."}), 404

    status = (data.get("status") or ("Paused" if existing["status"] == "Active" else "Active")).strip()
    db.execute(
        "UPDATE offers SET status = ? WHERE id = ? AND business_id = ?",
        (status, offer_id, g.business["id"]),
    )
    db.commit()
    updated = db.execute("SELECT * FROM offers WHERE id = ?", (offer_id,)).fetchone()
    return jsonify({"message": "Offer updated.", "offer": dict(updated)})


@offer_bp.route("/<int:offer_id>", methods=["DELETE"])
@require_business
def delete_offer(offer_id):
    db = get_db()
    cur = db.execute(
        "DELETE FROM offers WHERE id = ? AND business_id = ?",
        (offer_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Offer not found."}), 404
    return jsonify({"message": "Offer deleted."})
