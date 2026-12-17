/* Lógica de la página de presentación. Los datos vienen de config.js */
(function () {
  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: S.moneda || "MXN", maximumFractionDigits: 0 }).format(n);
  const wa = (text) => "https://wa.me/" + (S.whatsapp || "") + (text ? "?text=" + encodeURIComponent(text) : "");

  /* Textos de configuración */
  $$("[data-site]").forEach((el) => { const v = S[el.dataset.site]; if (v) el.textContent = v; });
  if (S.marca) document.title = S.marca + " · Páginas web y tiendas en línea";
  $("#year").textContent = new Date().getFullYear();

  /* Contacto */
  const tel = (S.whatsapp || "").replace(/^52(1)?/, "");
  const nice = tel.length === 10 ? `${tel.slice(0, 2)} ${tel.slice(2, 6)} ${tel.slice(6)}` : S.whatsapp;
  const waA = $("#waText"); waA.href = wa("Hola, vi tu página y me interesa una cotización."); waA.textContent = nice || "—"; waA.target = "_blank"; waA.rel = "noopener";
  const mailA = $("#mailText"); mailA.href = "mailto:" + (S.correo || ""); mailA.textContent = S.correo || "—";
  const fl = $("#waFloat"); fl.href = wa("Hola, me interesa una página web."); fl.target = "_blank"; fl.rel = "noopener";

  /* Paquetes */
  const paquetes = S.paquetes || [];
  $("#plans").innerHTML = paquetes.map((p) => `
    <article class="plan${p.destacado ? " star" : ""}">
      ${p.destacado ? '<span class="badge">El más pedido</span>' : ""}
      <h3>${esc(p.nombre)}</h3>
      <p class="ideal">${esc(p.ideal)}</p>
      <div class="price">${p.desde ? "<small>desde</small>" : ""}${esc(money(p.precio))}</div>
      <p class="when">Entrega en ${esc(p.entrega)}</p>
      <ul>${p.incluye.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <a class="btn" target="_blank" rel="noopener" href="${esc(wa(`Hola, me interesa el paquete "${p.nombre}". ¿Me das más información?`))}">Quiero este paquete</a>
    </article>`).join("");
  if (S.mantenimiento) $("#maint").innerHTML = `¿Ya tienes página? <b>${esc(S.mantenimiento.nombre)}</b> desde <b>${esc(money(S.mantenimiento.precio))}</b> al mes.`;

  const sel = $("#fTipo");
  sel.innerHTML = [...paquetes.map((p) => p.nombre), S.mantenimiento?.nombre, "Todavía no lo sé"].filter(Boolean).map((n) => `<option>${esc(n)}</option>`).join("");
  const pre = paquetes.find((p) => p.destacado); if (pre) sel.value = pre.nombre;

  /* Formulario → WhatsApp */
  $("#leadForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#formMsg"), nombre = $("#fNombre").value.trim();
    if (!nombre) { msg.className = "form-msg err"; msg.textContent = "Escribe tu nombre para continuar."; $("#fNombre").focus(); return; }
    const negocio = $("#fNegocio").value.trim(), detalle = $("#fMsg").value.trim();
    const text = `Hola, soy ${nombre}${negocio ? " de " + negocio : ""}.\nMe interesa: ${sel.value}.${detalle ? "\n\n" + detalle : ""}`;
    msg.className = "form-msg"; msg.textContent = "Abriendo WhatsApp con tu mensaje listo para enviar…";
    window.open(wa(text), "_blank", "noopener");
  });

  /* Menú móvil */
  const btn = $("#menuBtn"), nav = $("#nav");
  btn.addEventListener("click", () => { const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
  $$("a", nav).forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }));

  /* Encabezado con borde al bajar */
  const top = $(".top");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Escala de la computadora y el celular de la portada */
  [[".laptop .screen iframe", 1280], [".phone .screen iframe", 390]].forEach(([sel, base]) => {
    const f = $(sel); if (!f) return;
    const fit = () => { const box = f.parentElement, s = box.clientWidth / base; f.style.transform = `scale(${s})`; f.style.height = box.clientHeight / s + "px"; };
    new ResizeObserver(fit).observe(f.parentElement); fit();
  });

  /* Aparición suave */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = $$(".svc, .steps li, .plan, .faq details, .shot, .sec-head");
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }
})();
