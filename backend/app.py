
import os
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from routes.api import api


# Root folder frontend
ROOT = Path(__file__).resolve().parent.parent / "frontend"


def create_app():
    app = Flask(__name__, static_folder=None)

    # Konfigurasi CORS
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "https://kantinpintar.netlify.app"
                ]
            }
        }
    )

    # Registrasi API Blueprint
    app.register_blueprint(api)
    @api.get("/health")
    def health():
        return jsonify(
            success=True,
            message="Kantin Pintar API is running"
    )
    # Halaman utama
    @app.get("/")
    def index():
        return send_from_directory(ROOT, "index.html")

    # File CSS dan JavaScript
    @app.get("/style.css")
    @app.get("/app.js")
    def frontend_files():
        return send_from_directory(
            ROOT,
            request.path.lstrip("/")
        )

    # Folder assets
    @app.get("/assets/<path:name>")
    def assets(name):
        return send_from_directory(ROOT / "assets", name)

    # Error handler
    @app.errorhandler(Exception)
    def handle_error(e):
        status = e.code if isinstance(e, HTTPException) else 500

        if not request.path.startswith("/api/"):
            return (
                e if isinstance(e, HTTPException)
                else ("Internal Server Error", 500)
            )

        message = (
            e.description
            if isinstance(e, HTTPException)
            else "Terjadi kesalahan pada server."
        )

        return jsonify(
            success=False,
            error={
                "code": getattr(e, "name", "SERVER_ERROR"),
                "message": message
            }
        ), status

    return app


# Objek Flask untuk WSGI
app = create_app()


# Menjalankan server lokal
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))

    print(f"Kantin Pintar berjalan di http://127.0.0.1:{port}")

    app.run(
        host="127.0.0.1",
        port=port,
        debug=os.environ.get("FLASK_DEBUG") == "1"
    )
