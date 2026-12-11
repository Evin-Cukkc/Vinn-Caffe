/* Vinn Caffe — UI aplikasi (kunci PIN, menu, keranjang, checkout, struk, riwayat, admin) */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rp = n => "Rp " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sz = p => p.size_value ? `${+p.size_value} ${p.size_unit}` : "";
const find = c => S.products.find(p => p.code === c);
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const tdate = t => new Date(t.replace(" ", "T"));
const fdate = t => tdate(t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const ftime = t => t.slice(11, 19);
const I = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 11h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 12h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  hist: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  admin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  bs: '<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M16 10l-4 4M12 10l4 4"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>'
};
const S = { products: [], settings: {}, role: null, cart: {}, tab: "menu", cat: "Semua", q: "", co: null, adm: "ringkasan", orders: null, expenses: null, reportType: "weekly", reportWeek: "", reportStart: "", reportEnd: "", rc: null, det: null, pimg: null, ratings: {} };

try { S.cart = JSON.parse(localStorage.getItem("vc_cart")) || {}; } catch { S.cart = {}; }
const saveCart = () => { try { localStorage.setItem("vc_cart", JSON.stringify(S.cart)); } catch {} };
const addrHTML = a => esc(a).replace(/\n/g, "<br>").replace(/(https:\/\/www\.google\.com\/maps\?q=[-\d.,]+)/g, '<a href="$1" target="_blank" rel="noopener">Buka di Google Maps</a>');
const avg1 = n => n.toFixed(1).replace(".", ",");
const rtChip = c => { const r = S.ratings[c]; return r && r.count ? `<span class="rt">${I.star}<b>${avg1(r.avg)}</b><small>(${r.count})</small></span>` : `<span class="rt none">${I.star}<small>Belum ada rating</small></span>`; };
const rSummary = c => { const r = S.ratings[c]; return r && r.count ? `<span class="stars" style="--p:${r.avg * 20}%" aria-hidden="true">★★★★★</span><b>${avg1(r.avg)}</b><small class="muted">${r.count} ulasan</small>` : '<small class="muted">Belum ada rating</small>'; };
const devKey = () => { let k = ""; try { k = localStorage.getItem("vc_dev"); if (!k) { k = Math.random().toString(36).slice(2, 10); localStorage.setItem("vc_dev", k); } } catch { k = "x"; } return "D-" + k; };
const orderFor = code => (DB.mine().find(o => o.items.some(i => i.code === code)) || {}).no || "";
const starBtns = (n, act, attrs = "") => [1, 2, 3, 4, 5].map(k => `<button class="${k <= n ? "on" : ""}" data-act="${act}" data-v="${k}" ${attrs} aria-label="${k} bintang">${I.star}</button>`).join("");
async function sendRating(code, no, stars, comment) {
  const o = DB.mine().find(x => x.no === no) || DB.mine()[0] || {};
  const sm = await DB.rate({ code, no, stars, comment, name: String(o.customer || "").trim().split(/\s+/)[0] });
  if (sm) S.ratings[code] = sm; if ($("#grid")) grid();
}
function rvSection(p) {
  const own = orderFor(p.code), no = own || devKey(), my = DB.myRating(no, p.code); S.rate = { code: p.code, no, stars: my };
  return `<div class="rv"><h4>Rating dan ulasan</h4>${true ? `<p class="note" style="margin:0">${own ? "Kamu pernah memesan menu ini. Bagaimana rasanya?" : "Sudah mencoba menu ini? Beri penilaianmu."}</p><div class="rate" id="rstars">${starBtns(my, "star")}</div>
  <label class="fld"><textarea id="rc" rows="2" maxlength="200" placeholder="Tulis ulasan singkat (opsional)"></textarea></label><button class="btn dark block" data-act="rsend">${my ? "Perbarui ulasan" : "Kirim ulasan"}</button><div style="height:12px"></div>` : ""}<div id="rl"><p class="note">Memuat ulasan…</p></div></div>`;
}
async function loadReviews(code) {
  let l = []; try { l = await DB.reviews(code); } catch {}
  const e = $("#rl"); if (!e || !S.det || S.det.code !== code) return;
  e.innerHTML = l.length ? l.map(r => `<div class="rvi"><div class="rvh"><b>${esc(r.name || "Pembeli")}</b><span class="stars" style="--p:${r.stars * 20}%" aria-label="${r.stars} dari 5">★★★★★</span></div>${r.comment ? `<p>${esc(r.comment)}</p>` : ""}<small class="muted">${fdate(r.time)}</small></div>`).join("") : '<p class="note">Belum ada ulasan.</p>';
}
const rateReceipt = o => `<section class="box no-print rr"><h3>Beri rating pesananmu</h3>${o.items.map(i => `<div class="rri"><span>${esc(i.name)}</span><div class="rate sm">${starBtns(DB.myRating(o.no, i.code), "rq", `data-code="${i.code}" data-no="${esc(o.no)}"`)}</div></div>`).join("")}<p class="note" style="margin:8px 0 0">Ketuk bintang untuk menilai. Ulasan tertulis bisa ditambahkan dari detail menu.</p></section>`;
const active = () => S.products.filter(p => p.active);
const lowList = () => S.products.filter(p => p.active && p.stock <= CONFIG.LOW_STOCK);
function sanitize() {
  Object.keys(S.cart).forEach(c => { const p = find(c); if (!p || !p.active || p.stock < 1) delete S.cart[c]; else S.cart[c] = Math.min(S.cart[c], p.stock); });
  saveCart();
}
let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2400); }
function modal(h, cls = "") { const m = $("#modal"); m.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${h}</div>`; m.hidden = false; document.body.classList.add("lock-scroll"); }
function closeModal() { if (typeof MapPicker !== "undefined") MapPicker.destroy(); $("#modal").hidden = true; $("#modal").innerHTML = ""; document.body.classList.remove("lock-scroll"); }

/* ================= layar kunci ================= */
let pin = "", busy = false;
const FRAME = matchMedia("screen and (min-width:700px) and (min-height:600px) and (hover:hover) and (pointer:fine)");
const toTop = () => (FRAME.matches ? $("#scroll") : window).scrollTo(0, 0);
function fit() { document.documentElement.style.setProperty("--k", Math.min(1, (innerHeight - 24) / 880, (innerWidth - 24) / 421).toFixed(3)); }
function tick() {
  const d = new Date(); $("#sbTime").textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  $("#lkDate").textContent = d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
  $("#lkTime").innerHTML = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}<small>:${String(d.getSeconds()).padStart(2, "0")}</small>`;
}
function netInfo() {
  const c = navigator.connection || {}, on = navigator.onLine;
  $$(".stNet").forEach(e => e.innerHTML = `<i class="dot ${on ? "ok" : "no"}"></i>${on ? (c.effectiveType ? c.effectiveType.toUpperCase() : "Online") : "Offline"}`);
}
async function batInfo() {
  try {
    const b = await navigator.getBattery(), u = () => $$(".stBat").forEach(e => e.textContent = `${b.charging ? "⚡ " : ""}${Math.round(b.level * 100)}%`);
    u(); document.documentElement.style.setProperty("--lv", b.level); b.onlevelchange = b.onchargingchange = () => { u(); document.documentElement.style.setProperty("--lv", b.level); };
  } catch { $$(".stBat").forEach(e => e.textContent = ""); }
}
function drawPad() {
  const L = ["", "ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"];
  $("#pad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="key" data-v="${n}" aria-label="${n}">${n}</button>`).join("") +
    `<button class="fn" data-act="pclear">Hapus</button><button data-act="key" data-v="0" aria-label="0">0</button><button class="fn" data-act="pback" aria-label="Hapus satu digit">${I.bs}</button>`;
  $("#pad").insertAdjacentHTML("beforeend", `<span></span><button class="ok" data-act="pok">Masuk</button><span></span>`);
  dots();
}
const dots = () => $("#dots").innerHTML = Array.from({ length: Math.max(4, pin.length) }, (_, i) => `<i style="opacity:${i < pin.length ? 1 : .22}"></i>`).join("");
function sideInfo(s) { const t = { sdName: s.shopName, sdAddr: s.address, sdHours: s.hours, sdPhone: s.phone }; for (const k in t) { const e = $("#" + k); if (e) e.textContent = t[k] || ""; } }
function lockMsg(m, bad) { $("#lkMsg").textContent = m; if (bad) { const d = $("#dots"); d.classList.remove("bad"); void d.offsetWidth; d.classList.add("bad"); } }
async function tryPin(final) {
  if (busy || pin.length < 4) return;
  busy = true; const cur = pin;
  try {
    const role = await DB.login(cur);
    if (role) { S.role = role; sessionStorage.setItem("vc_role", role); DB.setAuth(role === "admin" ? cur : ""); enter(); }
    else if (final) { pin = ""; dots(); lockMsg("PIN salah, coba lagi", true); }
  } catch (e) { if (final) { lockMsg(e.message, true); } }
  busy = false;
}
function enter() {
  pin = ""; dots(); lockMsg("Masukkan PIN untuk melanjutkan");
  $("#lock").hidden = true; $("#app").hidden = false; $("#screen").classList.add("in");
  sanitize(); nav(); go(S.role === "admin" ? "admin" : "menu");
  if (S.role === "admin") { const o = S.products.filter(p => p.active && p.stock === 0).length; if (o) toast(`${o} menu stok habis — cek dashboard`); }
}
function lockApp() { sessionStorage.removeItem("vc_role"); DB.setAuth(""); S.role = null; S.orders = null; S.co = null; $("#app").hidden = true; $("#lock").hidden = false; $("#screen").classList.remove("in"); pin = ""; dots(); lockMsg("Masukkan PIN untuk melanjutkan"); closeModal(); toTop(); }

/* ================= navigasi ================= */
function nav() {
  const t = [["menu", "Menu", I.menu], ["cart", "Keranjang", I.cart], ["hist", "Riwayat", I.hist]];
  if (S.role === "admin") t.push(["admin", "Admin", I.admin]);
  $("#nav").innerHTML = t.map(([k, l, ic]) => `<button data-act="tab" data-t="${k}">${ic}<span>${l}</span><i class="nb" id="nb-${k}" hidden></i></button>`).join("");
  badges();
}
function badges() {
  const n = Object.values(S.cart).reduce((a, b) => a + b, 0), c = $("#nb-cart");
  if (c) { c.hidden = !n; c.textContent = n; c.classList.add("g"); }
  const a = $("#nb-admin"); if (a) { const k = lowList().length; a.hidden = !k; a.textContent = k; }
}
const R = {};
function go(t, keepScroll) {
  if (t === "admin" && S.role !== "admin") t = "menu";
  S.tab = t; $$(".view").forEach(v => v.hidden = v.id !== "v-" + t);
  const main = ["menu", "cart", "hist", "admin"].includes(t); $("#nav").hidden = !main;
  $$("#nav button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
  R[t](); if (!keepScroll) toTop();
}
const hdr = (title, back) => back ? `<header class="hd nav"><button class="ic" data-act="tab" data-t="${back}" aria-label="Kembali">${I.back}</button><h2>${title}</h2><span class="ic sp"></span></header>` : `<header class="hd big"><h2>${title}</h2></header>`;

/* ================= menu ================= */
R.menu = () => {
  $("#v-menu").innerHTML = `<header class="hd big"><div class="brand"><img src="assets/logo.svg" width="44" height="44" alt=""><div><h2>${esc(S.settings.shopName)}</h2><small>${S.role === "admin" ? "Mode admin" : "Kopi hangat, rasa yang menetap"}</small></div></div><button class="ic" data-act="lock" aria-label="Kunci aplikasi">${I.lock}</button></header>
  <div class="tools"><label class="search">${I.search}<input id="q" type="search" placeholder="Cari nama atau kode menu…" autocomplete="off" value="${esc(S.q)}" aria-label="Cari menu"></label><div class="chips" id="chips"></div></div>
  <p class="muted info" id="info"></p><div class="grid" id="grid"></div><p class="empty" id="none" hidden>Menu tidak ditemukan.<br>Coba kata kunci atau kategori lain.</p>`;
  grid();
};
function grid() {
  const cats = ["Semua", ...new Set(active().map(p => p.category))];
  if (!cats.includes(S.cat)) S.cat = "Semua";
  $("#chips").innerHTML = cats.map(c => `<button class="chip ${c === S.cat ? "on" : ""}" data-act="cat" data-v="${esc(c)}">${esc(c)}</button>`).join("");
  const q = S.q.trim().toLowerCase();
  const l = active().filter(p => (S.cat === "Semua" || p.category === S.cat) && (!q || [p.name, p.code, p.description].some(x => String(x).toLowerCase().includes(q))));
  $("#grid").innerHTML = l.map(p => { const out = p.stock < 1; return `<article class="card ${out ? "out" : ""}">
    <button class="ci" data-act="detail" data-code="${p.code}" aria-label="Detail ${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">${out ? '<span class="soldout">Stok habis</span>' : p.stock <= CONFIG.LOW_STOCK ? `<span class="low">Sisa ${p.stock}</span>` : ""}</button>
    <div class="cb"><h3>${esc(p.name)}</h3><small>${esc(sz(p))}</small>${rtChip(p.code)}
    <div class="cf"><span class="price">${rp(p.price)}</span><button class="add" data-act="add" data-code="${p.code}" ${out ? "disabled" : ""} aria-label="Tambah ${esc(p.name)}">+</button></div></div></article>`; }).join("");
  $("#none").hidden = l.length > 0; $("#info").textContent = `${l.length} dari ${active().length} menu`;
}
function addCart(code, n) {
  const p = find(code), cur = S.cart[code] || 0;
  if (!p || p.stock < 1) { toast("Stok habis"); return false; }
  if (cur + n > p.stock) { toast(`Stok ${p.name} hanya ${p.stock}`); return false; }
  S.cart[code] = cur + n; saveCart(); badges(); return true;
}
function detail() {
  const p = find(S.det.code), n = S.det.n;
  modal(`<button class="x" data-act="close" aria-label="Tutup">${I.x}</button><img class="dimg" src="${esc(p.image)}" alt="${esc(p.name)}"><div class="sb">
    <small class="muted">${esc(p.category)} · ${esc(p.code)} · ${esc(sz(p))}</small><h3>${esc(p.name)}</h3><p class="price" style="font-size:20px;margin:4px 0">${rp(p.price)}</p><div class="rsum">${rSummary(p.code)}</div>
    <p class="muted" style="margin:0 0 6px">${esc(p.description)}</p><p class="note">${p.stock < 1 ? "Stok habis" : `Stok tersedia: ${p.stock}`}</p>
    <div style="display:flex;gap:12px;align-items:center;margin-top:10px"><div class="qty"><button data-act="dq" data-d="-1" aria-label="Kurangi">−</button><span>${n}</span><button data-act="dq" data-d="1" aria-label="Tambah">+</button></div>
    <button class="btn" style="flex:1" data-act="dadd" ${p.stock < 1 ? "disabled" : ""}>Tambah · ${rp(p.price * n)}</button></div>${rvSection(p)}</div>`);
  loadReviews(p.code);
}

/* ================= keranjang ================= */
const totals = () => {
  const sub = Object.entries(S.cart).reduce((s, [c, q]) => s + (find(c) ? find(c).price * q : 0), 0);
  const fee = S.co && S.co.type === "delivery" ? +S.settings.deliveryFee || 0 : 0;
  return { sub, fee, total: sub + fee };
};
R.cart = () => {
  const items = Object.entries(S.cart).filter(([c]) => find(c));
  $("#v-cart").innerHTML = hdr("Keranjang") + (items.length ? `<div class="pad16"><div class="box">${items.map(([c, q]) => { const p = find(c); return `<div class="li"><img src="${esc(p.image)}" alt="">
    <div><strong>${esc(p.name)}</strong><small>${esc(sz(p))} · ${rp(p.price)}</small><div class="qty"><button data-act="dec" data-code="${c}" aria-label="Kurangi">−</button><span>${q}</span><button data-act="inc" data-code="${c}" ${q >= p.stock ? "disabled" : ""} aria-label="Tambah">+</button></div>${q >= p.stock ? `<div class="note">Maksimal stok</div>` : ""}</div>
    <div class="r"><strong>${rp(p.price * q)}</strong><button class="link" data-act="del" data-code="${c}">Hapus</button></div></div>`; }).join("")}</div>
    <div class="box"><div class="row total" style="border:0;margin:0;padding:0"><span>Subtotal</span><b>${rp(totals().sub)}</b></div><p class="note" style="margin:6px 0 0">Biaya antar dihitung di halaman checkout.</p></div>
    <button class="btn dark block" data-act="checkout">Lanjut ke checkout</button><p style="text-align:center"><button class="link" data-act="clear">Kosongkan keranjang</button></p></div>`
    : `<div class="empty">Keranjang masih kosong.<br>Pilih menu favoritmu dulu.<br><button class="btn dark" data-act="tab" data-t="menu">Lihat menu</button></div>`);
  badges();
};

/* ================= checkout ================= */
const PAY = [["Tunai", ["Tunai"]], ["Transfer Bank", ["BRI", "BCA", "BNI"]], ["QRIS", ["QRIS"]], ["E-Wallet", ["DANA", "OVO", "GoPay"]]];
const mlabel = (g, i) => g === "Tunai" || g === "QRIS" ? g : `${g} ${i}`;
function fakeQR(seed) {
  const n = 25, m = []; let x = (seed * 2654435761) >>> 0 || 7;
  const rnd = () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296;
  const fin = (r, c) => [[0, 0], [0, n - 7], [n - 7, 0]].some(([a, b]) => r >= a && r < a + 7 && c >= b && c < b + 7);
  let svg = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let on;
    if (fin(r, c)) { const [a, b] = [[0, 0], [0, n - 7], [n - 7, 0]].find(([a, b]) => r >= a && r < a + 7 && c >= b && c < b + 7); const y = r - a, z = c - b; on = y === 0 || y === 6 || z === 0 || z === 6 || (y > 1 && y < 5 && z > 1 && z < 5); }
    else if (r === 7 || c === 7 || r === n - 8 || c === n - 8) on = false; else on = rnd() > .5;
    if (on) svg += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
  }
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="Contoh kode QRIS (simulasi)" style="fill:#1a0f0a;stroke:none;width:190px;height:190px">${svg}</svg>`;
}
function payPanel() {
  const c = S.co, t = totals().total, P = CONFIG.PAY;
  if (c.method === "Tunai") {
    const amts = [50000, 100000, 200000].filter(a => a >= t);
    return `<div class="paybox"><label class="fld" style="color:inherit">Uang diterima (Rp)<input data-f="received" inputmode="numeric" pattern="[0-9]*" placeholder="Masukkan jumlah uang" value="${esc(c.received)}"></label>
      <div class="quick"><button data-act="cash" data-v="${t}">Uang pas</button>${amts.map(a => `<button data-act="cash" data-v="${a}">${rp(a)}</button>`).join("")}</div>
      <div class="row"><span>Kembalian</span><b id="chg"></b></div></div>`;
  }
  if (c.method.startsWith("Transfer")) { const b = c.method.split(" ").pop(); return `<div class="paybox">Transfer ${rp(t)} ke rekening <b>${b}</b><div class="big">${esc(P[b])}</div>a.n. ${esc(P.owner)}<p class="note" style="margin:8px 0 0">Simulasi saja. Transfer belum diverifikasi otomatis; pesanan berstatus menunggu verifikasi sampai admin memeriksa pembayaran.</p></div>`; }
  if (c.method === "QRIS") return `<div class="paybox" style="text-align:center">Pindai untuk membayar ${rp(t)}${fakeQR(t)}<p class="note" style="margin:0">QR ilustrasi, bukan QRIS pembayaran. Jangan pindai untuk membayar.</p></div>`;
  const w = c.method.split(" ").pop(); return `<div class="paybox">Kirim ${rp(t)} ke <b>${w}</b><div class="big">${esc(P[w])}</div>a.n. ${esc(P.owner)}<p class="note" style="margin:8px 0 0">Simulasi saja. Transfer belum diverifikasi otomatis; pesanan berstatus menunggu verifikasi sampai admin memeriksa pembayaran.</p></div>`;
}
R.checkout = () => {
  if (!Object.keys(S.cart).length) return go("cart");
  S.co = S.co || { type: "pickup", name: "", phone: "", place: "", detail: "", lat: null, lng: null, manual: false, method: "Tunai", received: "" };
  const c = S.co, st = S.settings, t = totals(), del = c.type === "delivery";
  $("#v-checkout").innerHTML = hdr("Checkout", "cart") + `<div class="pad16">
  <section class="box"><h3>Periksa pesanan</h3>${Object.entries(S.cart).map(([k, q]) => { const p = find(k); return `<div class="row"><span>${q}× ${esc(p.name)} <small class="muted">${esc(sz(p))}</small></span><span>${rp(p.price * q)}</span></div>`; }).join("")}</section>
  <section class="box"><h3>Pengambilan</h3><div class="seg"><button class="${del ? "" : "on"}" data-act="ctype" data-v="pickup">Ambil di toko</button><button class="${del ? "on" : ""}" data-act="ctype" data-v="delivery">Antar (${rp(+st.deliveryFee || 0)})</button></div>
  <div class="shopbox"><b>${esc(st.shopName)}</b><span>${esc(st.address)}</span><span>Telp ${esc(st.phone)} · ${esc(st.hours)}</span>${del ? "" : "<span>Ambil pesanan di alamat ini.</span>"}</div><div style="height:12px"></div>
  <label class="fld" id="fl-name">${del ? "Nama penerima" : "Nama pembeli"}<input data-f="name" autocomplete="name" value="${esc(c.name)}" placeholder="Nama lengkap"></label>
  <label class="fld" id="fl-phone">${del ? "Nomor HP penerima" : "Nomor HP (opsional)"}<input data-f="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(c.phone)}" placeholder="08xxxxxxxxxx"></label>
  ${del ? `<div class="locbox"><div class="lk">${I.pin}<div><b>${c.lat != null ? "Titik pengantaran dipilih" : "Titik pengantaran"}</b><span>${c.lat != null ? esc(MapPicker.distText(c.lat, c.lng)) : "Pilih di peta agar kurir tahu lokasi yang tepat."}</span></div></div>
    <button class="btn ${c.lat != null ? "ghost" : "dark"} block" data-act="mopen">${c.lat != null ? "Ubah lokasi di peta" : "Pilih lokasi di peta"}</button>${c.manual ? '<p class="note" style="margin:0">Peta tidak bisa dimuat. Tulis alamat lengkap secara manual.</p>' : ""}</div>
  <label class="fld" id="fl-address">Alamat pengantaran<textarea data-f="place" rows="3" placeholder="Terisi otomatis setelah memilih lokasi di peta. Bisa Anda ubah.">${esc(c.place)}</textarea></label>
  <label class="fld" id="fl-detail">Detail alamat (opsional)<input data-f="detail" value="${esc(c.detail)}" placeholder="No. rumah, blok, RT/RW, lantai, patokan" autocomplete="off"></label><p class="note" style="margin:0">Pesanan dicatat bersama alamat dan titik petanya. Tidak ada pelacakan kurir.</p>` : ""}</section>
  <section class="box"><h3>Metode pembayaran</h3>${PAY.map(([g, l]) => `${g !== "Tunai" && g !== "QRIS" ? `<div class="pg">${g}</div>` : ""}<div class="opts" style="margin-bottom:6px">${l.map(i => { const m = mlabel(g, i); return `<button class="opt ${c.method === m ? "on" : ""}" data-act="pm" data-v="${m}" aria-pressed="${c.method === m}">${i}</button>`; }).join("")}</div>`).join("")}${payPanel()}</section>
  <section class="box"><h3>Rincian pembayaran</h3><div class="row"><span>Subtotal</span><span>${rp(t.sub)}</span></div><div class="row"><span>Biaya pengantaran</span><span>${rp(t.fee)}</span></div><div class="row total"><span>Total pembayaran</span><b>${rp(t.total)}</b></div></section></div>
  <div class="bar"><button class="btn dark block" id="payBtn" data-act="pay">${c.method === "Tunai" ? "Selesaikan pesanan" : "Bayar"} · ${rp(t.total)}</button></div>`;
  chg();
};
function chg() { const e = $("#chg"); if (!e) return; const r = +S.co.received || 0, t = totals().total; e.textContent = !r ? "-" : r >= t ? rp(r - t) : "Kurang " + rp(t - r); }
function bad(id, msg) { const f = $("#" + id); if (f) { f.classList.add("err"); f.scrollIntoView({ block: "center", behavior: "smooth" }); const i = $("input,textarea", f); i && i.focus({ preventScroll: true }); } toast(msg); }
function fullAddr(c) {
  const a = [c.detail.trim(), c.place.trim()].filter(Boolean).join(", ");
  return a + (c.lat != null ? `\nTitik peta: https://www.google.com/maps?q=${c.lat.toFixed(6)},${c.lng.toFixed(6)}` : "");
}
async function pay() {
  const c = S.co, t = totals(), del = c.type === "delivery";
  $$(".fld.err").forEach(f => f.classList.remove("err"));
  if (!c.name.trim()) return bad("fl-name", del ? "Isi nama penerima" : "Isi nama pembeli");
  if (del && c.phone.replace(/\D/g, "").length < 9) return bad("fl-phone", "Isi nomor HP yang valid");
  if (del && c.lat == null && !c.manual) return toast("Pilih lokasi pengantaran di peta");
  if (del && c.place.trim().length < 10) return bad("fl-address", "Isi alamat pengantaran dengan lengkap");
  if (c.method === "Tunai" && (+c.received || 0) < t.total) return toast("Uang diterima kurang dari total");
  const b = $("#payBtn"); b.disabled = true; b.textContent = "Memproses…";
  try {
    const items = Object.entries(S.cart).map(([code, qty]) => ({ code, qty }));
    const before = new Set(S.products.filter(p => p.stock > 0).map(p => p.code));
    const r = await DB.checkout({ customer: c.name, phone: c.phone, type: c.type, address: del ? fullAddr(c) : "", method: c.method, received: c.method === "Tunai" ? +c.received : null, items });
    S.products = r.products; S.cart = {}; saveCart(); S.co = null; S.orders = null; DB.addMine(r.order);
    S.rc = { o: r.order, back: "menu" }; badges();
    const out = S.products.filter(p => p.stock === 0 && before.has(p.code)).map(p => p.name);
    go("receipt");
    const paymentMsg = r.order.status === "Lunas" ? "Pesanan berhasil dicatat" : "Pesanan dicatat; pembayaran menunggu verifikasi";
    toast(out.length ? `Stok habis: ${out.join(", ")}` : paymentMsg);
  } catch (e) {
    toast(e.message); b.disabled = false; b.textContent = "Coba lagi";
    try { const d = await DB.init(); S.products = d.products; S.settings = d.settings; S.ratings = d.ratings || {}; sanitize(); badges(); if (S.tab === "checkout") R.checkout(); } catch {}
  }
}

/* ================= struk ================= */
function receiptHTML(o) {
  const st = S.settings, del = o.type === "delivery";
  return `<div class="paper" id="struk"><div class="hdc"><img src="assets/logo.svg" width="56" height="56" alt="Logo"><b>${esc(st.shopName.toUpperCase())}</b>${esc(st.address)}<br>Telp ${esc(st.phone)}</div><hr>
  <div class="r2"><span>No. Transaksi</span><b>${esc(o.no)}</b></div><div class="r2"><span>Tanggal</span><span>${fdate(o.time)}</span></div><div class="r2"><span>Jam</span><span>${ftime(o.time)}</span></div>
  <div class="r2"><span>${del ? "Penerima" : "Pembeli"}</span><span>${esc(o.customer)}</span></div>${o.phone ? `<div class="r2"><span>No. HP</span><span>${esc(o.phone)}</span></div>` : ""}
  <div class="r2"><span>Pengambilan</span><span>${del ? "Diantar" : "Ambil di toko"}</span></div>${del ? `<div>Alamat: ${addrHTML(o.address)}</div>` : ""}<hr>
  ${o.items.map(i => `<div class="it"><div>${esc(i.name)} <small>${esc(i.size)}</small></div><div class="r2"><span>${i.qty} x ${rp(i.price)}</span><span>${rp(i.qty * i.price)}</span></div></div>`).join("")}<hr>
  <div class="r2"><span>Subtotal</span><span>${rp(o.subtotal)}</span></div><div class="r2"><span>Biaya pengantaran</span><span>${rp(o.fee)}</span></div><div class="r2 tt"><span>TOTAL</span><span>${rp(o.total)}</span></div><hr>
  <div class="r2"><span>Metode</span><span>${esc(o.method)}</span></div><div class="r2"><span>Status</span><b>${esc(o.status)}</b></div>
  ${o.method === "Tunai" && o.received != null ? `<div class="r2"><span>Uang diterima</span><span>${rp(o.received)}</span></div><div class="r2"><span>Kembalian</span><span>${rp(o.change)}</span></div>` : ""}<hr>
  <div class="ty">Terima kasih sudah berbelanja!<br>Simpan struk ini sebagai bukti.</div></div>`;
}
R.receipt = () => {
  if (!S.rc) return go("menu"); const o = S.rc.o;
  $("#v-receipt").innerHTML = hdr("Struk pembayaran", S.rc.back === "hist" ? "hist" : "") + receiptHTML(o) + (DB.mine().some(x => x.no === o.no) ? rateReceipt(o) : "") +
    `<div class="acts"><button class="btn dark" data-act="print">Cetak / PDF</button><button class="btn ghost" data-act="tab" data-t="${S.rc.back}">${S.rc.back === "hist" ? "Kembali" : "Selesai"}</button></div>`;
};
function printReceipt() { const old = document.title; document.title = "Struk " + S.rc.o.no; window.print(); setTimeout(() => document.title = old, 500); }

/* ================= riwayat ================= */
R.hist = async () => {
  const adm = S.role === "admin";
  $("#v-hist").innerHTML = hdr("Riwayat transaksi") + `<div class="pad16"><p class="muted">${adm ? "Memuat semua transaksi…" : ""}</p></div>`;
  let l; try { l = adm ? (S.orders = await DB.orders()) : DB.mine(); } catch (e) { $("#v-hist").innerHTML = hdr("Riwayat transaksi") + `<div class="empty">${esc(e.message)}</div>`; return; }
  if (S.tab !== "hist") return; S.list = l;
  $("#v-hist").innerHTML = hdr("Riwayat transaksi") + `<div class="pad16">${adm ? `<p class="note">${l.length} transaksi · total ${rp(l.reduce((s, o) => s + o.total, 0))}</p>` : `<p class="note">Menampilkan pesanan dari perangkat ini.</p>`}
  ${l.length ? l.map(o => `<button class="ol" data-act="order" data-no="${esc(o.no)}"><div class="row"><b>${esc(o.no)}</b><span class="chipst">${esc(o.status)}</span></div>
  <div class="row"><span>${esc(o.customer)} · ${o.type === "delivery" ? "Antar" : "Ambil"}</span><b>${rp(o.total)}</b></div><div class="row"><small class="muted">${fdate(o.time)} ${ftime(o.time)} · ${esc(o.method)}</small><small class="muted">${o.items.reduce((s, i) => s + i.qty, 0)} item</small></div></button>`).join("")
    : `<div class="empty">Belum ada transaksi.<br><button class="btn dark" data-act="tab" data-t="menu">Mulai pesan</button></div>`}</div>`;
};

/* ================= admin ================= */
const AT = [["ringkasan", "Ringkasan"], ["laporan", "Laporan"], ["produk", "Produk"], ["setelan", "Pengaturan"]];
R.admin = async () => {
  const head = hdr("Dashboard admin") + `<div class="pad16" style="padding-bottom:0"><div class="seg n4">${AT.map(([k, l]) => `<button class="${S.adm === k ? "on" : ""}" data-act="atab" data-v="${k}">${l}</button>`).join("")}</div></div><div id="ab" class="pad16" style="padding-top:2px"></div>`;
  $("#v-admin").innerHTML = head;
  if (S.adm === "ringkasan") await admSummary(); else if (S.adm === "laporan") await admReports(); else if (S.adm === "produk") admProducts(); else admSettings();
};
async function admSummary() {
  const ab = $("#ab"); ab.innerHTML = '<p class="muted">Memuat data…</p>';
  try { if (!S.orders) S.orders = await DB.orders(); } catch (e) { ab.innerHTML = `<div class="alert">${esc(e.message)}</div>`; S.orders = []; }
  if (S.tab !== "admin" || S.adm !== "ringkasan") return;
  const today = dstr(new Date()), os = S.orders.filter(o => o.time.startsWith(today));
  const out = S.products.filter(p => p.active && p.stock === 0), low = S.products.filter(p => p.active && p.stock > 0 && p.stock <= CONFIG.LOW_STOCK);
  ab.innerHTML = `<div class="stats"><div class="stat wide"><small>Pendapatan hari ini</small><b>${rp(os.reduce((s, o) => s + o.total, 0))}</b></div>
  <div class="stat"><small>Transaksi</small><b>${os.length}</b></div><div class="stat"><small>Item terjual</small><b>${os.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0)}</b></div></div>
  <div class="box"><h3>Notifikasi stok</h3>${out.length + low.length ? "" : '<p class="muted" style="margin:0">Semua stok aman.</p>'}
  ${out.map(p => `<div class="alert"><span><b>${esc(p.name)}</b> stok habis</span><button class="btn sm dark" data-act="restock" data-code="${p.code}">Isi stok</button></div>`).join("")}
  ${low.map(p => `<div class="alert warn"><span><b>${esc(p.name)}</b> tersisa ${p.stock}</span><button class="btn sm dark" data-act="restock" data-code="${p.code}">Isi stok</button></div>`).join("")}</div>
  <div class="box"><h3>Rating tertinggi</h3>${(() => { const t = Object.entries(S.ratings).filter(([c, r]) => r.count && find(c)).sort((x, y) => y[1].avg - x[1].avg || y[1].count - x[1].count).slice(0, 5); return t.map(([c, r]) => `<div class="row"><span>${esc(find(c).name)}</span><span class="rt">${I.star}<b>${avg1(r.avg)}</b><small>(${r.count})</small></span></div>`).join("") || '<p class="muted" style="margin:0">Belum ada rating.</p>'; })()}</div>
  <div class="box"><h3>Transaksi terbaru</h3>${S.orders.slice(0, 5).map(o => `<div class="row"><span>${esc(o.no)} <small class="muted">${esc(o.customer)}</small></span><b>${rp(o.total)}</b></div>`).join("") || '<p class="muted" style="margin:0">Belum ada transaksi.</p>'}
  <p style="margin:10px 0 0"><button class="link" style="color:var(--mid)" data-act="tab" data-t="hist">Lihat semua transaksi</button></p></div>`;
}

/* ================= laporan keuangan & biaya operasional ================= */
const isoWeek = d => {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  x.setUTCDate(x.getUTCDate() + 4 - (x.getUTCDay() || 7));
  const y = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  return `${x.getUTCFullYear()}-W${String(Math.ceil((((x-y)/86400000)+1)/7)).padStart(2,"0")}`;
};
function weekRange(week) {
  const m=/^(\d{4})-W(\d{2})$/.exec(week||""); if(!m)return null;
  const jan4=new Date(+m[1],0,4), day=(jan4.getDay()+6)%7;
  const start=new Date(+m[1],0,4-day+(+m[2]-1)*7), end=new Date(start); end.setDate(end.getDate()+6);
  return {start:dstr(start),end:dstr(end)};
}
function reportDates() {
  const now=new Date(), type=S.reportType||"weekly";
  if(type==="weekly") return weekRange(S.reportWeek||isoWeek(now))||{start:dstr(now),end:dstr(now)};
  if(type==="daily"){const d=S.reportStart||dstr(now);return {start:d,end:d};}
  if(type==="monthly"){const d=(S.reportStart||dstr(now)).slice(0,7),[y,m]=d.split("-").map(Number);return {start:d+"-01",end:dstr(new Date(y,m,0))};}
  return {start:S.reportStart||dstr(now),end:S.reportEnd||dstr(now)};
}
const sumField=(a,k)=>a.reduce((n,x)=>n+(Number(x[k])||0),0);
const isPaid=o=>["Lunas","Selesai","PAID"].includes(String(o.status));
async function admReports(){
  const ab=$("#ab");ab.innerHTML='<p class="muted">Menyiapkan laporan…</p>';
  try{if(!S.orders)S.orders=await DB.orders();if(!S.expenses)S.expenses=await DB.expenses();}
  catch(e){ab.innerHTML=`<div class="alert">${esc(e.message)}</div>`;return;}
  if(S.tab!=="admin"||S.adm!=="laporan")return;
  const {start,end}=reportDates();
  const orders=S.orders.filter(o=>String(o.time||"").slice(0,10)>=start&&String(o.time||"").slice(0,10)<=end);
  const paid=orders.filter(isPaid),pending=orders.filter(o=>!isPaid(o)&&!["Dibatalkan","Cancelled"].includes(String(o.status)));
  const expenses=S.expenses.filter(x=>String(x.date||"").slice(0,10)>=start&&String(x.date||"").slice(0,10)<=end);
  const revenue=sumField(paid,"total"),cost=sumField(expenses,"amount"),net=revenue-cost;
  const items=paid.reduce((n,o)=>n+(o.items||[]).reduce((a,i)=>a+(Number(i.qty)||0),0),0),byCat={};
  expenses.forEach(x=>byCat[x.category||"Lainnya"]=(byCat[x.category||"Lainnya"]||0)+Number(x.amount||0));
  const week=S.reportWeek||isoWeek(new Date());
  ab.innerHTML=`
  <section class="box report-controls"><h3>Periode laporan</h3>
    <label class="fld">Jenis laporan<select id="rep-type"><option value="weekly" ${S.reportType==="weekly"?"selected":""}>Mingguan</option><option value="daily" ${S.reportType==="daily"?"selected":""}>Harian</option><option value="monthly" ${S.reportType==="monthly"?"selected":""}>Bulanan</option><option value="custom" ${S.reportType==="custom"?"selected":""}>Rentang tanggal</option></select></label>
    ${S.reportType==="weekly"?`<label class="fld">Pilih minggu<input id="rep-week" type="week" value="${esc(week)}"></label>`:""}
    ${S.reportType==="monthly"?`<label class="fld">Pilih bulan<input id="rep-month" type="month" value="${esc(start.slice(0,7))}"></label>`:""}
    <div class="two"><label class="fld">Tanggal awal minggu / awal periode<input id="rep-start" type="date" value="${esc(start)}"></label><label class="fld">Tanggal akhir minggu / akhir periode<input id="rep-end" type="date" value="${esc(end)}" ${["weekly","monthly","daily"].includes(S.reportType)?"readonly":""}></label></div>
    <p class="note">Periode: <b>${fdate(start+" 00:00:00")}</b> – <b>${fdate(end+" 00:00:00")}</b>. Mingguan menggunakan Senin–Minggu. Pendapatan hanya menghitung transaksi lunas.</p>
    <div class="two"><button class="btn dark" data-act="reportapply">Tampilkan laporan</button><button class="btn ghost" data-act="reportcsv">Unduh Excel / CSV</button></div>
    <button class="btn ghost block" style="margin-top:8px" data-act="reportprint">Cetak / Simpan PDF</button>
  </section>
  <div class="stats"><div class="stat wide"><small>Laba / (Rugi) bersih sebelum pajak</small><b>${rp(net)}</b></div><div class="stat"><small>Pendapatan lunas</small><b>${rp(revenue)}</b></div><div class="stat"><small>Biaya operasional</small><b>${rp(cost)}</b></div><div class="stat"><small>Transaksi lunas</small><b>${paid.length}</b></div><div class="stat"><small>Item terjual</small><b>${items}</b></div></div>
  <section class="box"><h3>Ringkasan transaksi</h3><div class="row"><span>Total pesanan tercatat</span><b>${orders.length}</b></div><div class="row"><span>Menunggu pembayaran</span><b>${pending.length}</b></div><div class="row"><span>Pendapatan lunas</span><b>${rp(revenue)}</b></div><div class="row"><span>Biaya operasional</span><b>− ${rp(cost)}</b></div><div class="row report-net"><b>Arus bersih periode ini</b><b>${rp(net)}</b></div></section>
  <section class="box"><div class="row"><h3>Biaya operasional</h3><button class="btn dark sm" data-act="expenseadd">+ Tambah biaya</button></div>
  ${Object.entries(byCat).map(([k,v])=>`<div class="row"><span>${esc(k)}</span><b>${rp(v)}</b></div>`).join("")||'<p class="muted">Belum ada biaya pada periode ini.</p>'}
  ${expenses.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(x=>`<div class="expense-row"><div><b>${esc(x.description)}</b><small>${esc(x.date)} · ${esc(x.category)} · ${esc(x.method||"Tunai")}</small></div><b>${rp(x.amount)}</b><button class="link danger-text" data-act="expensedelete" data-id="${esc(x.id)}">Hapus</button></div>`).join("")}</section>
  <section class="box"><h3>Rincian transaksi lunas</h3>${paid.map(o=>`<div class="row report-line"><span><b>${esc(o.no)}</b><small>${esc(o.time)} · ${esc(o.customer)}</small></span><b>${rp(o.total)}</b></div>`).join("")||'<p class="muted">Tidak ada transaksi lunas pada periode ini.</p>'}</section>`;
}
function expenseForm(){
 const today=dstr(new Date());
 modal(`<button class="x" data-act="close">✕</button><div class="sb"><h3>Tambah biaya operasional</h3>
 <label class="fld">Tanggal<input id="ex-date" type="date" value="${today}" required></label>
 <label class="fld">Kategori<select id="ex-category">${["Bahan baku","Gaji","Listrik & Air","Sewa","Internet & Telepon","Peralatan","Transportasi","Marketing","Perawatan","Lainnya"].map(x=>`<option>${x}</option>`).join("")}</select></label>
 <label class="fld">Keterangan<input id="ex-desc" maxlength="120" placeholder="Contoh: pembelian biji kopi"></label>
 <label class="fld">Nominal (Rp)<input id="ex-amount" type="number" min="1" step="1" inputmode="numeric" placeholder="250000"></label>
 <label class="fld">Metode pembayaran<select id="ex-method"><option>Tunai</option><option>Transfer Bank</option><option>QRIS</option><option>Kartu</option><option>Lainnya</option></select></label>
 <label class="fld">Catatan<textarea id="ex-note" rows="2" maxlength="300"></textarea></label>
 <button class="btn dark block" data-act="expensesave">Simpan biaya</button></div>`);
}

function syncReportFilters(){
 const type=$("#rep-type")?.value||S.reportType; S.reportType=type;
 if(type==="weekly"){S.reportWeek=$("#rep-week")?.value||S.reportWeek;const r=weekRange(S.reportWeek);if(r){S.reportStart=r.start;S.reportEnd=r.end;}}
 else if(type==="monthly"){const v=$("#rep-month")?.value;if(v){S.reportStart=v+"-01";const [y,m]=v.split("-").map(Number);S.reportEnd=dstr(new Date(y,m,0));}}
 else {S.reportStart=$("#rep-start")?.value||S.reportStart;S.reportEnd=type==="daily"?S.reportStart:($("#rep-end")?.value||S.reportEnd);}
 if(!S.reportStart||!S.reportEnd||S.reportStart>S.reportEnd){toast("Periksa rentang tanggal laporan");return false;}
 return true;
}

function exportReportCSV(){
 if(!syncReportFilters())return;
 const {start,end}=reportDates(),paid=(S.orders||[]).filter(o=>String(o.time||"").slice(0,10)>=start&&String(o.time||"").slice(0,10)<=end&&isPaid(o));
 const expenses=(S.expenses||[]).filter(x=>String(x.date||"").slice(0,10)>=start&&String(x.date||"").slice(0,10)<=end);
 const rows=[["Jenis","Tanggal","Nomor/Kategori","Keterangan","Status/Metode","Jumlah (IDR)"]];
 paid.forEach(o=>rows.push(["Pendapatan",o.time,o.no,`${o.customer} — ${(o.items||[]).map(i=>`${i.name} x${i.qty}`).join("; ")}`,`${o.status} / ${o.method}`,o.total]));
 expenses.forEach(x=>rows.push(["Biaya operasional",x.date,x.category,`${x.description}${x.note?" — "+x.note:""}`,x.method||"",x.amount]));
 const rev=sumField(paid,"total"),cost=sumField(expenses,"amount");
 rows.push(["Ringkasan",`${start} s.d. ${end}`,"Pendapatan lunas","","",rev],["Ringkasan",`${start} s.d. ${end}`,"Biaya operasional","","",cost],["Ringkasan",`${start} s.d. ${end}`,"Arus bersih","","",rev-cost]);
 const csv="\uFEFF"+rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(";")).join("\r\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})),a=document.createElement("a");a.href=url;a.download=`vinn-caffe-laporan-${start}-${end}.csv`;a.click();URL.revokeObjectURL(url);
}
function printReport(){
 if(!syncReportFilters())return;
 const {start,end}=reportDates(),paid=(S.orders||[]).filter(o=>String(o.time||"").slice(0,10)>=start&&String(o.time||"").slice(0,10)<=end&&isPaid(o));
 const expenses=(S.expenses||[]).filter(x=>String(x.date||"").slice(0,10)>=start&&String(x.date||"").slice(0,10)<=end);
 const rev=sumField(paid,"total"),cost=sumField(expenses,"amount");
 const html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Laporan Vinn Caffe</title><style>body{font:13px Arial;color:#21170f;margin:28px}h1{margin:0}.meta{margin:8px 0 24px;color:#66584d}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border-bottom:1px solid #ddd;padding:9px;text-align:left}td:last-child,th:last-child{text-align:right}.total{font-weight:bold;background:#f5eee5}</style></head><body><h1>Vinn Caffe</h1><div class="meta">Laporan keuangan<br>Periode ${start} sampai ${end}<br>Dicetak ${new Date().toLocaleString("id-ID")}</div><h3>Ringkasan</h3><table><tr><td>Pendapatan lunas</td><td>${rp(rev)}</td></tr><tr><td>Biaya operasional</td><td>${rp(cost)}</td></tr><tr class="total"><td>Arus bersih sebelum pajak</td><td>${rp(rev-cost)}</td></tr></table><h3>Pendapatan</h3><table><tr><th>Tanggal</th><th>No. transaksi</th><th>Pelanggan</th><th>Metode</th><th>Jumlah</th></tr>${paid.map(o=>`<tr><td>${esc(o.time)}</td><td>${esc(o.no)}</td><td>${esc(o.customer)}</td><td>${esc(o.method)}</td><td>${rp(o.total)}</td></tr>`).join("")}</table><h3>Biaya operasional</h3><table><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th>Metode</th><th>Jumlah</th></tr>${expenses.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.category)}</td><td>${esc(x.description)}</td><td>${esc(x.method||"")}</td><td>${rp(x.amount)}</td></tr>`).join("")}</table><script>window.onload=()=>window.print()<\/script></body></html>`;
 const w=window.open("","_blank");if(!w)return toast("Izinkan pop-up untuk mencetak laporan");w.document.write(html);w.document.close();
}

function prow(p) {
  return `<div class="prow ${p.active ? "" : "off"}" id="pr-${p.code}"><img src="${esc(p.image)}" alt=""><div><div class="t"><div><strong>${esc(p.name)}</strong><br><small class="muted">${esc(p.code)} · ${esc(p.category)} · ${esc(sz(p))}</small></div><b class="price">${rp(p.price)}</b></div>
  <div class="ctl"><div class="qty"><button data-act="stk" data-code="${p.code}" data-d="-1" aria-label="Kurangi stok">−</button><span>${p.stock}</span><button data-act="stk" data-code="${p.code}" data-d="1" aria-label="Tambah stok">+</button></div>
  ${p.stock === 0 ? '<span class="chipst bad">Habis</span>' : p.stock <= CONFIG.LOW_STOCK ? '<span class="chipst warn">Menipis</span>' : ""}${p.active ? "" : '<span class="chipst bad">Disembunyikan</span>'}
  <button class="btn ghost sm" style="margin-left:auto" data-act="pedit" data-code="${p.code}">Ubah</button></div></div></div>`;
}
function admProducts() { $("#ab").innerHTML = `<button class="btn dark block" style="margin-bottom:12px" data-act="pedit">+ Tambah menu baru</button>${S.products.map(prow).join("") || '<div class="empty">Belum ada menu.</div>'}`; }
function nextCode(cat) {
  const pre = (cat || "X").trim()[0].toUpperCase();
  return pre + String(Math.max(0, ...S.products.filter(p => p.code.startsWith(pre)).map(p => parseInt(p.code.slice(1)) || 0)) + 1).padStart(2, "0");
}
function pform(code) {
  const p = code ? find(code) : { code: "", name: "", category: "Kopi", price: "", stock: "", size_value: "", size_unit: "ml", image: "", description: "", active: true };
  S.pimg = null; S.pcode = code || "";
  modal(`<button class="x" data-act="close" aria-label="Tutup">${I.x}</button><div class="sb"><h3 style="margin-bottom:12px">${code ? "Ubah menu" : "Menu baru"}</h3>
  <img class="pv" id="pv" src="${esc(p.image)}" alt="" ${p.image ? "" : "hidden"}>
  <label class="fld">Gambar (ambil foto atau pilih dari galeri)<input type="file" id="pf-file" accept="image/*"></label>
  <label class="fld">atau alamat gambar / nama file<input id="pf-img" value="${esc(p.image)}" placeholder="images/nama.jpg atau https://…"></label>
  <label class="fld">Nama menu<input id="pf-name" value="${esc(p.name)}"></label>
  <div class="two"><label class="fld">Kategori<input id="pf-cat" list="cats" value="${esc(p.category)}"><datalist id="cats">${[...new Set(S.products.map(x => x.category))].map(c => `<option value="${esc(c)}">`).join("")}</datalist></label>
  <label class="fld">Harga (Rp)<input id="pf-price" type="number" inputmode="numeric" min="0" value="${p.price}"></label></div>
  <div class="two"><label class="fld">Stok<input id="pf-stock" type="number" inputmode="numeric" min="0" value="${p.stock}"></label>
  <div class="two" style="gap:6px"><label class="fld">Ukuran<input id="pf-sv" type="number" inputmode="decimal" min="0" step="any" value="${p.size_value}"></label><label class="fld">Satuan<select id="pf-su">${["g", "kg", "ml", "L"].map(u => `<option ${u === p.size_unit ? "selected" : ""}>${u}</option>`).join("")}</select></label></div></div>
  <label class="fld">Deskripsi<textarea id="pf-desc" rows="2">${esc(p.description)}</textarea></label>
  <label class="fld" style="grid-auto-flow:column;justify-content:start;align-items:center;gap:10px"><input id="pf-on" type="checkbox" style="width:20px;height:20px" ${p.active ? "checked" : ""}>Tampilkan di menu pembeli</label>
  <button class="btn dark block" id="pf-save" data-act="psave">Simpan menu</button>${code ? `<button class="btn danger block" style="margin-top:8px" data-act="pdel">Hapus menu</button>` : ""}</div>`);
}
async function psave() {
  const g = id => $("#" + id).value.trim(), b = $("#pf-save");
  const p = { code: S.pcode, name: g("pf-name"), category: g("pf-cat"), price: +g("pf-price"), stock: Math.floor(+g("pf-stock")), size_value: +g("pf-sv"), size_unit: g("pf-su"), image: g("pf-img"), description: g("pf-desc"), active: $("#pf-on").checked };
  if (!p.name) return toast("Isi nama menu"); if (!p.category) return toast("Isi kategori");
  if (!(p.price > 0)) return toast("Harga harus lebih dari 0"); if (!(p.stock >= 0)) return toast("Stok tidak valid");
  if (!(p.size_value > 0)) return toast("Isi ukuran menu (g/kg/ml/L)"); if (!p.image && !S.pimg) return toast("Tambahkan gambar menu");
  b.disabled = true; b.textContent = "Menyimpan…";
  try {
    if (S.pimg) p.image = await DB.upload(S.pimg);
    if (!p.code) p.code = nextCode(p.category);
    S.products = await DB.saveProduct(p); closeModal(); sanitize(); badges(); R.admin(); toast("Menu disimpan");
  } catch (e) { toast(e.message); b.disabled = false; b.textContent = "Simpan menu"; }
}
function shrink(file, max = 640) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .78)); }; im.onerror = () => rej(new Error("Gambar tidak bisa dibaca")); im.src = r.result; };
    r.onerror = () => rej(new Error("File tidak bisa dibaca")); r.readAsDataURL(file);
  });
}
function admSettings() {
  const s = S.settings;
  $("#ab").innerHTML = `<section class="box"><h3>Informasi toko</h3>
  <label class="fld">Nama toko<input id="st-name" value="${esc(s.shopName)}"></label><label class="fld">Alamat toko<textarea id="st-addr" rows="2">${esc(s.address)}</textarea></label>
  <div class="two"><label class="fld">Telepon / WhatsApp<input id="st-phone" value="${esc(s.phone)}"></label><label class="fld">Biaya antar (Rp)<input id="st-fee" type="number" inputmode="numeric" min="0" value="${+s.deliveryFee || 0}"></label></div>
  <label class="fld">Jam buka<input id="st-hours" value="${esc(s.hours)}"></label><button class="btn dark block" data-act="ssave">Simpan informasi toko</button></section>
  <section class="box"><h3>Ganti PIN</h3><p class="note" style="margin-top:0">Kosongkan kolom yang tidak ingin diganti. PIN 4–6 angka.</p>
  <div class="two"><label class="fld">PIN pembeli baru<input id="pn-user" inputmode="numeric" maxlength="6" autocomplete="off"></label><label class="fld">PIN admin baru<input id="pn-admin" inputmode="numeric" maxlength="6" autocomplete="off"></label></div><button class="btn dark block" data-act="psetpin">Simpan PIN</button></section>
  <section class="box"><h3>Data</h3><p class="note" style="margin-top:0">${DB.remote ? "Terhubung ke Google Sheet." : "Mode lokal: data hanya tersimpan di browser ini. Isi SCRIPT_URL di config.js untuk memakai Google Sheet."}</p>
  <button class="btn ghost block" data-act="reload">Muat ulang data</button>${DB.remote ? "" : `<button class="btn danger block" style="margin-top:8px" data-act="resetlocal">Reset data lokal</button>`}</section>
  <button class="btn ghost block" data-act="lock">Kunci aplikasi</button>`;
}

