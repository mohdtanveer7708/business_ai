from datetime import datetime
from flask import Blueprint, request, jsonify, g
from auth import require_business
from database import get_db

product_bp = Blueprint("products", __name__, url_prefix="/api/products")


@product_bp.route("", methods=["GET"])
@require_business
def list_products():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM products WHERE business_id = ? ORDER BY id DESC",
        (g.business["id"],),
    ).fetchall()
    return jsonify({"products": [dict(r) for r in rows]})


@product_bp.route("", methods=["POST"])
@require_business
def create_product():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    category = (data.get("category") or "General").strip()
    description = (data.get("description") or "").strip()

    try:
        price = float(data.get("price"))
        profit_margin = float(data.get("profit_margin", 35))
    except (TypeError, ValueError):
        return jsonify({"error": "Price and profit margin must be valid numbers."}), 400

    if not name:
        return jsonify({"error": "Product or service name is required."}), 400
    if price < 0:
        return jsonify({"error": "Price cannot be negative."}), 400
    if profit_margin < 1 or profit_margin > 95:
        return jsonify({"error": "Profit margin must be between 1% and 95%."}), 400

    db = get_db()
    now_str = datetime.utcnow().isoformat(timespec="seconds")
    cur = db.execute(
        """
        INSERT INTO products (business_id, name, category, price, profit_margin, description, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        """,
        (g.business["id"], name, category, price, profit_margin, description, now_str),
    )
    db.commit()
    row = db.execute("SELECT * FROM products WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify({"message": "Product added.", "product": dict(row)}), 201


@product_bp.route("/<int:product_id>", methods=["PUT"])
@require_business
def update_product(product_id):
    data = request.get_json(silent=True) or {}
    db = get_db()
    existing = db.execute(
        "SELECT * FROM products WHERE id = ? AND business_id = ?",
        (product_id, g.business["id"]),
    ).fetchone()
    if not existing:
        return jsonify({"error": "Product not found."}), 404

    name = (data.get("name") or existing["name"]).strip()
    category = (data.get("category") or existing["category"]).strip()
    description = (data.get("description") if data.get("description") is not None else existing["description"]).strip()
    try:
        price = float(data.get("price", existing["price"]))
        profit_margin = float(data.get("profit_margin", existing["profit_margin"]))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid price or profit margin."}), 400

    is_active = int(bool(data.get("is_active", existing["is_active"])))

    db.execute(
        """
        UPDATE products
        SET name = ?, category = ?, price = ?, profit_margin = ?, description = ?, is_active = ?
        WHERE id = ? AND business_id = ?
        """,
        (name, category, price, profit_margin, description, is_active, product_id, g.business["id"]),
    )
    db.commit()
    updated = db.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    return jsonify({"message": "Product updated.", "product": dict(updated)})


@product_bp.route("/<int:product_id>", methods=["DELETE"])
@require_business
def delete_product(product_id):
    db = get_db()
    cur = db.execute(
        "DELETE FROM products WHERE id = ? AND business_id = ?",
        (product_id, g.business["id"]),
    )
    db.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Product not found."}), 404
    return jsonify({"message": "Product deleted."})
