"""Data menu & konstanta bisnis. Ubah data di sini; harga harus kelipatan PRICE_STEP."""
QUEUE_TIME = 2       # menit antre (tetap)
DELIVERY_TIME = 3    # menit pengantaran (tetap)
TIME_WEIGHT = 500    # bobot waktu pada rasio Greedy
PRICE_STEP = 500     # skala anggaran pada DP

MENUS = [
    {"id": 1, "name": "Bakso", "category": "Makanan", "price": 12000, "time": 6, "benefit": 75, "icon": "assets/product/Bakso.jpg"},
    {"id": 2, "name": "Mie Ayam", "category": "Makanan", "price": 11000, "time": 6, "benefit": 70, "icon": "assets/product/mieayam.jpg"},
    {"id": 3, "name": "Ayam Geprek", "category": "Makanan", "price": 13000, "time": 5, "benefit": 80, "icon": "assets/product/ayamgeprek.jpg"},
    {"id": 4, "name": "Ayam Bumbu", "category": "Makanan", "price": 12000, "time": 5, "benefit": 78, "icon": "assets/product/ayambumbu.jpg"},
    {"id": 5, "name": "Nasi Uduk", "category": "Makanan", "price": 8000, "time": 5, "benefit": 65, "icon": "assets/product/nasiuduk.jpg"},
    {"id": 6, "name": "Air Mineral", "category": "Minuman", "price": 3000, "time": 2, "benefit": 25, "icon": "assets/product/airmineral.jpg"},
    {"id": 7, "name": "Teh Pucuk", "category": "Minuman", "price": 5000, "time": 2, "benefit": 30, "icon": "assets/product/tehpucuk.jpg"},
    {"id": 8, "name": "Susu", "category": "Minuman", "price": 6000, "time": 2, "benefit": 45, "icon": "assets/product/susu.jpg"},
    {"id": 9, "name": "Risoles", "category": "Camilan", "price": 3000, "time": 3, "benefit": 35, "icon": "assets/product/risoles.jpg"},
    {"id": 10, "name": "Tahu Isi", "category": "Camilan", "price": 2000, "time": 3, "benefit": 30, "icon": "assets/product/tahuisi.jpg"},
]

def menus_by_category():
    grouped = {}
    for menu in MENUS:
        grouped.setdefault(menu["category"], []).append(menu)
    return grouped
