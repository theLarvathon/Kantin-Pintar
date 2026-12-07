from flask import Blueprint, jsonify, request
from data.menus import menus_by_category, QUEUE_TIME, DELIVERY_TIME
from services.planner import validate_input, recommend

api = Blueprint("api", __name__, url_prefix="/api")

def error_response(code, message, status):
    return jsonify(success=False, error={"code": code, "message": message}), status

@api.get("/health")
def health():
    return jsonify(success=True, status="ok", service="kantin-pintar-api")

@api.get("/menus")
def menus():
    return jsonify(success=True, data={"categories": menus_by_category(), "queue_time": QUEUE_TIME, "delivery_time": DELIVERY_TIME})

@api.post("/recommend")
def recommend_route():
    budget, max_time, error = validate_input(request.get_json(silent=True))
    if error:
        return error_response("VALIDATION_ERROR", error, 400)
    return jsonify(success=True, data=recommend(budget, max_time))
