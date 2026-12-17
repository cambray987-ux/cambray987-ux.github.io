/*
  ======================================================
  CONFIGURACIÓN DEL SITIO — edita solo este archivo
  ======================================================
  Todo lo que cambia de un cliente a otro vive aquí:
  nombre, contacto y precios de tus paquetes.
*/
window.SITE = {
  marca: "Cambray Web",
  eslogan: "Páginas web y tiendas en línea que venden",

  // WhatsApp con código de país, solo números. Ej.: México = 52 + 10 dígitos
  whatsapp: "5210000000000",
  correo: "hola@tucorreo.com",
  ciudad: "Ciudad de México",

  moneda: "MXN",

  paquetes: [
    {
      nombre: "Página de presentación",
      precio: 3500,
      desde: true,
      entrega: "5 a 7 días",
      ideal: "Profesionales, consultorios y negocios locales",
      incluye: [
        "Una página con hasta 6 secciones",
        "Diseño adaptado a celular",
        "Botón de WhatsApp y formulario",
        "Mapa y horarios",
        "Publicación con dominio gratis",
        "2 rondas de cambios"
      ]
    },
    {
      nombre: "Tienda en línea",
      precio: 8900,
      desde: true,
      destacado: true,
      entrega: "2 a 3 semanas",
      ideal: "Marcas que quieren vender por internet",
      incluye: [
        "Catálogo con categorías y buscador",
        "Carrito y pedidos por WhatsApp",
        "Panel para editar productos y precios",
        "Hasta 50 productos cargados",
        "Capacitación de 1 hora",
        "3 rondas de cambios"
      ]
    },
    {
      nombre: "Sitio a la medida",
      precio: 14900,
      desde: true,
      entrega: "4 a 6 semanas",
      ideal: "Empresas con varias secciones o funciones especiales",
      incluye: [
        "Varias páginas y blog",
        "Pagos en línea (tarjeta y OXXO)",
        "Reservas, cotizador o área de clientes",
        "Conexión con dominio propio",
        "Optimización para Google",
        "Soporte por 30 días"
      ]
    }
  ],

  mantenimiento: { nombre: "Mantenimiento mensual", precio: 690 }
};
