from data.menus import PRICE_STEP

def dynamic_programming(menus, budget, max_time):
    """0/1 knapsack dua batasan: dp[i][b][t] = manfaat maksimum dari i menu pertama
    dengan anggaran b (satuan PRICE_STEP) dan waktu t. Hasil dilacak balik (backtracking)."""
    n = len(menus)
    cap_b = min(int(budget // PRICE_STEP), sum(m["price"] // PRICE_STEP for m in menus))
    cap_t = min(int(max_time), sum(m["time"] for m in menus))
    dp = [[[0] * (cap_t + 1) for _ in range(cap_b + 1)] for _ in range(n + 1)]
    for i in range(1, n + 1):
        menu = menus[i - 1]
        cost = menu["price"] // PRICE_STEP
        for b in range(cap_b + 1):
            for t in range(cap_t + 1):
                best = dp[i - 1][b][t]                                   # lewati menu i
                if cost <= b and menu["time"] <= t:                      # pilih menu i
                    best = max(best, dp[i - 1][b - cost][t - menu["time"]] + menu["benefit"])
                dp[i][b][t] = best
    chosen, b, t = [], cap_b, cap_t
    for i in range(n, 0, -1):
        if dp[i][b][t] != dp[i - 1][b][t]:
            menu = menus[i - 1]
            chosen.append(menu)
            b -= menu["price"] // PRICE_STEP
            t -= menu["time"]
    chosen.reverse()
    return chosen
