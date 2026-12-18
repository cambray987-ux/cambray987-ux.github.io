/*
  ======================================================
  CONFIGURACIÓN DEL SITIO — edita solo este archivo
  ======================================================
  Nombre, contacto y precios de tus planes.
  Los precios son MENSUALES dentro de un plan anual (12 pagos).
*/
window.SITE = {
  marca: "Somos uno",

  // WhatsApp con código de país, solo números. Ej.: México = 52 + 10 dígitos
  whatsapp: "525618338923",
  correo: "hola@tucorreo.com",
  ciudad: "Ciudad de México",

  moneda: "MXN",
  meses: 12, // duración del plan

  paquetes: [
    { nombre: "Página de presentación", demo: "presentacion/", ejemplo: "Para darte a conocer", mensual: 590 },
    { nombre: "Tienda en línea", demo: "tienda/", ejemplo: "Para vender por internet", mensual: 1190 },
    { nombre: "Sitio con reservas", demo: "reservas/", ejemplo: "Para agendar citas en línea", mensual: 1790 }
  ]
};
