import os
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database import init_db, close_db
from routes import register_blueprints
from ai_engine import is_gemini_configured


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

    CORS(
        app,
        resources={r"/api/*": {"origins": "*" if Config.CORS_ORIGINS == ["*"] else Config.CORS_ORIGINS}},
        supports_credentials=True,
    )

    init_db()
    app.teardown_appcontext(close_db)

    register_blueprints(app)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify(
            {
                "status": "ok",
                "app": "MarketMate AI API",
                "ai_engine": "gemini" if is_gemini_configured() else "fallback",
                "gemini_configured": is_gemini_configured(),
            }
        )

    @app.errorhandler(404)
    def not_found(err):
        return jsonify({"error": "Requested API endpoint was not found."}), 404

    @app.errorhandler(413)
    def payload_too_large(err):
        return jsonify({"error": "Uploaded file exceeds 5 MB limit."}), 413

    @app.errorhandler(500)
    def server_error(err):
        return jsonify({"error": "An internal server error occurred."}), 500

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_ENV") != "production")
