/*
  Catálogo inicial de la tienda de demostración "Brasa Café".
  Marca ficticia creada para mostrar el trabajo. Los cambios hechos
  desde el panel del dueño se guardan en el navegador y reemplazan
  estos datos hasta que se pulse "Restablecer demo".
*/
window.DEMO = {
  tienda: {
    nombre: "Brasa Café",
    aviso: "Envío gratis en pedidos desde $599",
    envioGratisDesde: 599,
    costoEnvio: 99,
    whatsapp: "" // vacío = usa el número de config.js
  },
  categorias: ["Café de especialidad", "Métodos", "Accesorios", "Regalos"],
  productos: [
    { id: "chiapas", nombre: "Chiapas Altura", cat: "Café de especialidad", precio: 219, antes: 0, color: "#0f8b8d", origen: "Chiapas, México", notas: "Chocolate, nuez, panela", desc: "Lavado, tueste medio. Un café redondo y dulce para todos los días, cultivado a 1,400 m en la Sierra Madre.", stock: 34, destacado: true, visible: true, variantes: [{ n: "250 g", p: 219 }, { n: "500 g", p: 399 }, { n: "1 kg", p: 749 }], molienda: true },
    { id: "veracruz", nombre: "Coatepec Natural", cat: "Café de especialidad", precio: 239, antes: 0, color: "#c2410c", origen: "Coatepec, Veracruz", notas: "Fresa, cacao, vino tinto", desc: "Proceso natural secado en camas africanas. Afrutado e intenso, ideal en métodos de filtrado.", stock: 21, destacado: true, visible: true, variantes: [{ n: "250 g", p: 239 }, { n: "500 g", p: 439 }, { n: "1 kg", p: 819 }], molienda: true },
    { id: "oaxaca", nombre: "Pluma Hidalgo", cat: "Café de especialidad", precio: 249, antes: 279, color: "#7c3aed", origen: "Pluma Hidalgo, Oaxaca", notas: "Mandarina, miel, jazmín", desc: "Variedad Pluma, lavado. Acidez brillante y final floral. Lote pequeño de temporada.", stock: 9, destacado: false, visible: true, variantes: [{ n: "250 g", p: 249 }, { n: "500 g", p: 459 }], molienda: true },
    { id: "etiopia", nombre: "Etiopía Yirgacheffe", cat: "Café de especialidad", precio: 289, antes: 0, color: "#db2777", origen: "Gedeo, Etiopía", notas: "Bergamota, durazno, té negro", desc: "Un clásico del café de especialidad. Delicado, perfumado y muy limpio en taza.", stock: 14, destacado: true, visible: true, variantes: [{ n: "250 g", p: 289 }, { n: "500 g", p: 529 }], molienda: true },
    { id: "espresso", nombre: "Mezcla Espresso Brasa", cat: "Café de especialidad", precio: 199, antes: 0, color: "#1d1410", origen: "Chiapas y Puebla", notas: "Cacao amargo, caramelo, almendra", desc: "Nuestra mezcla de la casa, pensada para espresso y bebidas con leche. Cuerpo denso y crema persistente.", stock: 52, destacado: false, visible: true, variantes: [{ n: "250 g", p: 199 }, { n: "500 g", p: 369 }, { n: "1 kg", p: 689 }], molienda: true },
    { id: "descaf", nombre: "Descafeinado Montaña", cat: "Café de especialidad", precio: 229, antes: 0, color: "#4d7c0f", origen: "Veracruz, proceso con agua", notas: "Galleta, chocolate con leche", desc: "Descafeinado sin químicos, con todo el sabor. Para la taza de la noche.", stock: 0, destacado: false, visible: true, variantes: [{ n: "250 g", p: 229 }], molienda: true },
    { id: "v60", nombre: "Gotero V60 de cerámica", cat: "Métodos", precio: 459, antes: 0, color: "#f2b134", origen: "", notas: "", desc: "El método de filtrado más popular. Cerámica que conserva el calor y espiral para una extracción pareja. Tamaño 02, de 1 a 4 tazas.", stock: 12, destacado: false, visible: true, variantes: [], molienda: false, icono: "v60" },
    { id: "prensa", nombre: "Prensa francesa 600 ml", cat: "Métodos", precio: 549, antes: 649, color: "#0f8b8d", origen: "", notas: "", desc: "Vidrio de borosilicato y filtro de acero de doble malla. Café con cuerpo en 4 minutos.", stock: 8, destacado: true, visible: true, variantes: [], molienda: false, icono: "prensa" },
    { id: "aeropress", nombre: "Cafetera de émbolo portátil", cat: "Métodos", precio: 899, antes: 0, color: "#c2410c", origen: "", notas: "", desc: "Ligera, irrompible y perfecta para viajar. Prepara desde un concentrado tipo espresso hasta café filtrado.", stock: 5, destacado: false, visible: true, variantes: [], molienda: false, icono: "embolo" },
    { id: "molino", nombre: "Molino manual de acero", cat: "Accesorios", precio: 1290, antes: 0, color: "#1d1410", origen: "", notas: "", desc: "Muelas cónicas de acero con 30 niveles de ajuste. Molienda uniforme del espresso a la prensa francesa.", stock: 6, destacado: false, visible: true, variantes: [], molienda: false, icono: "molino" },
    { id: "bascula", nombre: "Báscula con temporizador", cat: "Accesorios", precio: 690, antes: 0, color: "#7c3aed", origen: "", notas: "", desc: "Precisión de 0.1 g y cronómetro integrado para preparar siempre la misma taza perfecta.", stock: 11, destacado: false, visible: true, variantes: [], molienda: false, icono: "bascula" },
    { id: "filtros", nombre: "Filtros de papel (100)", cat: "Accesorios", precio: 129, antes: 0, color: "#f2b134", origen: "", notas: "", desc: "Filtros sin blanquear tamaño 02, compatibles con gotero V60.", stock: 60, destacado: false, visible: true, variantes: [], molienda: false, icono: "filtro" },
    { id: "taza", nombre: "Taza artesanal de barro", cat: "Regalos", precio: 189, antes: 0, color: "#c2410c", origen: "", notas: "", desc: "Hecha a mano en Michoacán. 300 ml, esmalte libre de plomo. Cada pieza es única.", stock: 18, destacado: false, visible: true, variantes: [{ n: "Terracota", p: 189 }, { n: "Turquesa", p: 189 }], molienda: false, icono: "taza" },
    { id: "kit", nombre: "Kit de regalo Brasa", cat: "Regalos", precio: 899, antes: 1047, color: "#db2777", origen: "", notas: "", desc: "Gotero V60, 25 filtros, Chiapas Altura 250 g y tarjeta de recetas, en caja de regalo.", stock: 7, destacado: true, visible: true, variantes: [], molienda: false, icono: "kit" }
  ]
};
