import os
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException
from routes.api import api

ROOT = Path(__file__).resolve().parent.parent   # folder frontend (index.html, app.js, ...)

def create_app():
    app = Flask(__name__, static_folder=None)
    app.register_blueprint(api)

    @app.get("/")
    def index():
        return send_from_directory(ROOT, "index.html")

    @app.get("/style.css")
    @app.get("/app.js")
    def frontend_files():                          # hanya file frontend, bukan source backend
        return send_from_directory(ROOT, request.path.lstrip("/"))

    @app.get("/assets/<path:name>")
    def assets(name):
        return send_from_directory(ROOT / "assets", name)

    @app.errorhandler(Exception)
    def handle_error(e):
        status = e.code if isinstance(e, HTTPException) else 500
        if not request.path.startswith("/api/"):
            return (e if isinstance(e, HTTPException) else ("Internal Server Error", 500))
        message = e.description if isinstance(e, HTTPException) else "Terjadi kesalahan pada server."
        return jsonify(success=False, error={"code": getattr(e, "name", "SERVER_ERROR"), "message": message}), status

    return app

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))      # ganti lewat env PORT jika bentrok
    print(f"Kantin Pintar berjalan di http://127.0.0.1:{port}")
    create_app().run(host="127.0.0.1", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")