/* ================= aksi & event ================= */
const A = {
  key: ({ v }) => { if (pin.length < 6) { pin += v; dots(); if (pin.length === 4 || pin.length === 6) tryPin(pin.length === 6); } },
  pback: () => { pin = pin.slice(0, -1); dots(); }, pclear: () => { pin = ""; dots(); lockMsg("Masukkan PIN untuk melanjutkan"); },
  pok: () => pin.length < 4 ? lockMsg("PIN minimal 4 angka", true) : tryPin(true),
  lock: lockApp, close: closeModal, tab: ({ t }) => go(t),
  cat: ({ v }) => { S.cat = v; grid(); },
  detail: ({ code }) => { S.det = { code, n: 1 }; detail(); },
  dq: ({ d }) => { const p = find(S.det.code); S.det.n = Math.max(1, Math.min(p.stock || 1, S.det.n + +d)); $(".sheet .qty span").textContent = S.det.n; $("[data-act=dadd]").textContent = `Tambah · ${rp(p.price * S.det.n)}`; },
  star: ({ v }) => { S.rate.stars = +v; $$("#rstars button").forEach((b, i) => b.classList.toggle("on", i < +v)); },
  rsend: async () => {
    const r = S.rate; if (!r || !r.no) return; if (!r.stars) return toast("Pilih jumlah bintang dulu");
    try { await sendRating(r.code, r.no, r.stars, $("#rc").value.trim()); const e = $(".rsum"); if (e) e.innerHTML = rSummary(r.code); loadReviews(r.code); toast("Terima kasih atas ulasanmu"); } catch (e) { toast(e.message); }
  },
  rq: async ({ code, no, v }) => { try { await sendRating(code, no, +v, ""); R.receipt(); toast("Terima kasih atas ratingmu"); } catch (e) { toast(e.message); } },
  dadd: () => { if (addCart(S.det.code, S.det.n)) { toast(`${find(S.det.code).name} ×${S.det.n} ditambahkan`); closeModal(); } },
  add: ({ code }) => { if (addCart(code, 1)) toast(`${find(code).name} ditambahkan`); },
  inc: ({ code }) => { addCart(code, 1); R.cart(); },
  dec: ({ code }) => { S.cart[code] > 1 ? S.cart[code]-- : delete S.cart[code]; saveCart(); R.cart(); },
  del: ({ code }) => { delete S.cart[code]; saveCart(); R.cart(); },
  clear: () => { S.cart = {}; saveCart(); R.cart(); },
  checkout: () => go("checkout"),
  mopen: async () => {
    const c = S.co;
    try { await MapPicker.open({ lat: c.lat, lng: c.lng, onPick: p => { c.lat = p.lat; c.lng = p.lng; if (p.place) c.place = p.place; c.manual = false; R.checkout(); if (!p.place) toast("Tulis alamat di kolom alamat"); } }); }
    catch (e) { c.manual = true; toast(e.message); R.checkout(); }
  },
  ctype: ({ v }) => { S.co.type = v; R.checkout(); },
  pm: ({ v }) => { S.co.method = v; R.checkout(); },
  cash: ({ v }) => { S.co.received = String(v); $("[data-f=received]").value = v; chg(); },
  pay,
  print: printReceipt,
  order: ({ no }) => { const o = (S.list || []).find(x => x.no === no); if (o) { S.rc = { o, back: "hist" }; go("receipt"); } },
  atab: ({ v }) => { S.adm = v; R.admin(); },

  reportapply: () => { if(syncReportFilters()) admReports(); },
  expenseadd: expenseForm,
  expensesave: async () => {
    const x={date:$("#ex-date").value,category:$("#ex-category").value,description:$("#ex-desc").value.trim(),amount:Number($("#ex-amount").value),method:$("#ex-method").value,note:$("#ex-note").value.trim()};
    if(!x.date||!x.description||!Number.isSafeInteger(x.amount)||x.amount<=0)return toast("Lengkapi tanggal, keterangan, dan nominal yang valid");
    try{S.expenses=await DB.saveExpense(x);closeModal();admReports();toast("Biaya operasional disimpan");}catch(e){toast(e.message);}
  },
  expensedelete: async ({id}) => {if(!confirm("Hapus catatan biaya ini?"))return;try{S.expenses=await DB.deleteExpense(id);admReports();toast("Biaya dihapus");}catch(e){toast(e.message);}},
  reportcsv: exportReportCSV,
  reportprint: printReport,

  restock: () => { S.adm = "produk"; R.admin(); },
  stk: async ({ code, d }) => {
    try { const n = await DB.adjustStock(code, +d); find(code).stock = n; $("#pr-" + code).outerHTML = prow(find(code)); badges(); if (n === 0) toast(`Stok ${find(code).name} habis`); }
    catch (e) { toast(e.message); }
  },
  pedit: ({ code }) => pform(code), psave,
  pdel: async () => {
    const p = find(S.pcode); if (!p || !confirm(`Hapus menu "${p.name}"?`)) return;
    try { S.products = await DB.deleteProduct(p.code); closeModal(); sanitize(); badges(); R.admin(); toast("Menu dihapus"); } catch (e) { toast(e.message); }
  },
  ssave: async () => {
    const g = id => $("#" + id).value.trim(); if (!g("st-name")) return toast("Isi nama toko");
    try { S.settings = await DB.saveSettings({ shopName: g("st-name"), address: g("st-addr"), phone: g("st-phone"), hours: g("st-hours"), deliveryFee: Math.max(0, +g("st-fee") || 0) }); toast("Informasi toko disimpan"); } catch (e) { toast(e.message); }
  },
  psetpin: async () => {
    const u = $("#pn-user").value.trim(), a = $("#pn-admin").value.trim();
    if (!u && !a) return toast("Isi PIN baru dulu");
    if ((u && !/^\d{4,6}$/.test(u)) || (a && !/^\d{4,6}$/.test(a))) return toast("PIN harus 4–6 angka");
    if (u && a && u === a) return toast("PIN pembeli dan admin harus berbeda");
    try { await DB.setPins({ userPin: u, adminPin: a }); if (a) DB.setAuth(a); $("#pn-user").value = $("#pn-admin").value = ""; toast("PIN disimpan"); } catch (e) { toast(e.message); }
  },
  reload: async () => { try { const d = await DB.init(); S.products = d.products; S.settings = d.settings; S.ratings = d.ratings || {}; S.orders = null; S.expenses = null; sanitize(); badges(); R.admin(); toast("Data dimuat ulang"); } catch (e) { toast(e.message); } },

  resetlocal: () => { if (confirm("Hapus semua data lokal (menu, transaksi, biaya, rating, PIN)?")) { DB.resetLocal(); location.reload(); } }
};
document.addEventListener("click", e => {
  if (e.target.id === "modal") return closeModal();
  const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
  const f = A[b.dataset.act]; f && f(b.dataset, b);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "q") { S.q = t.value; grid(); }
  else if (t.dataset.f) { if (t.dataset.f === "received") t.value = t.value.replace(/\D/g, ""); S.co[t.dataset.f] = t.value; t.closest(".fld")?.classList.remove("err"); if (t.dataset.f === "received") chg(); }
});
document.addEventListener("change", async e => {
  if (e.target.id === "rep-type") { S.reportType=e.target.value; admReports(); return; }
  if (e.target.id === "rep-week") { S.reportWeek=e.target.value; const r=weekRange(S.reportWeek); if(r){S.reportStart=r.start;S.reportEnd=r.end;} admReports(); return; }
  if (e.target.id === "rep-month") { const v=e.target.value; if(v){S.reportStart=v+"-01";const [y,m]=v.split("-").map(Number);S.reportEnd=dstr(new Date(y,m,0));} admReports(); return; }
  if (e.target.id !== "pf-file" || !e.target.files[0]) return;
  try { S.pimg = await shrink(e.target.files[0]); const v = $("#pv"); v.src = S.pimg; v.hidden = false; } catch (x) { toast(x.message); }
});
addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#modal").hidden) closeModal();
  if (!$("#lock").hidden && /^\d$/.test(e.key)) A.key({ v: e.key });
  else if (!$("#lock").hidden && e.key === "Backspace") A.pback();
  else if (!$("#lock").hidden && e.key === "Enter") A.pok();
});
addEventListener("resize", fit); fit();
let deferred = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; $("#install").hidden = false; });
$("#install").addEventListener("click", async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $("#install").hidden = true; });
addEventListener("appinstalled", () => $("#install").hidden = true);
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !(matchMedia("(display-mode: standalone)").matches || navigator.standalone)) $("#ioshint").hidden = false;
 addEventListener("online", netInfo); addEventListener("offline", netInfo);

/* ================= mulai ================= */
(async function boot() {
  drawPad(); tick(); setInterval(tick, 1000); netInfo(); batInfo();
  try {
    const d = await DB.init(); S.products = d.products; S.settings = d.settings; S.ratings = d.ratings || {}; $("#lkName").textContent = S.settings.shopName; sideInfo(S.settings); document.title = S.settings.shopName;
    const r = sessionStorage.getItem("vc_role"); if (r && (r !== "admin" || sessionStorage.getItem("vc_apin"))) { S.role = r; enter(); const g = new URLSearchParams(location.search).get("go"); if (["cart", "hist"].includes(g)) go(g); }
  } catch (e) { lockMsg("Data belum termuat: " + e.message, true); S.settings = { ...CONFIG.SHOP }; sideInfo(S.settings); }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
