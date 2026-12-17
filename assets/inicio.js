/* Página de inicio: precios desde config.js, tema y vistas previas */
(function () {
  const S = window.SITE || {};
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: S.moneda || "MXN", maximumFractionDigits: 0 }).format(n);

  /* Datos de cada ejemplo */
  (S.paquetes || []).forEach((p, i) => {
    const art = document.querySelector(`.ej[data-i="${i}"]`); if (!art) return;
    const set = (k, v) => { const el = art.querySelector(`[data-k="${k}"]`); if (el && v != null) el.textContent = v; };
    set("nombre", p.nombre); set("ejemplo", p.ejemplo); set("resumen", p.resumen); set("entrega", p.entrega);
    set("precio", money(p.precio));
    const ul = art.querySelector('[data-k="incluye"]');
    if (ul) { ul.textContent = ""; (p.incluye || []).forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }); }
  });

  const an = document.getElementById("anio"); if (an) an.textContent = new Date().getFullYear();

  /* WhatsApp */
  if (S.whatsapp) {
    const tel = S.whatsapp.replace(/^52(1)?/, "");
    document.getElementById("wa").href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Hola, vi sus páginas de ejemplo y me interesa una.");
    if (tel.length === 10) document.getElementById("tel").textContent = `${tel.slice(0, 2)} ${tel.slice(2, 6)} ${tel.slice(6)}`;
  }

  /* Tema claro / oscuro (misma llave que Formulador) */
  document.getElementById("tema").addEventListener("click", () => {
    const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("ddl-theme", t); } catch (e) {}
  });

  /* Escala de las vistas previas */
  $$(".vista iframe").forEach((f) => {
    const fit = () => { const box = f.parentElement, s = box.clientWidth / 1280; f.style.transform = `scale(${s})`; f.style.height = box.clientHeight / s + "px"; };
    new ResizeObserver(fit).observe(f.parentElement); fit();
  });

  /* Aparición suave */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = $$(".ej, .cierre");
    els.forEach((el) => el.classList.add("rev"));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    els.forEach((el) => io.observe(el));
  }
})();
