/* =========================================================
   Olivo · página de presentación + panel de control (demo)
   ========================================================= */
(function () {
  "use strict";
  const { esc, clone, load, save, toast, money, safeImg, safeColor, waNum, resizeImage, FONTS, applyLook, session } = Kit;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const K = { data: "olivo.data", msgs: "olivo.msgs", ses: "olivo.session" };
  const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

  const DEF = {
    nombre: "Olivo", tipo: "Estudio de yoga",
    eslogan: "Respira. Muévete. Vuelve a ti.",
    intro: "Clases de yoga para todos los niveles en grupos pequeños, con maestras certificadas y un ambiente cálido. Tu primera clase es de cortesía.",
    sobreTitulo: "Un espacio tranquilo en medio de la ciudad",
    sobre: "Abrimos Olivo para que tengas un lugar donde bajar el ritmo. Nuestros grupos son de máximo doce personas, así cada clase se adapta a ti.\n\nPracticamos yoga con respeto por tu cuerpo, sin prisas y sin competir.",
    direccion: "Av. Álvaro Obregón 120, Roma Norte, CDMX",
    whatsapp: "", instagram: "@olivo.yoga",
    color: "#50613a", fuente: "elegante", portada: "",
    clases: [
      { n: "Hatha suave", d: "Posturas lentas y respiración consciente. Ideal para empezar.", p: 180, m: 60 },
      { n: "Vinyasa", d: "Secuencias fluidas que unen movimiento y respiración.", p: 200, m: 60 },
      { n: "Yin y meditación", d: "Posturas largas y quietas para soltar tensión profunda.", p: 200, m: 75 },
      { n: "Paquete 8 clases", d: "Úsalo en cualquier clase durante un mes.", p: 1290, m: 0 }
    ],
    horario: [
      { a: true, h: "7:00 – 21:00" }, { a: true, h: "7:00 – 21:00" }, { a: true, h: "7:00 – 21:00" },
      { a: true, h: "7:00 – 21:00" }, { a: true, h: "7:00 – 20:00" }, { a: true, h: "9:00 – 14:00" }, { a: false, h: "" }
    ]
  };
  const SAMPLE_MSGS = [
    { f: Date.now() - 3600e3 * 3, nom: "Paula Méndez", tel: "55 4821 3390", msg: "Hola, ¿la clase de Hatha suave sirve si nunca he hecho yoga?", leido: false, ej: true },
    { f: Date.now() - 3600e3 * 27, nom: "Ricardo Salas", tel: "55 1904 7722", msg: "¿Tienen estacionamiento cerca? Me interesa el paquete de 8 clases.", leido: true, ej: true }
  ];

  let D = Object.assign(clone(DEF), load(K.data, {}));
  let msgs = load(K.msgs, null) || clone(SAMPLE_MSGS);

  /* ---------- Ilustración de portada ---------- */
  const art = (c) => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1600" height="900" fill="${c}"/>
    <circle cx="1150" cy="330" r="190" fill="#fff" opacity=".14"/>
    <circle cx="1150" cy="330" r="120" fill="#fff" opacity=".12"/>
    <path d="M0 640 C300 560 520 600 800 640 S1300 700 1600 600 V900 H0Z" fill="#000" opacity=".12"/>
    <path d="M0 720 C360 660 640 720 900 740 S1380 760 1600 700 V900 H0Z" fill="#000" opacity=".16"/>
    <g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round">
      <path d="M1320 120 C1250 260 1210 380 1180 560"/>
    </g>
    <g fill="#fff" opacity=".42">
      ${[[1300, 170, -40], [1278, 230, 30], [1258, 290, -35], [1240, 350, 32], [1222, 410, -30], [1206, 470, 28]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="46" transform="rotate(${r} ${x} ${y})"/>`).join("")}
    </g></svg>`;

  /* ---------- Página ---------- */
  function renderSite() {
    applyLook(safeColor(D.color, DEF.color), D.fuente);
    document.title = `${D.nombre} · ${D.tipo} (demostración)`;
    $$("[data-t]").forEach((el) => { el.textContent = D[el.dataset.t] ?? ""; });
    const img = safeImg(D.portada), hi = $("#heroImg");
    if (img) { hi.innerHTML = ""; hi.style.backgroundImage = `url("${img}")`; } else { hi.style.backgroundImage = "none"; hi.innerHTML = art(safeColor(D.color, DEF.color)); }
    const n = waNum(D.whatsapp), wa = "https://wa.me/" + n + "?text=" + encodeURIComponent(`Hola ${D.nombre}, quiero agendar una clase.`);
    $$("[data-wa]").forEach((a) => (a.href = wa));
    const loc = n.replace(/^52(1)?/, ""); $("#waTxt").textContent = loc.length === 10 ? `${loc.slice(0, 2)} ${loc.slice(2, 6)} ${loc.slice(6)}` : n;
    $("#datos").innerHTML = `<li><b>12</b><span>personas máximo por grupo</span></li><li><b>${D.clases.length}</b><span>tipos de clase</span></li><li><b>${D.horario.filter((h) => h.a).length}</b><span>días a la semana</span></li>`;
    $("#clasesList").innerHTML = D.clases.map((c) => `<article class="clase"><h3>${esc(c.n)}</h3><p>${esc(c.d)}</p><div class="pie-c"><span class="pr">${esc(money(c.p))}</span><span class="du">${c.m ? esc(c.m) + " min" : ""}</span></div></article>`).join("");
    const today = (new Date().getDay() + 6) % 7;
    $("#horario tbody").innerHTML = DIAS.map((d, i) => { const h = D.horario[i] || {}; return `<tr class="${i === today ? "hoy" : ""} ${h.a ? "" : "cerrado"}"><td>${d}${i === today ? " · hoy" : ""}</td><td>${h.a ? esc(h.h) : "Cerrado"}</td></tr>`; }).join("");
  }

  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = $("#fNom").value.trim(), ok = $("#fOk");
    if (!nom) { ok.textContent = "Escribe tu nombre."; $("#fNom").focus(); return; }
    const m = { f: Date.now(), nom, tel: $("#fTel").value.trim(), msg: $("#fMsg").value.trim(), leido: false };
    msgs.unshift(m); save(K.msgs, msgs);
    ok.textContent = "¡Gracias! Te responderemos muy pronto. (En esta demo el mensaje llega al panel de control.)";
    e.target.reset();
  });

  /* ---------- Panel ---------- */
  let tab = "mensajes";
  function route() {
    const adm = location.hash === "#admin";
    $("#site").hidden = adm; $("#kbar").hidden = adm; $("#admin").hidden = !adm;
    if (adm) { const on = session.on(K.ses); $("#login").hidden = on; $("#app").hidden = !on; if (on) renderAdmin(); }
    renderSite();
    if (!location.hash || location.hash === "#") scrollTo(0, 0);
  }
  addEventListener("hashchange", route);
  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("#lEmail").value.trim().toLowerCase() !== "demo@olivo.mx" || $("#lPass").value !== "demo1234") { $("#lErr").textContent = "Correo o contraseña incorrectos."; return; }
    session.set(K.ses, true); $("#lErr").textContent = ""; route();
  });
  $("#logout").onclick = () => { session.set(K.ses, false); route(); };
  $("#nav").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; renderAdmin(); } });

  function renderAdmin() {
    $$("#nav [data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    $$("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== tab));
    $$("[data-saved]").forEach((s) => (s.textContent = ""));
    $("#nNew").textContent = msgs.filter((m) => !m.leido).length || "";
    ({ mensajes: paneMsgs, contenido: paneText, clases: paneClases, horario: paneHorario, diseno: paneDiseno })[tab]();
  }

  function paneMsgs() {
    $("#msgs").innerHTML = msgs.length ? msgs.map((m, i) => `<article class="k-row">
      <div class="k-row-top"><b>${esc(m.nom)}</b>${m.leido ? "" : '<span class="k-tag new">Nuevo</span>'}${m.ej ? '<span class="k-tag">Ejemplo</span>' : ""}<span class="k-mut k-sm" style="margin-left:auto">${esc(new Date(m.f).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }))}</span></div>
      <p style="margin:0">${esc(m.msg) || '<span class="k-mut">Sin mensaje</span>'}</p>
      <div class="k-row-top"><span class="k-mut k-sm">${esc(m.tel)}</span><span style="margin-left:auto;display:flex;gap:8px">${m.tel ? `<a class="k-b k-b2" target="_blank" rel="noopener" href="https://wa.me/52${esc(m.tel.replace(/\D/g, "").slice(-10))}">Responder</a>` : ""}<button class="k-b k-b2" type="button" data-read="${i}">${m.leido ? "Marcar no leído" : "Marcar leído"}</button><button class="k-x" type="button" data-del="${i}" aria-label="Borrar mensaje">×</button></span></div>
    </article>`).join("") : '<div class="k-empty">Aún no tienes mensajes. Los que te envíen desde el formulario aparecen aquí.</div>';
  }
  $("#msgs").addEventListener("click", (e) => {
    const r = e.target.closest("[data-read]"), d = e.target.closest("[data-del]");
    if (r) msgs[+r.dataset.read].leido = !msgs[+r.dataset.read].leido;
    if (d) msgs.splice(+d.dataset.del, 1);
    if (r || d) { save(K.msgs, msgs); renderAdmin(); }
  });

  /* Textos */
  const F = $("#pContenido");
  function paneText() { ["nombre", "tipo", "eslogan", "intro", "sobreTitulo", "sobre", "direccion", "whatsapp", "instagram"].forEach((k) => { F.elements[k].value = D[k] || ""; }); }
  F.addEventListener("submit", (e) => {
    e.preventDefault();
    ["nombre", "tipo", "eslogan", "intro", "sobreTitulo", "sobre", "direccion", "instagram"].forEach((k) => { D[k] = F.elements[k].value.trim(); });
    D.nombre = D.nombre || DEF.nombre; D.whatsapp = F.elements.whatsapp.value.replace(/\D/g, "");
    commit(F);
  });

  /* Clases */
  function paneClases() {
    $("#clasesEd").innerHTML = D.clases.map((c, i) => `<div class="k-svc" data-i="${i}">
      <label class="k-lbl">Nombre<input class="k-in" data-f="n" value="${esc(c.n)}" maxlength="40"></label>
      <label class="k-lbl">Precio ($)<input class="k-in" data-f="p" type="number" min="0" step="1" inputmode="numeric" value="${esc(c.p)}"></label>
      <label class="k-lbl">Minutos<input class="k-in" data-f="m" type="number" min="0" step="5" inputmode="numeric" value="${esc(c.m)}"></label>
      <button class="k-x" type="button" data-rm="${i}" aria-label="Quitar ${esc(c.n)}">×</button>
      <label class="k-lbl k-span">Descripción<input class="k-in" data-f="d" value="${esc(c.d)}" maxlength="140"></label>
    </div>`).join("") || '<p class="k-mut">No hay clases. Agrega la primera.</p>';
  }
  const readClases = () => $$("#clasesEd .k-svc").map((r) => ({ n: r.querySelector('[data-f="n"]').value.trim() || "Clase", d: r.querySelector('[data-f="d"]').value.trim(), p: Math.max(0, Math.round(+r.querySelector('[data-f="p"]').value) || 0), m: Math.max(0, Math.round(+r.querySelector('[data-f="m"]').value) || 0) }));
  $("#addClase").onclick = () => { D.clases = readClases(); D.clases.push({ n: "Nueva clase", d: "", p: 0, m: 60 }); paneClases(); const ins = $$("#clasesEd .k-svc input"); ins[ins.length - 4]?.focus(); ins[ins.length - 4]?.select(); };
  $("#clasesEd").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) { D.clases = readClases(); D.clases.splice(+b.dataset.rm, 1); paneClases(); } });
  $("#pClases").addEventListener("submit", (e) => { e.preventDefault(); D.clases = readClases(); commit(e.target); });

  /* Horarios */
  function paneHorario() {
    $("#horarioEd").innerHTML = DIAS.map((d, i) => { const h = D.horario[i] || { a: false, h: "" }; return `<div class="k-day" data-i="${i}"><label class="k-chk"><input type="checkbox" data-f="a" ${h.a ? "checked" : ""}> ${d}</label><input class="k-in" data-f="h" value="${esc(h.h)}" placeholder="Ej.: 9:00 – 18:00" maxlength="40" ${h.a ? "" : "disabled"} aria-label="Horario del ${d}"><span class="k-mut k-sm">${h.a ? "Abierto" : "Cerrado"}</span></div>`; }).join("");
  }
  $("#horarioEd").addEventListener("change", (e) => { if (e.target.dataset.f === "a") { const row = e.target.closest(".k-day"); row.querySelector('[data-f="h"]').disabled = !e.target.checked; row.lastElementChild.textContent = e.target.checked ? "Abierto" : "Cerrado"; } });
  $("#pHorario").addEventListener("submit", (e) => { e.preventDefault(); D.horario = $$("#horarioEd .k-day").map((r) => ({ a: r.querySelector('[data-f="a"]').checked, h: r.querySelector('[data-f="h"]').value.trim() })); commit(e.target); });

  /* Diseño */
  const COLORS = ["#50613a", "#8a5a44", "#2f5d62", "#6b4e7a", "#b5485d", "#1d1f1a"];
  function paneDiseno() {
    const cur = safeColor(D.color, DEF.color);
    $("#swatches").innerHTML = COLORS.map((c) => `<button type="button" class="k-sw" style="background:${c}" data-c="${c}" aria-label="Color ${c}" aria-pressed="${c === cur}"></button>`).join("") + `<label class="k-sm k-mut" style="display:flex;align-items:center;gap:8px">Otro<input type="color" class="k-color" id="colorIn" value="${cur}"></label>`;
    $("#fonts").innerHTML = Object.entries(FONTS).map(([k, f]) => `<button type="button" class="k-font" data-font="${k}" aria-pressed="${k === (D.fuente || "elegante")}"><span style="font-family:${f.css};font-weight:${f.w}">${esc(D.nombre)}</span><small>${f.n}</small></button>`).join("");
    const img = safeImg(D.portada), p = $("#coverPrev");
    p.style.backgroundImage = img ? `url("${img}")` : "none"; p.textContent = img ? "" : "Ilustración";
  }
  const setLook = (k, v) => { D[k] = v; if (save(K.data, D)) { renderSite(); paneDiseno(); toast("Diseño actualizado"); } };
  $("#swatches").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) setLook("color", b.dataset.c); });
  $("#swatches").addEventListener("change", (e) => { if (e.target.id === "colorIn") setLook("color", e.target.value); });
  $("#fonts").addEventListener("click", (e) => { const b = e.target.closest("[data-font]"); if (b) setLook("fuente", b.dataset.font); });
  $("#coverFile").addEventListener("change", async (e) => {
    try { const url = await resizeImage(e.target.files[0]); setLook("portada", url); } catch (err) { toast(err.message); }
    e.target.value = "";
  });
  $("#coverDel").onclick = () => setLook("portada", "");

  function commit(form) {
    if (save(K.data, D)) { renderSite(); const s = form.querySelector("[data-saved]"); if (s) s.textContent = "Guardado · ya se ve en tu página"; toast("Cambios guardados"); }
  }
  $("#reset").onclick = function () {
    if (!this.dataset.sure) { this.dataset.sure = "1"; this.textContent = "Toca otra vez para confirmar"; return; }
    try { localStorage.removeItem(K.data); localStorage.removeItem(K.msgs); } catch (e) {}
    D = clone(DEF); msgs = clone(SAMPLE_MSGS); delete this.dataset.sure; this.textContent = "Restablecer demo";
    tab = "mensajes"; renderAdmin(); renderSite(); toast("Demo restablecida");
  };
  addEventListener("storage", (e) => { if (e.key === K.data || e.key === K.msgs) { D = Object.assign(clone(DEF), load(K.data, {})); msgs = load(K.msgs, null) || clone(SAMPLE_MSGS); route(); } });

  route();
})();
