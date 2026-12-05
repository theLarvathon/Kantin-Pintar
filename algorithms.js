"use strict";
/* Data menu & algoritma (tanpa akses DOM) */
const MENU = [
  { id: 1, name: "Bakso", category: "Makanan", price: 12000, time: 6, benefit: 75, icon: "assets/product/Bakso.jpg" },
  { id: 2, name: "Mie Ayam", category: "Makanan", price: 11000, time: 6, benefit: 70, icon: "assets/product/mieayam.jpg" },
  { id: 3, name: "Ayam Geprek", category: "Makanan", price: 13000, time: 5, benefit: 80, icon: "assets/product/ayamgeprek.jpg" },
  { id: 4, name: "Ayam Bumbu", category: "Makanan", price: 12000, time: 5, benefit: 78, icon: "assets/product/ayambumbu.jpg" },
  { id: 5, name: "Nasi Uduk", category: "Makanan", price: 8000, time: 5, benefit: 65, icon: "assets/product/nasiuduk.jpg" },
  { id: 6, name: "Air Mineral", category: "Minuman", price: 3000, time: 2, benefit: 25, icon: "assets/product/airmineral.jpg" },
  { id: 7, name: "Teh Pucuk", category: "Minuman", price: 5000, time: 2, benefit: 30, icon: "assets/product/tehpucuk.jpg" },
  { id: 8, name: "Susu", category: "Minuman", price: 6000, time: 2, benefit: 45, icon: "assets/product/susu.jpg" },
  { id: 9, name: "Risoles", category: "Camilan", price: 3000, time: 3, benefit: 35, icon: "assets/product/risoles.jpg" },
  { id: 10, name: "Tahu Isi", category: "Camilan", price: 2000, time: 3, benefit: 30, icon: "assets/product/tahuisi.jpg" },
];
const QUEUE_TIME = 2;      // menit antre
const DELIVERY_TIME = 3;   // menit pengantaran
const TIME_WEIGHT = 500;   // bobot waktu pada rumus rasio Greedy
const PRICE_STEP = 500;    // skala anggaran pada DP

/* ===== ALGORITMA ===== */
function makeResult(name, items) {
  let price = 0, time = 0, benefit = 0;
  for (const m of items) { price += m.price; time += m.time; benefit += m.benefit; }
  return { name, items, price, time, benefit };
}

// Greedy: urutkan menurut rasio manfaat / (harga + waktu x 500)
function greedyRecommendation(budget, time) {
  const ranked = MENU.map((m) => ({ m, ratio: m.benefit / (m.price + m.time * TIME_WEIGHT) }))
    .sort((a, b) => b.ratio - a.ratio);
  let leftBudget = budget, leftTime = time;
  const chosen = [];
  for (const { m } of ranked) {
    if (m.price <= leftBudget && m.time <= leftTime) {
      chosen.push(m);
      leftBudget -= m.price;
      leftTime -= m.time;
    }
  }
  return makeResult("Greedy", chosen);
}

// DP 0/1 knapsack dua batasan: dp[i][b][t] disimpan dalam satu Uint16Array 1D
function dynamicProgramming(budget, time) {
  const n = MENU.length;
  const totalUnits = MENU.reduce((s, m) => s + m.price / PRICE_STEP, 0);
  const totalTime = MENU.reduce((s, m) => s + m.time, 0);
  const B = Math.min(Math.floor(budget / PRICE_STEP), totalUnits); // skala anggaran
  const T = Math.min(time, totalTime);                              // batas waktu efektif
  const W = T + 1, S = (B + 1) * W;
  const dp = new Uint16Array((n + 1) * S);
  for (let i = 1; i <= n; i++) {
    const m = MENU[i - 1], p = m.price / PRICE_STEP;
    for (let b = 0; b <= B; b++) {
      for (let t = 0; t <= T; t++) {
        let best = dp[(i - 1) * S + b * W + t];                    // lewati menu i
        if (p <= b && m.time <= t) {                                // pilih menu i
          const take = dp[(i - 1) * S + (b - p) * W + (t - m.time)] + m.benefit;
          if (take > best) best = take;
        }
        dp[i * S + b * W + t] = best;
      }
    }
  }
  // Backtracking
  const chosen = [];
  let b = B, t = T;
  for (let i = n; i >= 1; i--) {
    if (dp[i * S + b * W + t] !== dp[(i - 1) * S + b * W + t]) {
      const m = MENU[i - 1];
      chosen.push(m);
      b -= m.price / PRICE_STEP;
      t -= m.time;
    }
  }
  return makeResult("Dynamic Programming", chosen.reverse());
}

// Recursive backtracking: pada tiap menu, pilih atau lewati
function recursiveBacktracking(budget, time) {
  let best = { benefit: -1, items: [] };
  function explore(i, leftBudget, leftTime, value, picked) {
    if (i === MENU.length) {                                        // base case
      if (value > best.benefit) best = { benefit: value, items: picked.slice() };
      return;
    }
    const m = MENU[i];
    if (m.price <= leftBudget && m.time <= leftTime) {              // opsi pilih
      picked.push(m);
      explore(i + 1, leftBudget - m.price, leftTime - m.time, value + m.benefit, picked);
      picked.pop();
    }
    explore(i + 1, leftBudget, leftTime, value, picked);            // opsi lewati
  }
  explore(0, budget, time, 0, []);
  return makeResult("Recursive", best.items);
}

