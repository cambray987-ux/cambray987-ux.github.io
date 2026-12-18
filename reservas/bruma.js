/* =========================================================
   Bruma · sitio con reservas en línea + panel de control (demo)
   ========================================================= */
(function () {
  "use strict";
  const { esc, clone, load, save, toast, money, safeImg, safeColor, waNum, resizeImage, FONTS, applyLook, session } = Kit;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const K = { data: "bruma.data", bk: "bruma.bookings", ses: "bruma.session" };
  const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const DCORTO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  /* ---------- fechas (siempre locales) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const dow = (d) => (d.getDay() + 6) % 7; // lunes = 0
  const toMin = (h) => { const [a, b] = String(h).split(":").map(Number); return a * 60 + (b || 0); };
  const toHH = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const nice = (s) => parse(s).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  const DEF = {
    nombre: "Bruma", tipo: "Spa urbano",
    eslogan: "Una pausa para ti, a dos clics.",
    intro: "Masajes, faciales y rituales de descanso en el corazón de la ciudad. Reserva en línea, elige tu horario y solo llega a relajarte.",
    direccion: "Calle Durango 205, Roma Norte, CDMX",
    whatsapp: "", color: "#3d5a6c", fuente: "moderna", portada: "",
    servicios: [
      { id: "s1", n: "Masaje relajante", d: "Aceites tibios y presión suave para soltar el estrés.", p: 850, m: 60 },
      { id: "s2", n: "Masaje de tejido profundo", d: "Para espalda y cuello con tensión acumulada.", p: 990, m: 60 },
      { id: "s3", n: "Facial hidratante", d: "Limpieza, exfoliación y mascarilla según tu piel.", p: 780, m: 50 },
      { id: "s4", n: "Ritual Bruma", d: "Masaje, facial y té de la casa. Nuestra experiencia completa.", p: 1650, m: 120 }
    ],
    horario: [
      { a: true, i: "10:00", f: "20:00" }, { a: true, i: "10:00", f: "20:00" }, { a: true, i: "10:00", f: "20:00" },
      { a: true, i: "10:00", f: "20:00" }, { a: true, i: "10:00", f: "21:00" }, { a: true, i: "09:00", f: "18:00" }, { a: false, i: "10:00", f: "16:00" }
    ],
    intervalo: 30, capacidad: 2, bloqueados: []
  };
  function sampleBookings() {
    const t = new Date(), out = [], names = ["Daniela Ortiz", "Fernanda Ruiz", "Andrés Vega", "Lucía Paredes", "Carmen Silva", "Tomás Herrera"];
    const plan = [[0, "11:00", "s1", "Confirmada"], [0, "13:30", "s3", "Confirmada"], [0, "17:00", "s4", "Pendiente"], [1, "12:00", "s2", "Confirmada"], [2, "16:00", "s1", "Pendiente"], [-1, "18:00", "s3", "Completada"]];
    plan.forEach(([dd, h, s, st], i) => {
      let d = addDays(t, dd); while (!DEF.horario[dow(d)].a) d = addDays(d, 1);
      out.push({ id: "e" + i, sid: s, fecha: ymd(d), hora: h, nom: names[i], tel: "55 " + (2100 + i * 413) + " " + (3300 + i * 97), notas: "", estado: st, creada: Date.now() - i * 36e5, ej: true });
    });
    return out;
  }

  let D = Object.assign(clone(DEF), load(K.data, {}));
  let B = load(K.bk, null) || sampleBookings();
  const svc = (id) => D.servicios.find((s) => s.id === id);

  /* ---------- disponibilidad ---------- */
  function isOpen(dateStr) { const h = D.horario[dow(parse(dateStr))]; return !!(h && h.a) && !D.bloqueados.includes(dateStr); }
  function slots(dateStr, dur) {
    if (!isOpen(dateStr)) return [];
    const h = D.horario[dow(parse(dateStr))], ini = toMin(h.i), fin = toMin(h.f), step = +D.intervalo || 30, cap = Math.max(1, +D.capacidad || 1);
    const now = new Date(), isToday = dateStr === ymd(now), nowMin = now.getHours() * 60 + now.getMinutes() + 30;
    const taken = B.filter((b) => b.fecha === dateStr && b.estado !== "Cancelada").map((b) => { const s = toMin(b.hora); return [s, s + (svc(b.sid)?.m || 60)]; });
    const out = [];
    for (let m = ini; m + dur <= fin; m += step) {
      const busy = taken.filter(([a, z]) => a < m + dur && m < z).length;
      out.push({ h: toHH(m), ok: busy < cap && !(isToday && m < nowMin) });
    }
    return out;
  }

  /* ---------- ilustración ---------- */
  const art = (c) => `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="800" height="1000" fill="${c}"/>
    <circle cx="400" cy="380" r="230" fill="#fff" opacity=".08"/><circle cx="400" cy="380" r="150" fill="#fff" opacity=".08"/>
    <g fill="#fff" opacity=".9"><ellipse cx="300" cy="760" rx="120" ry="58" opacity=".2"/><ellipse cx="420" cy="720" rx="92" ry="48" opacity=".28"/><ellipse cx="520" cy="770" rx="78" ry="40" opacity=".22"/></g>
    <g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round">
      <path d="M340 520c-20-40 20-70 0-110s20-70 0-110"/><path d="M400 500c-20-40 20-70 0-110s20-70 0-110"/><path d="M460 520c-20-40 20-70 0-110s20-70 0-110"/>
    </g>
    <path d="M0 880 C200 840 600 840 800 880 V1000 H0Z" fill="#000" opacity=".15"/></svg>`;

  /* ---------- página ---------- */
  function renderSite() {
    const col = safeColor(D.color, DEF.color);
    applyLook(col, D.fuente);
    document.title = `${D.nombre} · ${D.tipo} (demostración)`;
    $$("[data-t]").forEach((el) => { el.textContent = D[el.dataset.t] ?? ""; });
    const img = safeImg(D.portada), hi = $("#heroImg");
    if (img) { hi.innerHTML = ""; hi.style.backgroundImage = `url("${img}")`; } else { hi.style.backgroundImage = "none"; hi.innerHTML = art(col); }
    const n = waNum(D.whatsapp);
    $$("[data-wa]").forEach((a) => (a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(`Hola ${D.nombre}, tengo una pregunta.`)));
    $("#svcs").innerHTML = D.servicios.map((s) => `<article class="svc"><h3>${esc(s.n)}</h3><p>${esc(s.d)}</p><div class="meta"><span><span class="pr">${esc(money(s.p))}</span> <span class="du">· ${esc(s.m)} min</span></span><button class="btn btn-o" type="button" data-book="${esc(s.id)}">Reservar</button></div></article>`).join("");
    const today = dow(new Date());
    $("#horario tbody").innerHTML = DIAS.map((d, i) => { const h = D.horario[i]; return `<tr class="${i === today ? "hoy" : ""}"><td>${d}${i === today ? " · hoy" : ""}</td><td>${h.a ? esc(h.i) + " – " + esc(h.f) : "Cerrado"}</td></tr>`; }).join("");
    // disponibilidad de hoy
    const first = D.servicios[0], t = ymd(new Date());
    const libres = first ? slots(t, first.m).filter((s) => s.ok).length : 0;
    $("#dispHoy").textContent = !isOpen(t) ? "Hoy estamos cerrados · reserva para mañana" : libres ? `Hoy quedan ${libres} horarios disponibles` : "Hoy ya no hay lugares · reserva para mañana";
    renderBooking();
  }

  /* ---------- reserva ---------- */
  let st = { p: 1, sid: "", fecha: "", hora: "" };
  function renderBooking() {
    $$("[data-p]").forEach((el) => (el.hidden = +el.dataset.p !== st.p));
    $$(".pasos li").forEach((li) => li.classList.toggle("on", +li.dataset.s <= Math.min(st.p, 3)));
    $(".pasos").hidden = st.p === 4;
    if (st.p === 1) {
      $("#bSvc").innerHTML = D.servicios.map((s) => `<button type="button" class="opt" role="radio" aria-checked="${s.id === st.sid}" data-sid="${esc(s.id)}"><b>${esc(s.n)}</b><span>${esc(s.m)} min · ${esc(money(s.p))}</span></button>`).join("");
    }
    if (st.p === 2) {
      const s = svc(st.sid); if (!s) { st.p = 1; return renderBooking(); }
      $("#bSel1").innerHTML = `<b>${esc(s.n)}</b> · ${esc(s.m)} min · ${esc(money(s.p))}`;
      const days = [...Array(21)].map((_, i) => ymd(addDays(new Date(), i)));
      if (!st.fecha || !days.includes(st.fecha) || !slots(st.fecha, s.m).some((x) => x.ok)) st.fecha = days.find((d) => slots(d, s.m).some((x) => x.ok)) || "";
      $("#bDias").innerHTML = days.map((d) => { const dt = parse(d), ok = slots(d, s.m).some((x) => x.ok); return `<button type="button" class="dia" data-d="${d}" aria-pressed="${d === st.fecha}" ${ok ? "" : "disabled"} aria-label="${esc(nice(d))}"><small>${d === ymd(new Date()) ? "Hoy" : DCORTO[dow(dt)]}</small><b>${dt.getDate()}</b></button>`; }).join("");
      const list = st.fecha ? slots(st.fecha, s.m) : [];
      $("#bHoras").innerHTML = list.length ? list.map((x) => `<button type="button" class="hora" data-h="${x.h}" ${x.ok ? "" : "disabled"}>${x.h}</button>`).join("") : '<p class="vacio">No hay horarios en los próximos días.</p>';
      $("#bDias [aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    if (st.p === 3) {
      const s = svc(st.sid);
      $("#bRes").innerHTML = `<b>${esc(s.n)}</b><span>${esc(nice(st.fecha))} · ${esc(st.hora)} h · ${esc(s.m)} min</span><span>Total a pagar en el spa: ${esc(money(s.p))}</span>`;
    }
  }
  const go = (p) => { st.p = p; renderBooking(); $("#booking").scrollIntoView({ behavior: "smooth", block: "start" }); };
  $("#bSvc").addEventListener("click", (e) => { const b = e.target.closest("[data-sid]"); if (b) { st.sid = b.dataset.sid; go(2); } });
  $("#svcs").addEventListener("click", (e) => { const b = e.target.closest("[data-book]"); if (b) { st.sid = b.dataset.book; go(2); } });
  $("#bDias").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (b && !b.disabled) { st.fecha = b.dataset.d; renderBooking(); } });
  $("#bHoras").addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (b && !b.disabled) { st.hora = b.dataset.h; go(3); setTimeout(() => $("#bNom").focus(), 300); } });
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.go)));
  $("#bForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = $("#bNom").value.trim(), tel = $("#bTel").value.trim(), err = $("#bErr");
    if (!nom) { err.textContent = "Escribe tu nombre."; $("#bNom").focus(); return; }
    if (tel.replace(/\D/g, "").length < 10) { err.textContent = "Escribe un teléfono de 10 dígitos."; $("#bTel").focus(); return; }
    const s = svc(st.sid);
    if (!slots(st.fecha, s.m).some((x) => x.h === st.hora && x.ok)) { err.textContent = "Ese horario se acaba de ocupar. Elige otro."; st.p = 2; renderBooking(); return; }
    err.textContent = "";
    const b = { id: "r" + Date.now().toString(36), sid: s.id, fecha: st.fecha, hora: st.hora, nom, tel, notas: $("#bNotas").value.trim(), estado: "Pendiente", creada: Date.now() };
    B.push(b); save(K.bk, B);
    $("#okTxt").textContent = `${nom}, te esperamos el ${nice(b.fecha)} a las ${b.hora} h para tu ${s.n.toLowerCase()}. Llega 10 minutos antes.`;
    $("#okWa").href = "https://wa.me/" + waNum(D.whatsapp) + "?text=" + encodeURIComponent(`Hola ${D.nombre}, acabo de reservar:\n${s.n}\n${nice(b.fecha)} a las ${b.hora} h\nA nombre de ${nom} (${tel})`);
    $("#bForm").reset(); st.p = 4; renderBooking(); renderSite();
  });
  $("#okOtra").onclick = () => { st = { p: 1, sid: "", fecha: "", hora: "" }; renderBooking(); };

  /* =================== PANEL =================== */
  let tab = "agenda", day = ymd(new Date());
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
    if ($("#lEmail").value.trim().toLowerCase() !== "demo@bruma.spa" || $("#lPass").value !== "demo1234") { $("#lErr").textContent = "Correo o contraseña incorrectos."; return; }
    session.set(K.ses, true); $("#lErr").textContent = ""; route();
  });
  $("#logout").onclick = () => { session.set(K.ses, false); route(); };
  $("#nav").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; renderAdmin(); } });

  function renderAdmin() {
    $$("#nav [data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    $$("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== tab));
    $$("[data-saved]").forEach((s) => (s.textContent = ""));
    $("#nNew").textContent = B.filter((b) => b.estado === "Pendiente").length || "";
    ({ agenda: paneAgenda, servicios: paneSvc, horario: paneHor, textos: paneTxt, diseno: paneDiseno })[tab]();
  }

  /* Agenda */
  const ST = ["Pendiente", "Confirmada", "Completada", "Cancelada"];
  const stCls = { Pendiente: "new", Confirmada: "ok", Completada: "done", Cancelada: "no" };
  function paneAgenda() {
    const t = new Date(), today = ymd(t), mon = addDays(t, -dow(t)), wk = [...Array(7)].map((_, i) => ymd(addDays(mon, i)));
    const act = B.filter((b) => b.estado !== "Cancelada");
    const hoy = act.filter((b) => b.fecha === today), sem = act.filter((b) => wk.includes(b.fecha));
    const ing = sem.reduce((a, b) => a + (svc(b.sid)?.p || 0), 0), pend = B.filter((b) => b.estado === "Pendiente").length;
    $("#kpis").innerHTML = [["Citas hoy", hoy.length, true], ["Citas esta semana", sem.length], ["Ingresos de la semana", money(ing)], ["Por confirmar", pend]].map(([l, v, hi]) => `<div class="k-kpi${hi ? " hi" : ""}"><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join("");
    $("#dPick").value = day;
    const list = B.filter((b) => b.fecha === day).sort((a, b) => a.hora.localeCompare(b.hora));
    const closed = !isOpen(day);
    $("#dList").innerHTML = `<p class="k-mut k-sm" style="margin:0">${esc(nice(day))}${closed ? " · cerrado" : ""}</p>` + (list.length ? list.map((b) => { const s = svc(b.sid); return `<div class="k-row bk"><div class="t">${esc(b.hora)}<small>${esc(s?.m || "")} min</small></div>
      <div><b>${esc(b.nom)}</b> <span class="k-tag ${stCls[b.estado] || ""}">${esc(b.estado)}</span>${b.ej ? ' <span class="k-tag">Ejemplo</span>' : ""}<div class="k-mut k-sm">${esc(s?.n || "Servicio eliminado")} · ${esc(money(s?.p || 0))} · ${esc(b.tel)}${b.notas ? " · " + esc(b.notas) : ""}</div></div>
      <div style="display:flex;gap:8px;align-items:center"><select data-st="${esc(b.id)}" aria-label="Estado de la cita de ${esc(b.nom)}">${ST.map((x) => `<option${x === b.estado ? " selected" : ""}>${x}</option>`).join("")}</select><a class="k-b k-b2" target="_blank" rel="noopener" href="https://wa.me/52${esc(b.tel.replace(/\D/g, "").slice(-10))}?text=${encodeURIComponent(`Hola ${b.nom}, te confirmamos tu cita en ${D.nombre} el ${nice(b.fecha)} a las ${b.hora} h.`)}">WhatsApp</a></div></div>`; }).join("")
      : `<div class="k-empty">${closed ? "Este día está cerrado." : "Sin citas este día."}</div>`);
  }
  $("#dList").addEventListener("change", (e) => { const s = e.target.closest("[data-st]"); if (!s) return; const b = B.find((x) => x.id === s.dataset.st); b.estado = s.value; save(K.bk, B); renderAdmin(); renderSite(); toast("Cita actualizada"); });
  $("#dPick").addEventListener("change", (e) => { if (e.target.value) { day = e.target.value; paneAgenda(); } });
  $("#dPrev").onclick = () => { day = ymd(addDays(parse(day), -1)); paneAgenda(); };
  $("#dNext").onclick = () => { day = ymd(addDays(parse(day), 1)); paneAgenda(); };
  $("#dHoy").onclick = () => { day = ymd(new Date()); paneAgenda(); };

  /* Servicios */
  function paneSvc() {
    $("#svcEd").innerHTML = D.servicios.map((s, i) => `<div class="k-svc" data-id="${esc(s.id)}">
      <label class="k-lbl">Nombre<input class="k-in" data-f="n" value="${esc(s.n)}" maxlength="40"></label>
      <label class="k-lbl">Precio ($)<input class="k-in" data-f="p" type="number" min="0" step="1" inputmode="numeric" value="${esc(s.p)}"></label>
      <label class="k-lbl">Minutos<input class="k-in" data-f="m" type="number" min="15" step="5" inputmode="numeric" value="${esc(s.m)}"></label>
      <button class="k-x" type="button" data-rm="${i}" aria-label="Quitar ${esc(s.n)}">×</button>
      <label class="k-lbl k-span">Descripción<input class="k-in" data-f="d" value="${esc(s.d)}" maxlength="140"></label></div>`).join("") || '<p class="k-mut">No hay servicios. Agrega el primero.</p>';
  }
  const readSvc = () => $$("#svcEd .k-svc").map((r) => ({ id: r.dataset.id, n: r.querySelector('[data-f="n"]').value.trim() || "Servicio", d: r.querySelector('[data-f="d"]').value.trim(), p: Math.max(0, Math.round(+r.querySelector('[data-f="p"]').value) || 0), m: Math.max(15, Math.round(+r.querySelector('[data-f="m"]').value) || 60) }));
  $("#addSvc").onclick = () => { D.servicios = readSvc(); D.servicios.push({ id: "s" + Date.now().toString(36), n: "Nuevo servicio", d: "", p: 0, m: 60 }); paneSvc(); const ins = $$("#svcEd .k-svc"); ins[ins.length - 1].querySelector("input").select(); };
  $("#svcEd").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) { D.servicios = readSvc(); D.servicios.splice(+b.dataset.rm, 1); paneSvc(); } });
  $("#pSvc").addEventListener("submit", (e) => { e.preventDefault(); D.servicios = readSvc(); commit(e.target); });

  /* Horario */
  function paneHor() {
    $("#horEd").innerHTML = DIAS.map((d, i) => { const h = D.horario[i]; return `<div class="k-day" data-i="${i}"><label class="k-chk"><input type="checkbox" data-f="a" ${h.a ? "checked" : ""}> ${d}</label><input class="k-in" type="time" data-f="i" value="${esc(h.i)}" ${h.a ? "" : "disabled"} aria-label="Abre el ${d}"><input class="k-in" type="time" data-f="f" value="${esc(h.f)}" ${h.a ? "" : "disabled"} aria-label="Cierra el ${d}"></div>`; }).join("");
    $("#hInt").value = String(D.intervalo); $("#hCap").value = D.capacidad; renderBlk();
  }
  function renderBlk() { $("#blkList").innerHTML = D.bloqueados.length ? D.bloqueados.sort().map((d, i) => `<span class="chip">${esc(nice(d))}<button type="button" data-unb="${i}" aria-label="Quitar">×</button></span>`).join("") : '<span class="k-mut k-sm">No hay días cerrados.</span>'; }
  $("#horEd").addEventListener("change", (e) => { if (e.target.dataset.f === "a") $$('input[type=time]', e.target.closest(".k-day")).forEach((x) => (x.disabled = !e.target.checked)); });
  $("#blkAdd").onclick = () => { const v = $("#blkIn").value; if (!v) return toast("Elige una fecha"); if (!D.bloqueados.includes(v)) D.bloqueados.push(v); renderBlk(); $("#blkIn").value = ""; };
  $("#blkList").addEventListener("click", (e) => { const b = e.target.closest("[data-unb]"); if (b) { D.bloqueados.splice(+b.dataset.unb, 1); renderBlk(); } });
  $("#pHor").addEventListener("submit", (e) => {
    e.preventDefault();
    const rows = $$("#horEd .k-day").map((r) => ({ a: r.querySelector('[data-f="a"]').checked, i: r.querySelector('[data-f="i"]').value || "10:00", f: r.querySelector('[data-f="f"]').value || "18:00" }));
    if (rows.some((r) => r.a && toMin(r.f) <= toMin(r.i))) { toast("La hora de cierre debe ser después de la de apertura"); return; }
    D.horario = rows; D.intervalo = +$("#hInt").value; D.capacidad = Math.min(10, Math.max(1, Math.round(+$("#hCap").value) || 1));
    commit(e.target);
  });

  /* Textos */
  const F = $("#pTxt"), TK = ["nombre", "tipo", "eslogan", "intro", "direccion", "whatsapp"];
  function paneTxt() { TK.forEach((k) => (F.elements[k].value = D[k] || "")); }
  F.addEventListener("submit", (e) => { e.preventDefault(); TK.forEach((k) => (D[k] = F.elements[k].value.trim())); D.nombre = D.nombre || DEF.nombre; D.whatsapp = D.whatsapp.replace(/\D/g, ""); commit(F); });

  /* Diseño */
  const COLORS = ["#3d5a6c", "#50613a", "#8a5a44", "#6b4e7a", "#b5485d", "#1b2126"];
  function paneDiseno() {
    const cur = safeColor(D.color, DEF.color);
    $("#swatches").innerHTML = COLORS.map((c) => `<button type="button" class="k-sw" style="background:${c}" data-c="${c}" aria-label="Color ${c}" aria-pressed="${c === cur}"></button>`).join("") + `<label class="k-sm k-mut" style="display:flex;align-items:center;gap:8px">Otro<input type="color" class="k-color" id="colorIn" value="${cur}"></label>`;
    $("#fonts").innerHTML = Object.entries(FONTS).map(([k, f]) => `<button type="button" class="k-font" data-font="${k}" aria-pressed="${k === (D.fuente || "moderna")}"><span style="font-family:${f.css};font-weight:${f.w}">${esc(D.nombre)}</span><small>${f.n}</small></button>`).join("");
    const img = safeImg(D.portada), p = $("#coverPrev"); p.style.backgroundImage = img ? `url("${img}")` : "none"; p.textContent = img ? "" : "Ilustración";
  }
  const setLook = (k, v) => { D[k] = v; if (save(K.data, D)) { renderSite(); paneDiseno(); toast("Diseño actualizado"); } };
  $("#swatches").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) setLook("color", b.dataset.c); });
  $("#swatches").addEventListener("change", (e) => { if (e.target.id === "colorIn") setLook("color", e.target.value); });
  $("#fonts").addEventListener("click", (e) => { const b = e.target.closest("[data-font]"); if (b) setLook("fuente", b.dataset.font); });
  $("#coverFile").addEventListener("change", async (e) => { try { setLook("portada", await resizeImage(e.target.files[0])); } catch (err) { toast(err.message); } e.target.value = ""; });
  $("#coverDel").onclick = () => setLook("portada", "");

  function commit(form) { if (save(K.data, D)) { renderSite(); const s = form.querySelector("[data-saved]"); if (s) s.textContent = "Guardado · ya se ve en tu página"; toast("Cambios guardados"); } }
  $("#reset").onclick = function () {
    if (!this.dataset.sure) { this.dataset.sure = "1"; this.textContent = "Toca otra vez para confirmar"; return; }
    try { localStorage.removeItem(K.data); localStorage.removeItem(K.bk); } catch (e) {}
    D = clone(DEF); B = sampleBookings(); delete this.dataset.sure; this.textContent = "Restablecer demo";
    tab = "agenda"; day = ymd(new Date()); renderAdmin(); renderSite(); toast("Demo restablecida");
  };
  addEventListener("storage", (e) => { if (e.key === K.data || e.key === K.bk) { D = Object.assign(clone(DEF), load(K.data, {})); B = load(K.bk, null) || sampleBookings(); route(); } });

  route();
})();
