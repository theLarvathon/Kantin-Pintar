from data.menus import TIME_WEIGHT

def priority_ratio(menu):
    """Rasio = nilai manfaat / (harga + waktu x 500)."""
    return menu["benefit"] / (menu["price"] + menu["time"] * TIME_WEIGHT)

def greedy_recommendation(menus, budget, max_time):
    """Urutkan menurut rasio tertinggi, ambil menu selama masih muat di sisa anggaran & waktu."""
    ranked = sorted(menus, key=priority_ratio, reverse=True)
    left_budget, left_time, chosen = budget, max_time, []
    for menu in ranked:
        if menu["price"] <= left_budget and menu["time"] <= left_time:
            chosen.append(menu)
            left_budget -= menu["price"]
            left_time -= menu["time"]
    return chosen
