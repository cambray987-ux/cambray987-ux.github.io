/* Demo interactiva: edita las plantillas sin servicios ni integraciones reales. */
(function () {
  const templates = [
    {
      id: "store",
      name: "Tienda básica",
      description: "Una vitrina sencilla para presentar productos y facilitar compras.",
      icon: "▦",
      kicker: "TIENDA EN LÍNEA",
      title: "Productos que te encantarán",
      subtitle: "Descubre una colección seleccionada para ti.",
      button: "Explorar productos",
      color: "#b45336",
      blocks: ["Novedades", "Favoritos", "Colección"]
    },
    {
      id: "landing",
      name: "Landing page",
      description: "Una página directa para presentar una idea, servicio o campaña.",
      icon: "✦",
      kicker: "UNA IDEA PARA COMPARTIR",
      title: "Haz que tu próximo proyecto destaque",
      subtitle: "Cuenta lo esencial y ayuda a tus visitantes a dar el siguiente paso.",
      button: "Conocer más",
      color: "#6857c8",
      blocks: ["Beneficio principal", "Cómo funciona", "Empieza hoy"]
    },
    {
      id: "blog",
      name: "Blog",
      description: "Un espacio editorial para publicar artículos, ideas y novedades.",
      icon: "▤",
      kicker: "HISTORIAS E IDEAS",
      title: "Notas para inspirar tu día",
      subtitle: "Artículos, consejos y novedades en un solo lugar.",
      button: "Leer artículos",
      color: "#247c70",
      blocks: ["Ideas para empezar", "Guía práctica", "Lo más reciente"]
    },
    {
      id: "portfolio",
      name: "Portafolio profesional",
      description: "Muestra proyectos, experiencia y tu forma de trabajar.",
      icon: "◫",
      kicker: "PORTAFOLIO PROFESIONAL",
      title: "Diseño experiencias con propósito",
      subtitle: "Una selección de proyectos, colaboraciones y soluciones creativas.",
      button: "Ver proyectos",
      color: "#b34c78",
      blocks: ["Proyecto destacado", "Identidad visual", "Producto digital"]
    },
    {
      id: "business",
      name: "Página corporativa",
      description: "Presenta tu empresa, sus servicios y los datos más importantes.",
      icon: "⌂",
      kicker: "CONOCE NUESTRA EMPRESA",
      title: "Soluciones pensadas para avanzar",
      subtitle: "Conoce nuestro equipo, servicios y la manera en que podemos colaborar.",
      button: "Conoce los servicios",
      color: "#28618f",
      blocks: ["Quiénes somos", "Servicios", "Contacto"]
    }
  ];

  const storageKey = "showcase-plantillas-v1";
  const grid = document.getElementById("template-grid");
  const dialog = document.getElementById("template-dialog");
  const status = document.getElementById("editor-status");
  const controls = {
    title: document.getElementById("field-title"),
    subtitle: document.getElementById("field-subtitle"),
    button: document.getElementById("field-button"),
    color: document.getElementById("field-color"),
    image: document.getElementById("field-image")
  };
  const preview = {
    page: document.getElementById("preview-page"),
    kicker: document.getElementById("preview-kicker"),
    title: document.getElementById("preview-title"),
    subtitle: document.getElementById("preview-subtitle"),
    button: document.getElementById("preview-cta"),
    imageWrap: document.getElementById("preview-image"),
    image: document.getElementById("preview-image-el"),
    blocks: document.getElementById("preview-blocks"),
    integrations: document.getElementById("preview-integrations")
  };
  const defaultIntegrations = {
    "Pasarela de pago": false,
    "Formulario de contacto": false,
    WhatsApp: false,
    Analítica: false,
    "Redes sociales": false
  };

  let activeTemplate = null;
  let savedTemplates = {};

  function defaultsFor(template) {
    return {
      title: template.title,
      subtitle: template.subtitle,
      button: template.button,
      color: template.color,
      image: "",
      integrations: { ...defaultIntegrations }
    };
  }

  function showStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", Boolean(isError));
  }

  // Load saved drafts, but report storage or data errors instead of hiding them.
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Formato de datos no válido.");
      }
      savedTemplates = parsed;
    }
  } catch (error) {
    showStatus("No se pudieron leer los cambios guardados. Se mostrarán los valores iniciales.");
    status.classList.add("error");
  }

  function createTemplateCards() {
    templates.forEach((template) => {
      const card = document.createElement("article");
      card.className = "template-card";

      const top = document.createElement("div");
      top.className = "template-card-top";
      const icon = document.createElement("span");
      icon.className = "template-card-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = template.icon;
      const tag = document.createElement("span");
      tag.className = "template-tag";
      tag.textContent = "Básica";
      top.append(icon, tag);

      const heading = document.createElement("h3");
      heading.textContent = template.name;
      const description = document.createElement("p");
      description.textContent = template.description;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "template-open";
      button.textContent = "Probar plantilla";
      button.setAttribute("aria-label", `Probar plantilla: ${template.name}`);
      button.addEventListener("click", () => openEditor(template));

      card.append(top, heading, description, button);
      grid.append(card);
    });
  }

  function getSafeImageUrl(value) {
    if (!value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  function renderBlocks(template) {
    preview.blocks.replaceChildren();
    template.blocks.forEach((label) => {
      const block = document.createElement("div");
      block.className = "preview-block";
      block.setAttribute("aria-label", label);
      const titleBar = document.createElement("strong");
      titleBar.setAttribute("aria-hidden", "true");
      const lineOne = document.createElement("span");
      lineOne.setAttribute("aria-hidden", "true");
      const lineTwo = document.createElement("span");
      lineTwo.setAttribute("aria-hidden", "true");
      block.append(titleBar, lineOne, lineTwo);
      preview.blocks.append(block);
    });
  }

  function renderPreview() {
    preview.page.style.setProperty("--preview-primary", controls.color.value);
    preview.page.dataset.kind = activeTemplate.id;
    preview.kicker.textContent = activeTemplate.kicker;
    preview.title.textContent = controls.title.value;
    preview.subtitle.textContent = controls.subtitle.value;
    preview.button.textContent = controls.button.value;
    document.getElementById("field-color-value").textContent = controls.color.value.toUpperCase();

    const safeImageUrl = getSafeImageUrl(controls.image.value);
    preview.imageWrap.hidden = !safeImageUrl;
    if (safeImageUrl) {
      preview.image.src = safeImageUrl;
      preview.image.alt = `Imagen de ejemplo para ${activeTemplate.name}`;
    } else {
      preview.image.removeAttribute("src");
      preview.image.alt = "";
    }
    if (controls.image.value.trim() && !safeImageUrl) {
      showStatus("La imagen debe usar una URL válida que empiece con http:// o https://.", true);
    } else if (!status.classList.contains("error")) {
      showStatus("Los cambios se guardan automáticamente en este navegador.");
    }

    preview.integrations.replaceChildren();
    document.querySelectorAll(".integration-list input[type=checkbox]").forEach((checkbox) => {
      if (!checkbox.checked) return;
      const label = document.createElement("p");
      label.className = "preview-integration";
      label.textContent = `Integración simulada: ${checkbox.value}`;
      preview.integrations.append(label);
    });
  }

  function saveCurrentDraft() {
    if (!activeTemplate) return;
    const integrations = {};
    document.querySelectorAll(".integration-list input[type=checkbox]").forEach((checkbox) => {
      integrations[checkbox.value] = checkbox.checked;
    });
    savedTemplates[activeTemplate.id] = {
      title: controls.title.value,
      subtitle: controls.subtitle.value,
      button: controls.button.value,
      color: controls.color.value,
      image: controls.image.value,
      integrations
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedTemplates));
      if (!controls.image.value.trim() || getSafeImageUrl(controls.image.value)) {
        showStatus("Cambios guardados en este navegador.");
      }
    } catch (error) {
      showStatus("No se pudieron guardar los cambios en este navegador.", true);
    }
  }

  function updateAndSave() {
    renderPreview();
    saveCurrentDraft();
  }

  function openEditor(template) {
    activeTemplate = template;
    const defaults = defaultsFor(template);
    const storedDraft = savedTemplates[template.id];
    const draft = storedDraft && typeof storedDraft === "object" ? storedDraft : defaults;
    document.getElementById("editor-title").textContent = `Probar: ${template.name}`;
    document.getElementById("editor-template-name").textContent = template.name;

    controls.title.value = typeof draft.title === "string" ? draft.title : defaults.title;
    controls.subtitle.value = typeof draft.subtitle === "string" ? draft.subtitle : defaults.subtitle;
    controls.button.value = typeof draft.button === "string" ? draft.button : defaults.button;
    controls.color.value = /^#[0-9a-f]{6}$/i.test(draft.color) ? draft.color : defaults.color;
    controls.image.value = typeof draft.image === "string" ? draft.image : "";

    document.querySelectorAll(".integration-list input[type=checkbox]").forEach((checkbox) => {
      checkbox.checked = Boolean(draft.integrations && draft.integrations[checkbox.value]);
    });

    renderBlocks(template);
    showStatus("Los cambios se guardan automáticamente en este navegador.");
    renderPreview();
    dialog.showModal();
  }

  createTemplateCards();

  Object.values(controls).forEach((control) => {
    control.addEventListener("input", updateAndSave);
    control.addEventListener("change", updateAndSave);
  });
  document.querySelectorAll(".integration-list input[type=checkbox]").forEach((checkbox) => {
    checkbox.addEventListener("change", updateAndSave);
  });

  document.getElementById("reset-template").addEventListener("click", () => {
    if (!activeTemplate) return;
    const defaults = defaultsFor(activeTemplate);
    controls.title.value = defaults.title;
    controls.subtitle.value = defaults.subtitle;
    controls.button.value = defaults.button;
    controls.color.value = defaults.color;
    controls.image.value = "";
    document.querySelectorAll(".integration-list input[type=checkbox]").forEach((checkbox) => {
      checkbox.checked = false;
    });
    updateAndSave();
    showStatus("Plantilla restablecida y guardada.");
  });

  document.querySelector("[data-close-editor]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
