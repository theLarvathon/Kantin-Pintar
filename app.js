"use strict";
// URL Backend PythonAnywhere
const API_URL = "https://syafik.pythonanywhere.com";
/* Tampilan & interaksi. Logika algoritma ada di algorithms.js */

const BUDGET_OPTIONS = [10000, 15000, 20000, 30000];
const TIME_OPTIONS = [5, 10];
const ALGO_KEYS = ["greedy", "recursive", "dynamic_programming"];
let MENU = [], QUEUE_TIME = 2, DELIVERY_TIME = 3, OVERHEAD = 5;   // diisi dari GET /api/menus
const ALGO_INFO = [
  { cls: "algo-greedy", icon: "⚡", desc: "Mengurutkan menu dari rasio nilai guna terhadap biaya+waktu tertinggi, lalu mengambil yang masih muat. Cepat, tetapi belum tentu optimal." },
  { cls: "algo-rec", icon: "🔁", desc: "Menjelajah semua kombinasi pilih/lewati secara rekursif dan menyimpan kombinasi terbaik." },
  { cls: "algo-dp", icon: "🎯", desc: "Knapsack 0/1 dua batasan (anggaran & waktu) dengan tabel DP, lalu menelusuri balik menu yang dipilih." },
];

let cart = [], activeCategory = "Semua", searchQuery = "", lastResults = null, selectedIdx = 0, lastInput = null;
const $ = (id) => document.getElementById(id);
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

