# Kantin Pintar (Flask + REST API)

Frontend: HTML + Tailwind + JavaScript Vanilla (hanya UI & komunikasi API). Backend: Python Flask; seluruh algoritma dijalankan di Python.

## Menjalankan
```
cd backend
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Buka http://127.0.0.1:5000 (Flask melayani frontend dan API sekaligus; jangan buka `index.html` langsung).
Tes: `cd backend && python -m unittest -v`

## Endpoint
- `GET /api/health` : status backend.
- `GET /api/menus` : menu per kategori + waktu antre/antar.
- `POST /api/recommend` : body `{"budget": 20000, "max_time": 10}` -> hasil `greedy`, `recursive`, `dynamic_programming`, `planning_result`. Input salah -> 400 `{"success": false, "error": {...}}`.
