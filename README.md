# Cambray Web: sitio de presentación y tienda de demostración

Sitio para vender servicios de diseño y desarrollo web. Incluye una tienda en línea de demostración funcionando, con panel del dueño.

- **Página de venta:** `index.html`
- **Tienda de demostración (Brasa Café):** `tienda/`
- **Panel del dueño:** `tienda/#admin` (demo: `demo@brasa.cafe` / `demo1234`)

## Cómo cambiar tus datos

Todo lo que cambia está en **`config.js`**:

- `marca`: tu nombre comercial
- `whatsapp`: tu número con código de país, solo números (México: `52` + 10 dígitos)
- `correo` y `ciudad`
- `paquetes`: nombre, precio, tiempo de entrega y qué incluye cada paquete

Los productos iniciales de la tienda están en `tienda/datos.js`.

## Publicar gratis con GitHub Pages

1. En GitHub, abre **Settings → General → Danger Zone → Change visibility** y cambia el repositorio a **Public**.
2. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guarda.
3. En uno o dos minutos el sitio estará en **https://cambray987-ux.github.io**

## Estructura

```
index.html        Página de venta
config.js         Tus datos y precios
assets/site.css   Estilos de la página de venta
assets/site.js    Paquetes, formulario a WhatsApp, menú móvil
favicon.svg
tienda/
  index.html      Tienda + panel del dueño
  tienda.css
  tienda.js       Catálogo, carrito, pedido, panel
  datos.js        Productos iniciales
```

## Notas técnicas

- Es HTML, CSS y JavaScript puro, sin dependencias ni compilación.
- En la demo, los cambios del panel se guardan en el navegador (`localStorage`). En un proyecto real para un cliente, productos y pedidos se guardan en una base de datos (por ejemplo Firebase o Supabase) con inicio de sesión seguro.
- Brasa Café es una marca ficticia. Los pedidos marcados como "Ejemplo" son datos de muestra.
