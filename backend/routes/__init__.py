from routes.auth_routes import auth_bp
from routes.business_routes import business_bp
from routes.product_routes import product_bp
from routes.content_routes import content_bp
from routes.campaign_routes import campaign_bp
from routes.insights_routes import insights_bp
from routes.offer_routes import offer_bp
from routes.analytics_routes import analytics_bp
from routes.recommendation_routes import recommendation_bp
from routes.extras_routes import extras_bp


def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(business_bp)
    app.register_blueprint(product_bp)
    app.register_blueprint(content_bp)
    app.register_blueprint(campaign_bp)
    app.register_blueprint(insights_bp)
    app.register_blueprint(offer_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(recommendation_bp)
    app.register_blueprint(extras_bp)
