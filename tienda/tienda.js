/* =========================================================
   Brasa Café — tienda de demostración
   Tienda (catálogo, ficha, carrito, pedido por WhatsApp)
   + Panel del dueño (productos, precios, pedidos, ajustes)
   Todo se guarda en localStorage del navegador.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  const money = (n) => fmt.format(Math.round(+n || 0));
  const K = { products: "brasa.products", store: "brasa.store", orders: "brasa.orders", cart: "brasa.cart", session: "brasa.session" };
  const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("No hay espacio para guardar. Usa fotos más pequeñas."); return false; } };
  const safeImg = (s) => (typeof s === "string" && /^data:image\/(png|jpe?g|webp|gif);base64,[\w+/=]+$/.test(s) ? s : "");
  const isPreview = new URLSearchParams(location.search).has("preview");
  if (isPreview) document.documentElement.classList.add("preview");

  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2400); }

  /* ---------- datos ---------- */
  const D = window.DEMO;
  const SITE = window.SITE || {};
  let store = load(K.store, null) || clone(D.tienda);
  let products = load(K.products, null) || clone(D.productos);
  let orders = load(K.orders, null) || sampleOrders();
  let cart = load(K.cart, []);
  const cats = D.categorias;

  function sampleOrders() {
    const names = ["Mariana López", "Diego Hernández", "Sofía Ramírez", "Luis Torres", "Ana Gómez", "Jorge Castillo", "Valeria Cruz"];
    const pick = [["chiapas", "500 g", 2], ["etiopia", "250 g", 1], ["prensa", "", 1], ["espresso", "1 kg", 1], ["kit", "", 1], ["veracruz", "250 g", 2], ["taza", "Turquesa", 3]];
    const st = ["Nuevo", "Nuevo", "Preparando", "Enviado", "Entregado", "Entregado", "Entregado"];
    const out = [];
    for (let i = 0; i < 7; i++) {
      const [id, v, q] = pick[i], p = D.productos.find((x) => x.id === id);
      const price = v && p.variantes.length ? p.variantes.find((x) => x.n === v).p : p.precio;
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(10 + i, 15 * i % 60);
      const sub = price * q, ship = sub >= D.tienda.envioGratisDesde ? 0 : D.tienda.costoEnvio;
      out.push({ num: "B-" + (1036 - i), fecha: d.getTime(), cliente: names[i], tel: "55 " + (1200 + i * 37) + " " + (4000 + i * 211), entrega: i % 3 ? "Envío a domicilio" : "Recoger en tienda", pago: i % 2 ? "Efectivo al recibir" : "Transferencia", items: [{ nombre: p.nombre, var: v, qty: q, precio: price }], subtotal: sub, envio: ship, total: sub + ship, estado: st[i], ejemplo: true });
    }
    return out;
  }

  const getP = (id) => products.find((p) => p.id === id);
  const minPrice = (p) => (p.variantes && p.variantes.length ? Math.min(...p.variantes.map((v) => v.p)) : p.precio);
  const waNumber = () => String(store.whatsapp || SITE.whatsapp || "").replace(/\D/g, "");

  /* ---------- ilustraciones ---------- */
  const tint = (c) => c + "24";
  function art(p, big) {
    const img = safeImg(p.img);
    if (img) return `<img src="${img}" alt="${esc(p.nombre)}" loading="lazy">`;
    const c = /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : "#1d1410";
    return p.icono ? tool(p.icono, c) : bag(c, p.nombre, p.origen, big);
  }
  function bag(c, name, origin, big) {
    const words = String(name).split(" "), l1 = esc(words.slice(0, 2).join(" ")), l2 = esc(words.slice(2).join(" "));
    return `<svg viewBox="0 0 200 260" role="img" aria-label="Bolsa de café ${esc(name)}">
      <path d="M30 40 L170 40 L182 246 Q100 258 18 246 Z" fill="${c}"/>
      <path d="M30 40 L170 40 L166 18 L34 18 Z" fill="${c}" opacity=".75"/>
      <path d="M34 18h132" stroke="#000" stroke-opacity=".25" stroke-width="3"/>
      <rect x="44" y="86" width="112" height="116" rx="10" fill="#faf6ef"/>
      <path d="M100 100c12 12 12 34 0 46-12-12-12-34 0-46z" fill="${c}"/><path d="M100 104c-3 12 3 26 0 38" stroke="#faf6ef" stroke-width="2.5" fill="none"/>
      <text x="100" y="168" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="15" fill="#1d1410">${l1}</text>
      ${l2 ? `<text x="100" y="186" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="15" fill="#1d1410">${l2}</text>` : ""}
      <text x="100" y="64" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="11" letter-spacing="2" fill="#faf6ef">BRASA</text>
      <path d="M30 40 L18 246" stroke="#000" stroke-opacity=".12" stroke-width="10"/>
    </svg>`;
  }
  function tool(kind, c) {
    const ink = "#1d1410", w = "#faf6ef";
    const s = {
      v60: `<path d="M40 70h120l-40 80H80z" fill="${c}"/><path d="M55 70h90" stroke="${ink}" stroke-width="6"/><rect x="70" y="150" width="60" height="12" rx="4" fill="${c}"/><path d="M160 82c22 0 22 30 0 34" stroke="${c}" stroke-width="10" fill="none"/><path d="M56 175h88l-8 50H64z" fill="${w}" stroke="${ink}" stroke-width="4"/><path d="M64 200h72v25H64z" fill="${ink}" opacity=".8"/>`,
      prensa: `<rect x="62" y="70" width="76" height="140" rx="10" fill="${w}" stroke="${ink}" stroke-width="5"/><rect x="66" y="130" width="68" height="76" rx="6" fill="${ink}" opacity=".85"/><path d="M58 70h84" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M100 30v40" stroke="${c}" stroke-width="7"/><circle cx="100" cy="28" r="9" fill="${c}"/><path d="M138 90c28 0 28 70 0 70" stroke="${c}" stroke-width="12" fill="none"/><path d="M62 210h76" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
      embolo: `<rect x="70" y="40" width="60" height="70" rx="6" fill="${c}"/><rect x="62" y="100" width="76" height="110" rx="8" fill="${w}" stroke="${ink}" stroke-width="5"/><rect x="66" y="150" width="68" height="56" rx="4" fill="${ink}" opacity=".85"/><path d="M48 212h104" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`,
      molino: `<rect x="66" y="96" width="68" height="120" rx="14" fill="${c}"/><rect x="66" y="128" width="68" height="10" fill="${ink}" opacity=".3"/><path d="M100 96V56h56" stroke="${ink}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="160" cy="56" r="14" fill="${ink}"/><rect x="88" y="80" width="24" height="18" rx="4" fill="${ink}"/>`,
      bascula: `<rect x="34" y="100" width="132" height="90" rx="16" fill="${c}"/><rect x="50" y="116" width="100" height="36" rx="8" fill="${ink}"/><text x="100" y="142" text-anchor="middle" font-family="Inter,monospace" font-weight="700" font-size="20" fill="#7CFFB2">18.0g</text><circle cx="78" cy="170" r="7" fill="${w}"/><circle cx="122" cy="170" r="7" fill="${w}"/>`,
      filtro: `<path d="M40 80h120l-34 110H74z" fill="${w}" stroke="${ink}" stroke-width="4"/><path d="M56 96h88l-30 96" fill="none" stroke="${c}" stroke-width="3" opacity=".6"/><path d="M52 64h120l-34 110" fill="none" stroke="${ink}" stroke-width="3" opacity=".3"/><rect x="58" y="140" width="84" height="22" rx="4" fill="${c}"/>`,
      taza: `<path d="M48 90h96v70a40 40 0 0 1-40 40h-16a40 40 0 0 1-40-40z" fill="${c}"/><path d="M144 104c32 0 32 50 0 50" stroke="${c}" stroke-width="12" fill="none"/><ellipse cx="96" cy="90" rx="48" ry="8" fill="${ink}"/><path d="M80 70c-8-12 8-18 0-30M110 70c-8-12 8-18 0-30" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`,
      kit: `<rect x="30" y="100" width="140" height="110" rx="10" fill="${c}"/><rect x="92" y="100" width="16" height="110" fill="${w}"/><rect x="30" y="140" width="140" height="14" fill="${w}"/><path d="M100 100c-30-40-60-10-30 0M100 100c30-40 60-10 30 0" fill="none" stroke="${w}" stroke-width="10" stroke-linecap="round"/>`
    }[kind] || "";
    return `<svg viewBox="0 0 200 240" role="img" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- portada ---------- */
  function renderHero() {
    const pick = products.filter((p) => !p.icono && p.visible).slice(0, 3);
    $("#heroArt").innerHTML = `<div class="disc"></div>` + pick.map((p) => `<div class="bag">${bag(p.color, p.nombre)}</div>`).join("") +
      [[8, 10, 20], [84, 6, -30], [90, 46, 15], [2, 52, 40]].map(([x, y, r]) => `<svg class="bean" viewBox="0 0 20 28" style="left:${x}%;top:${y}%;transform:rotate(${r}deg)"><ellipse cx="10" cy="14" rx="9" ry="13"/><path d="M10 2c-4 8 4 16 0 24" stroke="#f2b134" stroke-width="1.6" fill="none"/></svg>`).join("");
  }
  function applyColor() {
    const c = /^#[0-9a-f]{6}$/i.test(store.color || "") ? store.color : "#0f8b8d";
    document.documentElement.style.setProperty("--teal", c);
    document.documentElement.style.setProperty("--teal-d", c);
  }
  function renderStoreInfo() {
    applyColor();
    $("#shopName").textContent = store.nombre || "Brasa Café";
    $("#footName").textContent = store.nombre || "Brasa Café";
    $("#notice").textContent = store.aviso || "";
    $("#notice").hidden = !store.aviso;
    const ml = $("#makerLink"); if (ml && SITE.marca) ml.textContent = SITE.marca;
  }

  /* ---------- catálogo ---------- */
  let cat = "Todas";
  function renderChips() {
    $("#chips").innerHTML = ["Todas", ...cats].map((c) => `<button type="button" aria-pressed="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function renderGrid() {
    const q = $("#q").value.trim().toLowerCase(), sort = $("#sort").value;
    let list = products.filter((p) => p.visible && (cat === "Todas" || p.cat === cat) && (!q || [p.nombre, p.desc, p.notas, p.origen, p.cat].join(" ").toLowerCase().includes(q)));
    const by = { dest: (a, b) => (b.destacado - a.destacado) || (b.stock > 0) - (a.stock > 0), asc: (a, b) => minPrice(a) - minPrice(b), desc: (a, b) => minPrice(b) - minPrice(a), az: (a, b) => a.nombre.localeCompare(b.nombre) };
    list.sort(by[sort]);
    $("#catTitle").textContent = q ? `Resultados para “${$("#q").value.trim()}”` : cat === "Todas" ? "Todo el catálogo" : cat;
    $("#grid").innerHTML = list.map((p) => {
      const out = p.stock <= 0, sale = p.antes > minPrice(p);
      const tag = out ? '<span class="tag out">Agotado</span>' : sale ? '<span class="tag sale">Oferta</span>' : p.destacado ? '<span class="tag">Favorito</span>' : "";
      return `<button type="button" class="card-p" data-id="${esc(p.id)}" aria-label="${esc(p.nombre)}, ${esc(money(minPrice(p)))}">
        <div class="thumb" style="background:${tint(p.color || "#1d1410")}">${art(p)}${tag}</div>
        <div class="cp-body"><span class="cp-cat">${esc(p.cat)}</span><span class="cp-name">${esc(p.nombre)}</span>${p.notas ? `<span class="cp-notes">${esc(p.notas)}</span>` : ""}
        <div class="cp-foot"><span class="cp-price">${p.variantes?.length > 1 ? '<span style="font:500 13px Inter;color:var(--mut)">desde </span>' : ""}${esc(money(minPrice(p)))}${sale ? `<s>${esc(money(p.antes))}</s>` : ""}</span><span class="cp-add" aria-hidden="true">+</span></div></div>
      </button>`;
    }).join("");
    $("#none").hidden = list.length > 0;
  }
  $("#chips").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; renderChips(); renderGrid(); });
  $("#q").addEventListener("input", () => { renderGrid(); });
  $("#sort").addEventListener("change", renderGrid);
  $("#grid").addEventListener("click", (e) => { const c = e.target.closest("[data-id]"); if (c) openProduct(c.dataset.id); });
  $$("[data-cat-link]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); cat = a.dataset.catLink; renderChips(); renderGrid(); $("#catalogo").scrollIntoView({ behavior: "smooth" }); }));

  /* ---------- modales ---------- */
  let lastFocus = null;
  function openLayer(el) { lastFocus = document.activeElement; el.hidden = false; document.body.style.overflow = "hidden"; setTimeout(() => (el.querySelector("[data-close]") || el).focus(), 30); }
  function closeLayer(el) { el.hidden = true; if (!$$(".modal:not([hidden]),.drawer:not([hidden])").length) document.body.style.overflow = ""; lastFocus?.focus?.(); }
  $$(".modal,.drawer").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) closeLayer(m); }));
  addEventListener("keydown", (e) => { if (e.key === "Escape") { const open = $$(".modal:not([hidden]),.drawer:not([hidden])").pop(); if (open) closeLayer(open); } });

  /* ---------- ficha de producto ---------- */
  let cur = null, sel = { v: "", g: "", q: 1 };
  const GRIND = ["Grano entero", "Espresso", "Goteo / V60", "Prensa francesa"];
  function openProduct(id) {
    const p = getP(id); if (!p) return; cur = p;
    sel = { v: p.variantes?.[0]?.n || "", g: p.molienda ? GRIND[0] : "", q: 1 };
    $("#pmImg").style.background = tint(p.color || "#1d1410");
    $("#pmImg").innerHTML = art(p, true);
    $("#pmCat").textContent = p.cat; $("#pmName").textContent = p.nombre; $("#pmDesc").textContent = p.desc;
    $("#pmFacts").innerHTML = (p.origen ? `<dt>Origen</dt><dd>${esc(p.origen)}</dd>` : "") + (p.notas ? `<dt>Notas</dt><dd>${esc(p.notas)}</dd>` : "");
    $("#pmVar").innerHTML = p.variantes?.length ? `<p>Presentación</p><div class="pills">${p.variantes.map((v) => `<button type="button" data-v="${esc(v.n)}">${esc(v.n)}</button>`).join("")}</div>` : "";
    $("#pmGrind").innerHTML = p.molienda ? `<p>Molienda</p><div class="pills">${GRIND.map((g) => `<button type="button" data-g="${esc(g)}">${esc(g)}</button>`).join("")}</div>` : "";
    updProduct(); openLayer($("#pModal"));
  }
  function curPrice() { const v = cur.variantes?.find((x) => x.n === sel.v); return v ? v.p : cur.precio; }
  function updProduct() {
    $$("#pmVar [data-v]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === sel.v));
    $$("#pmGrind [data-g]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === sel.g));
    $("#pmPrice").textContent = money(curPrice());
    $("#pmOld").textContent = cur.antes > curPrice() && (!cur.variantes?.length || sel.v === cur.variantes[0].n) ? money(cur.antes) : "";
    $("#pmQty").textContent = sel.q;
    const out = cur.stock <= 0, st = $("#pmStock");
    st.textContent = out ? "Agotado por ahora. Vuelve pronto." : cur.stock <= 5 ? `¡Solo quedan ${cur.stock}!` : `${cur.stock} disponibles · Sale en 24 h`;
    st.className = "pm-stock" + (out || cur.stock <= 5 ? " low" : "");
    const add = $("#pmAdd"); add.disabled = out; add.textContent = out ? "Agotado" : `Agregar · ${money(curPrice() * sel.q)}`; add.style.opacity = out ? .5 : 1;
  }
  $("#pmVar").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { sel.v = b.dataset.v; updProduct(); } });
  $("#pmGrind").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) { sel.g = b.dataset.g; updProduct(); } });
  $("#pmMinus").onclick = () => { sel.q = Math.max(1, sel.q - 1); updProduct(); };
  $("#pmPlus").onclick = () => { sel.q = Math.min(Math.max(1, cur.stock), sel.q + 1); updProduct(); };
  $("#pmAdd").onclick = () => {
    const key = [cur.id, sel.v, sel.g].join("|"), it = cart.find((i) => i.key === key);
    if (it) it.qty += sel.q; else cart.push({ key, id: cur.id, v: sel.v, g: sel.g, qty: sel.q });
    save(K.cart, cart); renderCart(); closeLayer($("#pModal"));
    toast(`${cur.nombre} se agregó al carrito`);
    const cb = $("#cartBtn"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
  };

  /* ---------- carrito ---------- */
  function lines() {
    return cart.map((i) => { const p = getP(i.id); if (!p || !p.visible) return null; const v = p.variantes?.find((x) => x.n === i.v); return { ...i, p, price: v ? v.p : p.precio }; }).filter(Boolean);
  }
  function totals() {
    const L = lines(), sub = L.reduce((a, l) => a + l.price * l.qty, 0);
    const pickup = $("input[name=entrega]:checked")?.value === "Recoger en tienda";
    const ship = !L.length || pickup || sub >= store.envioGratisDesde ? 0 : +store.costoEnvio || 0;
    return { L, sub, ship, total: sub + ship, count: L.reduce((a, l) => a + l.qty, 0) };
  }
  function renderCart() {
    const T = totals();
    $("#cartCount").textContent = T.count;
    $("#cartItems").innerHTML = T.L.length ? T.L.map((l) => `
      <div class="item"><div class="ti" style="background:${tint(l.p.color || "#1d1410")}">${art(l.p)}</div>
      <div><h4>${esc(l.p.nombre)}</h4><small>${esc([l.v, l.g].filter(Boolean).join(" · "))}</small>
      <div class="item-row"><div class="qty"><button type="button" data-dec="${esc(l.key)}" aria-label="Quitar uno">−</button><output>${l.qty}</output><button type="button" data-inc="${esc(l.key)}" aria-label="Agregar uno">+</button></div><b>${esc(money(l.price * l.qty))}</b></div>
      <button type="button" class="rm" data-rm="${esc(l.key)}">Eliminar</button></div></div>`).join("")
      : `<div class="empty-cart"><svg viewBox="0 0 24 24"><path d="M5 7h14l-1.5 12h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><p>Tu carrito está vacío.</p><p class="small">Agrega un café para empezar.</p></div>`;
    const free = +store.envioGratisDesde || 0, left = Math.max(0, free - T.sub);
    $("#shipMeter").hidden = !T.L.length || !free;
    $("#shipFill").style.width = Math.min(100, (T.sub / (free || 1)) * 100) + "%";
    $("#shipText").textContent = left > 0 ? `Te faltan ${money(left)} para envío gratis` : "¡Tu pedido tiene envío gratis!";
    $("#sSub").textContent = money(T.sub); $("#sShip").textContent = T.ship ? money(T.ship) : "Gratis"; $("#sTotal").textContent = money(T.total);
    $("#toCheckout").disabled = !T.L.length; $("#toCheckout").style.opacity = T.L.length ? 1 : .5;
  }
  $("#cartItems").addEventListener("click", (e) => {
    const t = e.target.closest("[data-inc],[data-dec],[data-rm]"); if (!t) return;
    const key = t.dataset.inc || t.dataset.dec || t.dataset.rm, it = cart.find((i) => i.key === key); if (!it) return;
    if (t.dataset.inc) it.qty = Math.min(it.qty + 1, Math.max(1, getP(it.id)?.stock || 1));
    if (t.dataset.dec) it.qty--;
    if (t.dataset.rm || it.qty <= 0) cart = cart.filter((i) => i !== it);
    save(K.cart, cart); renderCart();
  });
  function cartStep(s) {
    $("#stepCart").hidden = s !== "cart"; $("#stepCheckout").hidden = s !== "co"; $("#stepDone").hidden = s !== "done";
    $("#cartFoot").hidden = s === "done"; $("#toCheckout").hidden = s !== "cart"; $("#sendOrder").hidden = s !== "co";
    $("#cartTitle").textContent = s === "co" ? "Finalizar pedido" : s === "done" ? "Pedido enviado" : "Tu carrito";
  }
  $("#cartBtn").onclick = () => { cartStep("cart"); renderCart(); openLayer($("#cart")); };
  $("#toCheckout").onclick = () => { cartStep("co"); renderCart(); $("#cName").focus(); };
  $("#backToCart").onclick = () => cartStep("cart");
  $$("input[name=entrega]").forEach((r) => r.addEventListener("change", () => { $("#addrWrap").hidden = r.value === "Recoger en tienda" && r.checked; renderCart(); }));
  $("#doneClose").onclick = () => closeLayer($("#cart"));
  $("#stepCheckout").addEventListener("submit", (e) => { e.preventDefault(); $("#sendOrder").click(); });
  $("#sendOrder").onclick = () => {
    const err = $("#coErr"), name = $("#cName").value.trim(), tel = $("#cPhone").value.trim();
    const entrega = $("input[name=entrega]:checked").value, pago = $("input[name=pago]:checked").value, addr = $("#cAddr").value.trim();
    if (!name) { err.textContent = "Escribe tu nombre."; $("#cName").focus(); return; }
    if (tel.replace(/\D/g, "").length < 10) { err.textContent = "Escribe un teléfono de 10 dígitos."; $("#cPhone").focus(); return; }
    if (entrega === "Envío a domicilio" && addr.length < 8) { err.textContent = "Escribe tu dirección completa."; $("#cAddr").focus(); return; }
    err.textContent = "";
    const T = totals(), num = "B-" + (1037 + orders.filter((o) => !o.ejemplo).length);
    const order = { num, fecha: Date.now(), cliente: name, tel, entrega, dir: entrega === "Envío a domicilio" ? addr : "", pago, notas: $("#cNotes").value.trim(), items: T.L.map((l) => ({ nombre: l.p.nombre, var: [l.v, l.g].filter(Boolean).join(" · "), qty: l.qty, precio: l.price })), subtotal: T.sub, envio: T.ship, total: T.total, estado: "Nuevo" };
    T.L.forEach((l) => { l.p.stock = Math.max(0, l.p.stock - l.qty); });
    orders.unshift(order); save(K.orders, orders); save(K.products, products);
    const msg = `*Nuevo pedido ${num}* — ${store.nombre}\n\n` + order.items.map((i) => `• ${i.qty} × ${i.nombre}${i.var ? " (" + i.var + ")" : ""} — ${money(i.precio * i.qty)}`).join("\n") +
      `\n\nSubtotal: ${money(T.sub)}\nEnvío: ${T.ship ? money(T.ship) : "Gratis"}\n*Total: ${money(T.total)}*\n\n👤 ${name}\n📞 ${tel}\n🚚 ${entrega}${order.dir ? "\n📍 " + order.dir : ""}\n💳 ${pago}${order.notas ? "\n📝 " + order.notas : ""}`;
    const url = "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(msg);
    $("#doneNum").textContent = num; $("#doneWa").href = url;
    cart = []; save(K.cart, cart); renderCart(); renderGrid(); cartStep("done");
    window.open(url, "_blank", "noopener");
  };

  /* =========================================================
     PANEL DEL DUEÑO
     ========================================================= */
  const DEMO_USER = { email: "demo@brasa.cafe", pass: "demo1234" };
  const logged = () => { try { return sessionStorage.getItem(K.session) === "1"; } catch (e) { return false; } };
  function route() {
    const admin = location.hash === "#admin";
    $$(".modal:not([hidden]),.drawer:not([hidden])").forEach((m) => { m.hidden = true; });
    document.body.style.overflow = "";
    $("#shop").hidden = admin; $("#demoBar").hidden = admin; $("#admin").hidden = !admin;
    applyColor();
    if (admin) { $("#login").hidden = logged(); $("#app").hidden = !logged(); if (logged()) renderAdmin(); document.title = "Panel · " + (store.nombre || "Brasa Café"); }
    else { document.title = (store.nombre || "Brasa Café") + " · Tienda en línea (demostración)"; renderStoreInfo(); renderHero(); renderChips(); renderGrid(); renderCart(); }
    if (location.hash === "" || location.hash === "#") scrollTo(0, 0);
  }
  addEventListener("hashchange", route);

  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = $("#lEmail").value.trim().toLowerCase() === DEMO_USER.email && $("#lPass").value === DEMO_USER.pass;
    if (!ok) { $("#lErr").textContent = "Correo o contraseña incorrectos."; return; }
    try { sessionStorage.setItem(K.session, "1"); } catch (e) {}
    $("#lErr").textContent = ""; route();
  });
  $("#logout").onclick = () => { try { sessionStorage.removeItem(K.session); } catch (e) {} route(); };

  let tab = "inicio";
  $("#sideNav").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; renderAdmin(); } });
  function renderAdmin() {
    $$("#sideNav [data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    $$(".tab").forEach((t) => (t.hidden = t.id !== "t-" + tab));
    const n = orders.filter((o) => o.estado === "Nuevo").length; $("#newOrders").textContent = n || "";
    ({ inicio: renderDash, productos: renderTable, pedidos: renderOrders, ajustes: renderSettings })[tab]();
  }

  /* Inicio */
  function renderDash() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = [...Array(7)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); return d; });
    const byDay = days.map((d) => orders.filter((o) => { const x = new Date(o.fecha); x.setHours(0, 0, 0, 0); return x.getTime() === d.getTime(); }).reduce((a, o) => a + o.total, 0));
    const week = byDay.reduce((a, b) => a + b, 0), cnt = orders.filter((o) => o.fecha >= days[0].getTime()).length;
    const avg = cnt ? week / cnt : 0, low = products.filter((p) => p.stock <= 5);
    $("#kpis").innerHTML = [
      ["Ventas de la semana", money(week), true], ["Pedidos", cnt], ["Ticket promedio", money(avg)], ["Productos activos", products.filter((p) => p.visible).length]
    ].map(([l, v, hi]) => `<div class="kpi${hi ? " hi" : ""}"><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join("");
    const max = Math.max(...byDay, 1), dn = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    $("#chart").innerHTML = days.map((d, i) => `<div class="col${i === 6 ? " today" : ""}"><span class="v">${byDay[i] ? esc(money(byDay[i])) : ""}</span><i style="height:${(byDay[i] / max) * 78}%"></i><small>${i === 6 ? "Hoy" : dn[d.getDay()]}</small></div>`).join("");
    const al = [];
    if (n()) al.push(`<li>Tienes <b>${n()}</b> pedido(s) nuevo(s) por preparar.</li>`);
    low.forEach((p) => al.push(`<li class="warn">${p.stock <= 0 ? "Agotado" : "Quedan " + p.stock}: <b>${esc(p.nombre)}</b></li>`));
    if (orders.some((o) => o.ejemplo)) al.push(`<li>Los pedidos marcados como ejemplo son datos de muestra.</li>`);
    $("#alerts").innerHTML = al.join("") || "<li>Todo en orden.</li>";
    function n() { return orders.filter((o) => o.estado === "Nuevo").length; }
  }

  /* Productos */
  $("#acat").innerHTML = ["Todas las categorías", ...cats].map((c, i) => `<option value="${i ? esc(c) : ""}">${esc(c)}</option>`).join("");
  $("#aq").addEventListener("input", renderTable); $("#acat").addEventListener("change", renderTable);
  function renderTable() {
    const q = $("#aq").value.trim().toLowerCase(), c = $("#acat").value;
    const list = products.filter((p) => (!c || p.cat === c) && (!q || p.nombre.toLowerCase().includes(q)));
    $("#ptable tbody").innerHTML = list.map((p) => `<tr data-id="${esc(p.id)}">
      <td><div class="pcell"><div class="ti" style="background:${tint(p.color || "#1d1410")}">${art(p)}</div><div><b>${esc(p.nombre)}</b><small>${esc(p.cat)}${p.variantes?.length > 1 ? " · " + p.variantes.length + " presentaciones" : ""}</small></div></div></td>
      <td data-l="Precio"><input class="inl" type="number" min="0" step="1" inputmode="numeric" data-f="precio" value="${esc(p.precio)}" aria-label="Precio de ${esc(p.nombre)}"></td>
      <td data-l="Existencias"><input class="inl${p.stock <= 0 ? " zero" : ""}" type="number" min="0" step="1" inputmode="numeric" data-f="stock" value="${esc(p.stock)}" aria-label="Existencias de ${esc(p.nombre)}"></td>
      <td data-l="Visible"><label class="sw"><input type="checkbox" data-f="visible" ${p.visible ? "checked" : ""} aria-label="Visible en la tienda"><span></span></label></td>
      <td><button type="button" class="edit-btn" data-edit>Editar</button></td></tr>`).join("") || `<tr><td colspan="5" class="muted">Sin resultados.</td></tr>`;
  }
  $("#ptable").addEventListener("change", (e) => {
    const inp = e.target.closest("[data-f]"); if (!inp) return;
    const p = getP(inp.closest("tr").dataset.id), f = inp.dataset.f;
    if (f === "visible") p.visible = inp.checked;
    else { const v = Math.max(0, Math.round(+inp.value || 0)); inp.value = v; p[f] = v; if (f === "precio" && p.variantes?.length) p.variantes[0].p = v; if (f === "stock") inp.classList.toggle("zero", v <= 0); }
    if (save(K.products, products)) { inp.classList.add("saved"); setTimeout(() => inp.classList.remove("saved"), 900); toast("Cambio guardado"); }
  });
  $("#ptable").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".inl")) e.target.blur(); });
  $("#ptable").addEventListener("click", (e) => { if (e.target.closest("[data-edit]")) openEditor(e.target.closest("tr").dataset.id); });
  $("#addProd").onclick = () => openEditor(null);

  /* Editor */
  let editing = null, draftImg = "";
  $("#eCat").innerHTML = cats.map((c) => `<option>${esc(c)}</option>`).join("");
  function prevArt() { const tmp = { ...(editing || { color: "#0f8b8d" }), nombre: $("#eName").value || "Nuevo", img: draftImg }; $("#ePrev").style.background = tint(tmp.color || "#0f8b8d"); $("#ePrev").innerHTML = art(tmp); }
  function openEditor(id) {
    editing = id ? getP(id) : null; draftImg = editing?.img || "";
    const p = editing || { nombre: "", precio: "", antes: "", stock: 10, cat: cats[0], desc: "", origen: "", notas: "", variantes: [], visible: true, destacado: false, molienda: false };
    $("#eTitle").textContent = editing ? "Editar producto" : "Nuevo producto";
    $("#eName").value = p.nombre; $("#ePrice").value = p.precio; $("#eOld").value = p.antes || ""; $("#eStock").value = p.stock;
    $("#eCat").value = p.cat; $("#eDesc").value = p.desc; $("#eOrigin").value = p.origen || ""; $("#eNotes").value = p.notas || "";
    $("#eVars").value = (p.variantes || []).map((v) => `${v.n} = ${v.p}`).join("\n");
    $("#eVisible").checked = p.visible; $("#eFeat").checked = p.destacado; $("#eGrind").checked = p.molienda;
    $("#eDel").hidden = !editing; $("#eDel").textContent = "Eliminar"; delete $("#eDel").dataset.sure; $("#eErr").textContent = "";
    prevArt(); openLayer($("#eModal"));
  }
  $("#eName").addEventListener("input", () => { if (!draftImg) prevArt(); });
  $("#eFile").addEventListener("change", () => {
    const f = $("#eFile").files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { $("#eErr").textContent = "Elige una imagen."; return; }
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const max = 700, s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      draftImg = c.toDataURL("image/jpeg", 0.82); URL.revokeObjectURL(url); prevArt(); $("#eFile").value = "";
    };
    im.onerror = () => { $("#eErr").textContent = "No se pudo leer la imagen."; };
    im.src = url;
  });
  $("#eNoImg").onclick = () => { draftImg = ""; prevArt(); };
  $("#eForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#eName").value.trim(), price = Math.round(+$("#ePrice").value);
    if (!name) { $("#eErr").textContent = "Escribe el nombre del producto."; $("#eName").focus(); return; }
    if (!(price >= 0) || $("#ePrice").value === "") { $("#eErr").textContent = "Escribe un precio válido."; $("#ePrice").focus(); return; }
    const vars = $("#eVars").value.split("\n").map((l) => l.split("=")).filter((a) => a.length === 2 && a[0].trim() && +a[1] >= 0).map(([n, p]) => ({ n: n.trim().slice(0, 30), p: Math.round(+p) }));
    const palette = ["#0f8b8d", "#c2410c", "#7c3aed", "#db2777", "#4d7c0f", "#f2b134", "#1d1410"];
    const p = editing || { id: "p" + Date.now().toString(36), color: palette[products.length % palette.length] };
    Object.assign(p, { nombre: name.slice(0, 60), precio: vars.length ? vars[0].p : price, antes: Math.round(+$("#eOld").value) || 0, stock: Math.max(0, Math.round(+$("#eStock").value) || 0), cat: $("#eCat").value, desc: $("#eDesc").value.trim(), origen: $("#eOrigin").value.trim(), notas: $("#eNotes").value.trim(), variantes: vars, visible: $("#eVisible").checked, destacado: $("#eFeat").checked, molienda: $("#eGrind").checked, img: draftImg });
    if (!vars.length && editing) p.precio = price;
    if (!editing) { if (!draftImg) p.icono = ""; products.unshift(p); }
    if (save(K.products, products)) { closeLayer($("#eModal")); renderAdmin(); toast(editing ? "Producto actualizado" : "Producto creado"); }
  });
  $("#eDel").onclick = () => {
    const b = $("#eDel"); if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Toca otra vez para eliminar"; return; }
    products = products.filter((p) => p !== editing); cart = cart.filter((i) => i.id !== editing.id);
    save(K.products, products); save(K.cart, cart); closeLayer($("#eModal")); renderAdmin(); toast("Producto eliminado");
  };

  /* Pedidos */
  const STATES = ["Nuevo", "Preparando", "Enviado", "Entregado", "Cancelado"];
  function renderOrders() {
    $("#orders").innerHTML = orders.length ? orders.map((o, i) => `<article class="order">
      <div class="order-top"><b>${esc(o.num)}</b><span class="st ${esc(o.estado)}">${esc(o.estado)}</span>${o.ejemplo ? '<span class="st">Ejemplo</span>' : ""}<span class="when">${esc(new Date(o.fecha).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }))}</span>
      <select data-o="${i}" aria-label="Estado del pedido ${esc(o.num)}">${STATES.map((s) => `<option${s === o.estado ? " selected" : ""}>${s}</option>`).join("")}</select></div>
      <ul>${o.items.map((it) => `<li>${it.qty} × ${esc(it.nombre)}${it.var ? " (" + esc(it.var) + ")" : ""} — ${esc(money(it.precio * it.qty))}</li>`).join("")}</ul>
      <div class="order-foot"><span>${esc(o.cliente)} · ${esc(o.tel)} · ${esc(o.entrega)} · ${esc(o.pago)}</span><b>${esc(money(o.total))}</b></div>
      ${o.dir ? `<p class="muted small">📍 ${esc(o.dir)}</p>` : ""}${o.notas ? `<p class="muted small">📝 ${esc(o.notas)}</p>` : ""}
    </article>`).join("") : `<div class="empty-box">Todavía no hay pedidos. Haz uno desde la tienda para verlo aquí.</div>`;
  }
  $("#orders").addEventListener("change", (e) => { const s = e.target.closest("[data-o]"); if (!s) return; orders[+s.dataset.o].estado = s.value; save(K.orders, orders); renderAdmin(); toast("Estado actualizado"); });

  /* Ajustes */
  function renderSettings() { $("#sName").value = store.nombre || ""; $("#sNotice").value = store.aviso || ""; $("#sFree").value = store.envioGratisDesde ?? ""; $("#sShipCost").value = store.costoEnvio ?? ""; $("#sWa").value = store.whatsapp || ""; $("#sColor").value = /^#[0-9a-f]{6}$/i.test(store.color || "") ? store.color : "#0f8b8d"; $("#setMsg").textContent = ""; }
  $("#setForm").addEventListener("submit", (e) => {
    e.preventDefault();
    store = { nombre: $("#sName").value.trim() || "Brasa Café", aviso: $("#sNotice").value.trim(), envioGratisDesde: Math.max(0, Math.round(+$("#sFree").value) || 0), costoEnvio: Math.max(0, Math.round(+$("#sShipCost").value) || 0), whatsapp: $("#sWa").value.replace(/\D/g, ""), color: $("#sColor").value };
    applyColor();
    if (save(K.store, store)) { $("#setMsg").textContent = "Guardado. Ya se ve en la tienda."; toast("Ajustes guardados"); }
  });
  $("#resetDemo").onclick = function () {
    if (!this.dataset.sure) { this.dataset.sure = "1"; this.textContent = "Toca otra vez para confirmar"; return; }
    [K.products, K.store, K.orders, K.cart].forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });
    store = clone(D.tienda); products = clone(D.productos); orders = sampleOrders(); cart = [];
    delete this.dataset.sure; this.textContent = "Restablecer demo"; tab = "inicio"; renderAdmin(); toast("Demo restablecida");
  };

  /* Sincroniza entre pestañas abiertas */
  addEventListener("storage", (e) => {
    if (!Object.values(K).includes(e.key)) return;
    store = load(K.store, null) || clone(D.tienda); products = load(K.products, null) || clone(D.productos); orders = load(K.orders, null) || sampleOrders(); cart = load(K.cart, []);
    route();
  });

  route();
})();
