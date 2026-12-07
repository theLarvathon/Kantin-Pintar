import math
from algorithms.greedy import greedy_recommendation
from algorithms.recursive import recursive_recommendation
from algorithms.dynamic_programming import dynamic_programming
from data.menus import MENUS, QUEUE_TIME, DELIVERY_TIME

OVERHEAD = QUEUE_TIME + DELIVERY_TIME
MAX_BUDGET = 1_000_000_000
ALGORITHMS = [  # urutan: seri -> algoritma terakhir (DP) dipilih
    ("greedy", "Greedy", greedy_recommendation),
    ("recursive", "Recursive Backtracking", recursive_recommendation),
    ("dynamic_programming", "Dynamic Programming", dynamic_programming),
]

def to_number(value):
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str) and value.strip():
        try:
            return float(value)
        except ValueError:
            return None
    return None

def validate_input(payload):
    """Mengembalikan (budget, max_time, pesan_error)."""
    if not isinstance(payload, dict):
        return None, None, "Body request harus berupa objek JSON (Content-Type: application/json)."
    raw_budget, raw_time = payload.get("budget"), payload.get("max_time")
    if raw_budget in (None, "") or raw_time in (None, ""):
        return None, None, "budget dan max_time wajib diisi."
    budget, max_time = to_number(raw_budget), to_number(raw_time)
    if budget is None or max_time is None or not (math.isfinite(budget) and math.isfinite(max_time)):
        return None, None, "budget dan max_time harus berupa angka."
    if budget <= 0:
        return None, None, "budget harus lebih dari nol."
    if max_time <= 0:
        return None, None, "max_time harus lebih dari nol."
    if not max_time.is_integer():
        return None, None, "max_time harus bilangan bulat (menit)."
    if budget > MAX_BUDGET:
        return None, None, "budget terlalu besar."
    return (int(budget) if budget.is_integer() else budget), int(max_time), None

def build_plan(items, budget, max_time):
    """Total belanja, sisa uang, dan rincian waktu. Waktu menu dihitung satu kali per menu."""
    total_cost, prep_time = 0, 0
    for menu in items:
        total_cost += menu["price"]
        prep_time += menu["time"]
    queue, delivery = (QUEUE_TIME, DELIVERY_TIME) if items else (0, 0)
    total_time = prep_time + queue + delivery
    return {"total_cost": total_cost, "remaining_budget": budget - total_cost, "prep_time": prep_time,
            "queue_time": queue, "delivery_time": delivery, "total_time": total_time,
            "within_budget": total_cost <= budget, "within_time_limit": total_time <= max_time}

def recommend(budget, max_time):
    prep_limit = max(0, max_time - OVERHEAD)   # antre & antar memakai jatah waktu
    data, best_key, best_benefit = {}, None, -1
    for key, name, algorithm in ALGORITHMS:
        items = algorithm(MENUS, budget, prep_limit)
        benefit = sum(m["benefit"] for m in items)
        plan = build_plan(items, budget, max_time)
        data[key] = {"name": name, "items": items, "count": len(items), "found": bool(items),
                     "total_cost": plan["total_cost"], "prep_time": plan["prep_time"],
                     "total_benefit": benefit, "planning": plan}
        if benefit >= best_benefit:
            best_key, best_benefit = key, benefit
    data["planning_result"] = dict(data[best_key]["planning"], algorithm=best_key)
    data["input"] = {"budget": budget, "max_time": max_time, "prep_time_limit": prep_limit}
    if best_benefit <= 0:
        min_time = min(m["time"] for m in MENUS) + OVERHEAD
        min_price = min(m["price"] for m in MENUS)
        data["message"] = f"Tidak ada kombinasi menu yang muat. Waktu minimal {min_time} menit dan anggaran minimal Rp {min_price:,}.".replace(",", ".")
    else:
        data["message"] = None
    return data
