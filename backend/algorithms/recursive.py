def recursive_recommendation(menus, budget, max_time):
    """Backtracking rekursif: tiap menu dipilih atau dilewati, simpan kombinasi bernilai tertinggi."""
    best = {"benefit": -1, "items": []}

    def explore(index, left_budget, left_time, value, picked):
        if index == len(menus):                       # base case: semua menu sudah diperiksa
            if value > best["benefit"]:
                best["benefit"], best["items"] = value, list(picked)
            return
        menu = menus[index]
        if menu["price"] <= left_budget and menu["time"] <= left_time:   # opsi pilih
            picked.append(menu)
            explore(index + 1, left_budget - menu["price"], left_time - menu["time"], value + menu["benefit"], picked)
            picked.pop()
        explore(index + 1, left_budget, left_time, value, picked)        # opsi lewati

    explore(0, budget, max_time, 0, [])
    return best["items"]
