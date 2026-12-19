/* Página de inicio: precios desde config.js y tema claro/oscuro */
(function () {
  const S = window.SITE || {};
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: S.moneda || "MXN", maximumFractionDigits: 0 }).format(n);
  const meses = S.meses || 12;

  /* Datos de cada ejemplo */
  (S.paquetes || []).forEach((p, i) => {
    const art = document.querySelector(`.ej[data-i="${i}"]`); if (!art) return;
    const set = (k, v) => { const el = art.querySelector(`[data-k="${k}"]`); if (el && v != null) el.textContent = v; };
    set("nombre", p.nombre); set("ejemplo", p.ejemplo);
    if (p.mensual) set("precio", money(p.mensual));
  });
  document.getElementById("meses").textContent = meses;

  /* Búsqueda y filtros del catálogo */
  const tarjetas = $$(".ej");
  let categoriaActiva = "todas";
  const buscar = document.getElementById("buscar");
  const sinResultados = document.getElementById("sin-resultados");
  const filtrar = () => {
    const termino = buscar.value.trim().toLocaleLowerCase("es");
    let visibles = 0;
    tarjetas.forEach((tarjeta) => {
      const coincideCategoria = categoriaActiva === "todas" || tarjeta.dataset.categoria === categoriaActiva;
      const coincideTexto = tarjeta.textContent.toLocaleLowerCase("es").includes(termino);
      tarjeta.hidden = !(coincideCategoria && coincideTexto);
      if (!tarjeta.hidden) visibles++;
    });
    sinResultados.hidden = visibles > 0;
  };
  buscar.addEventListener("input", filtrar);
  $$(".filtro").forEach((boton) => boton.addEventListener("click", () => {
    categoriaActiva = boton.dataset.filtro;
    $$(".filtro").forEach((otro) => {
      const activo = otro === boton;
      otro.classList.toggle("activo", activo);
      otro.setAttribute("aria-pressed", String(activo));
    });
    filtrar();
  }));

  /* Resumen del plan y condiciones */
  const dialogo = document.getElementById("dialogo-pagos");
  $$(".ver-pagos").forEach((boton) => boton.addEventListener("click", () => {
    const plan = S.paquetes?.[Number(boton.dataset.pagos)];
    if (!plan) return;
    document.getElementById("pago-nombre").textContent = plan.nombre;
    document.getElementById("pago-cuotas").textContent = `${meses} pagos mensuales de ${money(plan.mensual)}`;
    document.getElementById("pago-total").textContent = `Total: ${money(plan.mensual * meses)}`;
    dialogo.showModal();
  }));

  /* Tema claro / oscuro (misma llave que Formulador) */
  document.getElementById("tema").addEventListener("click", () => {
    const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("ddl-theme", t); } catch (e) {}
  });

})();