/* ===== MENU ===== */
// Satu helper untuk semua tempat: path gambar -> <img>, selain itu (emoji) -> <span>
function menuImg(m, cls) {
  return /[./]/.test(m.icon)
    ? `<img src="${m.icon}" alt="" loading="lazy" class="${cls}" onerror="this.style.opacity=.3">`
    : `<span class="${cls} emoji" aria-hidden="true">${m.icon}</span>`;
}
function renderCategories() {
  const cats = ["Semua", ...new Set(MENU.map((m) => m.category))];
  $("categoryFilter").innerHTML = cats.map((c) => `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}
function menuCard(m) {
  return `<article class="card lift p-4 flex gap-3 items-center fade-in min-w-0">
    ${menuImg(m, "thumb thumb-lg")}
    <div class="flex-1 min-w-0"><h4 class="font-bold truncate heading">${m.name}</h4>
      <p class="text-xs muted">${rupiah(m.price)} · ⏱ ${m.time} menit</p>
      <button data-action="add" data-id="${m.id}" class="btn-primary !py-1.5 !px-3 mt-2 !text-xs">+ Tambah</button></div></article>`;
}
function renderMenu() {
  const kw = searchQuery.trim().toLowerCase();
  let html = "";
  for (const cat of [...new Set(MENU.map((m) => m.category))]) {
    if (activeCategory !== "Semua" && cat !== activeCategory) continue;
    const list = MENU.filter((m) => m.category === cat && m.name.toLowerCase().includes(kw));
    if (list.length) html += `<div><h3 class="font-heading text-xl font-bold accent mb-3">${cat}</h3><div class="grid sm:grid-cols-2 gap-3">${list.map(menuCard).join("")}</div></div>`;
  }
  $("menuGrid").innerHTML = html || `<p class="card p-8 text-center muted">Menu tidak ditemukan.</p>`;
}

/* ===== KERANJANG ===== */
function addToCart(id) {
  const f = cart.find((c) => c.id === id);
  if (f) f.qty += 1; else cart.push({ id, qty: 1 });
  renderCart();
  showToast("Ditambahkan ke keranjang");
}
function updateQuantity(id, delta) {
  const f = cart.find((c) => c.id === id);
  if (!f) return;
  f.qty += delta;
  if (f.qty <= 0) removeFromCart(id); else renderCart();
}
function removeFromCart(id) { cart = cart.filter((c) => c.id !== id); renderCart(); }
function recursiveSum(lines, field, i = 0) {              // rekursi: total harga/waktu keranjang
  if (i >= lines.length) return 0;
  const m = MENU.find((x) => x.id === lines[i].id);
  return m[field] * lines[i].qty + recursiveSum(lines, field, i + 1);
}
function calculateTotal() {
  let count = 0;
  for (const c of cart) count += c.qty;
  return { count, price: recursiveSum(cart, "price"), time: recursiveSum(cart, "time") };
}
function renderCart() {
  const t = calculateTotal();
  $("cartItems").innerHTML = cart.length ? cart.map((c) => {
    const m = MENU.find((x) => x.id === c.id);
    return `<div class="flex items-center gap-2 text-sm">${menuImg(m, "thumb thumb-md")}
      <div class="flex-1 min-w-0"><div class="truncate font-medium">${m.name}</div><div class="text-xs muted">${rupiah(m.price)}</div></div>
      <button class="qty-btn" data-action="dec" data-id="${m.id}" aria-label="Kurangi">−</button><span class="w-5 text-center">${c.qty}</span>
      <button class="qty-btn" data-action="inc" data-id="${m.id}" aria-label="Tambah">+</button>
      <button data-action="remove" data-id="${m.id}" class="text-red-500 px-1" aria-label="Hapus">✕</button></div>`;
  }).join("") : `<p class="text-sm muted text-center py-4">Keranjang masih kosong 🍽️</p>`;
  $("cartCount").textContent = $("navCount").textContent = t.count;
  $("cartPrice").textContent = rupiah(t.price);
  $("cartTime").textContent = t.time + " menit";
}

/* ===== PLANNER ===== */
function validateInput(rawBudget, rawTime) {
  if (rawBudget.trim() === "" && rawTime.trim() === "") return "Isi anggaran dan batas waktu untuk mengaktifkan tombol rekomendasi.";
  if (rawBudget.trim() === "") return "Anggaran belum diisi.";
  if (rawTime.trim() === "") return "Batas waktu belum diisi.";
  const b = Number(rawBudget), t = Number(rawTime);
  if (isNaN(b) || isNaN(t)) return "Anggaran dan waktu harus berupa angka.";
  if (b <= 0) return "Anggaran harus lebih dari nol.";
  if (t <= 0) return "Waktu harus lebih dari nol.";
  if (!Number.isInteger(t)) return "Waktu harus bilangan bulat (menit).";
  return "";
}
function updatePlannerState() {
  const rb = $("budgetInput").value, rt = $("timeInput").value, err = validateInput(rb, rt);
  $("runBtn").disabled = !!err;
  const hint = $("hint");
  hint.className = "hint" + (err ? (rb.trim() === "" || rt.trim() === "" ? " warn" : " bad") : "");
  hint.textContent = err || `Siap: ${rupiah(Number(rb))} dan ${rt} menit (sudah termasuk antre ${QUEUE_TIME} + antar ${DELIVERY_TIME} menit).`;
  $("budgetChips").innerHTML = BUDGET_OPTIONS.map((v) => `<button class="chip ${Number(rb) === v ? "active" : ""}" data-budget="${v}">${rupiah(v)}</button>`).join("");
  $("timeChips").innerHTML = TIME_OPTIONS.map((v) => `<button class="chip ${Number(rt) === v ? "active" : ""}" data-time="${v}">${v} menit</button>`).join("");
}
async function runPlanner() {
  if (validateInput($("budgetInput").value, $("timeInput").value)) return updatePlannerState();
  const budget = Number($("budgetInput").value), time = Number($("timeInput").value);
  $("runBtn").disabled = true;
  $("results").innerHTML = `<div class="spinner" aria-label="Memuat"></div>`;
  $("hasil").scrollIntoView();
  try {
    const res = await fetch(`${API_URL}/api/recommend`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        budget,
        max_time: time
    })
});
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || !json.success) throw new Error((json && json.error && json.error.message) || `Server mengembalikan status ${res.status}.`);
    const d = json.data;
    if (!d || !d.planning_result || !ALGO_KEYS.every((k) => d[k] && Array.isArray(d[k].items) && d[k].planning)) throw new Error("Format respons server tidak valid.");
    lastInput = { budget, time };
    lastResults = ALGO_KEYS.map((k) => ({ name: d[k].name, items: d[k].items, price: d[k].total_cost, time: d[k].prep_time, planning: d[k].planning }));
    selectedIdx = Math.max(0, ALGO_KEYS.indexOf(d.planning_result.algorithm));
    renderRecommendation();
    renderPlanning();
  } catch (err) {
    $("results").innerHTML = `<p id="apiError" class="card p-6 text-center hint bad"></p>`;
    $("apiError").textContent = "Gagal memuat rekomendasi: " + (err instanceof TypeError ? "tidak dapat terhubung ke server. Pastikan backend Flask sedang berjalan." : err.message);
    showToast("Terjadi kesalahan");
  } finally {
    updatePlannerState();
  }
}

/* ===== HASIL ===== */
function leaders(results, field) {                         // nama dengan nilai terkecil, atau seri
  const min = Math.min(...results.map((r) => r[field]));
  const names = results.filter((r) => r[field] === min).map((r) => r.name);
  return names.length === results.length ? `<span class="badge tie">Seri</span>` : `<span class="badge">${names.join(", ")}</span>`;
}
function conclusion(results) {
  const key = (r) => r.items.map((m) => m.id).sort().join(",");
  const [g, r, d] = results;
  if (key(g) === key(r) && key(r) === key(d)) return "Ketiga algoritma memilih kombinasi menu yang sama.";
  const opt = key(r) === key(d) ? "Backtracking dan Dynamic Programming memilih kombinasi yang sama (optimal)" : "Backtracking dan Dynamic Programming memilih kombinasi berbeda dengan total yang setara";
  return `${opt}, sedangkan Greedy ${key(g) === key(d) ? "memilih kombinasi yang sama" : "memilih kombinasi berbeda karena hanya melihat rasio terbaik pada tiap langkah"}.`;
}
function renderRecommendation() {
  const cards = lastResults.map((r, i) => `
    <article class="card ${ALGO_INFO[i].cls} p-5 fade-in ${i === selectedIdx ? "ring-2 ring-green-500" : ""}">
      <h3 class="font-bold heading">${ALGO_INFO[i].icon} ${r.name}</h3>
      <p class="text-xs muted mt-1">${ALGO_INFO[i].desc}</p>
      <ul class="mt-3 space-y-1 text-sm min-h-[5rem]">${r.items.length ? r.items.map((m) => `<li class="flex items-center gap-2">${menuImg(m, "thumb thumb-sm")}<span class="flex-1 min-w-0 truncate">${m.name}</span><span class="muted text-xs">${rupiah(m.price)}</span></li>`).join("") : `<li class="muted">Tidak ada menu yang muat.</li>`}</ul>
      <dl class="mt-3 pt-3 border-t line text-sm space-y-1">
        <div class="flex justify-between"><dt>Total harga</dt><dd class="font-semibold">${rupiah(r.price)}</dd></div>
        <div class="flex justify-between"><dt>Waktu persiapan</dt><dd class="font-semibold">${r.time} menit</dd></div></dl>
      <button data-action="apply" data-idx="${i}" class="btn-secondary w-full mt-4 !text-xs">${i === selectedIdx ? "✓ Dipakai di perencanaan" : "Pakai &amp; terapkan ke keranjang"}</button>
    </article>`).join("");
  $("results").innerHTML = `<div class="grid md:grid-cols-3 gap-4">${cards}</div>
    <div class="grid sm:grid-cols-2 gap-3 mt-4">
      <div class="card p-3 text-sm"><div class="text-xs muted">💰 Harga terendah</div>${leaders(lastResults, "price")}</div>
      <div class="card p-3 text-sm"><div class="text-xs muted">⏱️ Waktu tercepat</div>${leaders(lastResults, "time")}</div></div>
    <p class="card p-4 mt-4 text-sm"><b>Kesimpulan:</b> ${conclusion(lastResults)}</p>`;
}
function renderPlanning() {
  const r = lastResults[selectedIdx], p = r.planning, { budget, time } = lastInput;
  if (!r.items.length) {
    const minTime = Math.min(...MENU.map((m) => m.time)) + OVERHEAD;
    $("planning").innerHTML = `<p class="card p-6 text-center fade-in">Belum ada menu yang muat. Waktu minimal sekitar <b>${minTime} menit</b> (menu tercepat + antre + antar) dan anggaran minimal ${rupiah(Math.min(...MENU.map((m) => m.price)))}.</p>`;
    return;
  }
  const row = (l, v) => `<div class="flex justify-between"><dt>${l}</dt><dd class="font-semibold">${v}</dd></div>`;
  $("planning").innerHTML = `<div class="grid md:grid-cols-3 gap-4 fade-in">
    <div class="card p-5"><p class="text-sm muted">Total Belanja</p><p class="text-2xl font-extrabold accent">${rupiah(p.total_cost)}</p><p class="text-xs muted mt-1">dari anggaran ${rupiah(budget)}</p></div>
    <div class="card p-5"><p class="text-sm muted">Sisa Uang</p><p class="text-2xl font-extrabold accent">${rupiah(p.remaining_budget)}</p><p class="text-xs muted mt-1">${rupiah(budget)} − ${rupiah(p.total_cost)}</p></div>
    <div class="card p-5"><p class="text-sm muted">Total Waktu</p><p class="text-2xl font-extrabold accent">${p.total_time} menit</p>
      <p class="text-xs mt-1">${p.within_time_limit ? "✅" : "⚠️"} batas ${time} menit</p></div>
    <div class="card p-5 md:col-span-3"><h3 class="font-bold heading mb-2">Rincian Waktu (${r.name})</h3><dl class="text-sm space-y-1">
      ${row("Persiapan/pemesanan menu (" + r.items.length + " menu)", p.prep_time + " menit")}${row("Antrean", p.queue_time + " menit")}${row("Pengantaran", p.delivery_time + " menit")}
      <div class="flex justify-between pt-2 border-t line"><dt class="font-bold">Total</dt><dd class="font-bold">${p.total_time} menit</dd></div></dl></div></div>`;
}
function applyToCart(idx) {
  selectedIdx = idx;
  cart = lastResults[idx].items.map((m) => ({ id: m.id, qty: 1 }));
  renderCart(); renderRecommendation(); renderPlanning();
  showToast("Keranjang & perencanaan diperbarui");
}

/* ===== TEMA, NAVIGASI ===== */
function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("themeBtn").textContent = dark ? "☀️" : "🌙";
}
function setupReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.1 });
  els.forEach((e) => io.observe(e));
}

/* ===== EVENT ===== */
document.addEventListener("click", (e) => {
  const q = (s) => e.target.closest(s);
  if (q("[data-cat]")) { activeCategory = q("[data-cat]").dataset.cat; renderCategories(); renderMenu(); return; }
  if (q("[data-budget]")) { $("budgetInput").value = q("[data-budget]").dataset.budget; return updatePlannerState(); }
  if (q("[data-time]")) { $("timeInput").value = q("[data-time]").dataset.time; return updatePlannerState(); }
  const btn = q("[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const actions = { add: () => addToCart(id), inc: () => updateQuantity(id, 1), dec: () => updateQuantity(id, -1), remove: () => removeFromCart(id),
    clear: () => { cart = []; renderCart(); }, apply: () => applyToCart(Number(btn.dataset.idx)) };
  actions[btn.dataset.action]();
});
$("searchInput").addEventListener("input", (e) => { searchQuery = e.target.value; renderMenu(); });
["budgetInput", "timeInput"].forEach((id) => $(id).addEventListener("input", updatePlannerState));
$("runBtn").addEventListener("click", runPlanner);
$("themeBtn").addEventListener("click", () => setTheme(!document.documentElement.classList.contains("dark")));
$("navToggle").addEventListener("click", () => {
  const open = $("navLinks").classList.toggle("open");
  $("navToggle").setAttribute("aria-expanded", open);
});
$("navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) $("navLinks").classList.remove("open"); });

setTheme(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
async function loadMenus() {
  $("menuGrid").innerHTML = `<div class="spinner" aria-label="Memuat menu"></div>`;
  try {
    const res = await fetch(`${API_URL}/api/menus`);
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error();
    MENU = Object.values(json.data.categories).flat();
    QUEUE_TIME = json.data.queue_time; DELIVERY_TIME = json.data.delivery_time; OVERHEAD = QUEUE_TIME + DELIVERY_TIME;
    renderCategories(); renderMenu(); renderCart(); updatePlannerState();
  } catch (err) {
    $("menuGrid").innerHTML = `<p class="card p-8 text-center hint bad">Gagal memuat menu. Periksa koneksi backend PythonAnywhere.</p>`;
  }
}
renderCart(); updatePlannerState(); setupReveal(); loadMenus();
