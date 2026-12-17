/* =========================================================
   Kit compartido de las demos (presentación y reservas)
   ========================================================= */
window.Kit = (function () {
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  let t;
  const toast = (msg) => {
    let el = document.querySelector(".k-toast");
    if (!el) { el = document.createElement("div"); el.className = "k-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("on"); clearTimeout(t); t = setTimeout(() => el.classList.remove("on"), 2400);
  };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("No hay espacio para guardar. Usa una foto más pequeña."); return false; } };
  const money = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(Math.round(+n || 0));
  const safeImg = (s) => (typeof s === "string" && /^data:image\/(png|jpe?g|webp|gif);base64,[\w+/=]+$/.test(s) ? s : "");
  const safeColor = (c, fb) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : fb);
  const site = () => window.SITE || {};
  const waNum = (own) => String(own || site().whatsapp || "").replace(/\D/g, "");

  /* Reduce una foto a máx. 1400 px y JPEG para que quepa en el navegador */
  const resizeImage = (file, max = 1400) => new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error("Elige una imagen."));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
    };
    im.onerror = () => rej(new Error("No se pudo leer la imagen."));
    im.src = url;
  });

  /* Fuentes disponibles para personalizar */
  const FONTS = {
    elegante: { n: "Elegante", css: "'Cormorant Garamond',Georgia,serif", w: 500 },
    clasica: { n: "Clásica", css: "Cinzel,'Times New Roman',serif", w: 600 },
    moderna: { n: "Moderna", css: "Montserrat,system-ui,sans-serif", w: 600 }
  };
  const FONT_LINK = "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,300;1,400&family=Montserrat:wght@300;400;500;600&display=swap";

  /* Aplica color y tipografía a la página */
  const applyLook = (color, font) => {
    const r = document.documentElement.style;
    r.setProperty("--c", color);
    const f = FONTS[font] || FONTS.elegante;
    r.setProperty("--f-tit", f.css); r.setProperty("--w-tit", f.w);
  };

  /* Acceso de demostración */
  const session = {
    on: (k) => { try { return sessionStorage.getItem(k) === "1"; } catch (e) { return false; } },
    set: (k, v) => { try { v ? sessionStorage.setItem(k, "1") : sessionStorage.removeItem(k); } catch (e) {} }
  };

  const isPreview = new URLSearchParams(location.search).has("preview");
  if (isPreview) document.documentElement.classList.add("preview");

  return { esc, clone, load, save, toast, money, safeImg, safeColor, waNum, resizeImage, FONTS, FONT_LINK, applyLook, session, isPreview };
})();
