# Somos uno · Haciendo lo bueno: páginas web de ejemplo

La página principal conserva el catálogo de páginas de muestra y ahora incluye un showcase interactivo de plantillas web. Puedes editar una vista previa y probar integraciones simuladas directamente en el navegador.

| Ejemplo | Página | Panel | Acceso demo |
|---|---|---|---|
| I. Página de presentación (Olivo) | `presentacion/` | `presentacion/#admin` | `demo@olivo.mx` / `demo1234` |
| II. Tienda en línea (Brasa Café) | `tienda/` | `tienda/#admin` | `demo@brasa.cafe` / `demo1234` |
| III. Sitio con reservas (Bruma) | `reservas/` | `reservas/#admin` | `demo@bruma.spa` / `demo1234` |

## Cómo cambiar tus datos

Todo lo que cambia está en **`config.js`**:

- `marca`: tu nombre comercial
- `whatsapp`: tu número con código de país, solo números (México: `52` + 10 dígitos)
- `correo` y `ciudad`
- `paquetes`: nombre, frase corta y precio mensual de cada plan (en el mismo orden que el inicio)
- `meses`: duración del plan (12 = plan anual)

Los productos iniciales de la tienda están en `tienda/datos.js`.

## Showcase de plantillas

La sección **Plantillas web que puedo crear** en la página principal ofrece cinco demos: Tienda básica, Landing page, Blog, Portafolio profesional y Página corporativa.

- Abre `index.html` directamente en un navegador moderno o visita el sitio publicado.
- Pulsa **Probar plantilla** para abrir el editor; modifica título, subtítulo, botón, color o una URL de imagen para actualizar la vista previa al instante.
- Activa o desactiva las casillas de integraciones para mostrar sus etiquetas simuladas en la vista previa. No conectan con servicios externos.
- Los cambios se guardan automáticamente en el `localStorage` del navegador y se restauran al volver a abrir esa plantilla. **Restablecer plantilla** recupera sus valores originales.
- Para personalizar los textos y colores iniciales, edita los valores de cada plantilla en el arreglo `templates` de `app.js`. Las tarjetas y sus descripciones también se definen en ese arreglo.

El showcase usa HTML, CSS y JavaScript vanilla; no requiere backend, frameworks, paquetes ni compilación.

## Publicar gratis con GitHub Pages

1. En GitHub, abre **Settings → General → Danger Zone → Change visibility** y cambia el repositorio a **Public**.
2. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guarda.
3. En uno o dos minutos el sitio estará en **https://cambray987-ux.github.io**

## Estructura

```
index.html            Inicio: páginas de muestra y showcase de plantillas
styles.css            Estilos responsive del showcase interactivo
app.js                Datos, editor, vista previa y guardado local de plantillas
README.md             Instrucciones del sitio y del showcase
config.js             Tus datos y precios
assets/ddl.css        Estilo del catálogo de páginas de muestra
assets/inicio.js      Búsqueda, filtros, precios, tema y detalles de pago
assets/kit.css/.js    Barra de demo, acceso y panel compartidos
presentacion/         Ejemplo I: Olivo, estudio de yoga
tienda/               Ejemplo II: Brasa Café
reservas/             Ejemplo III: Bruma, spa con reservas
```

## Notas técnicas

- Es HTML, CSS y JavaScript puro, sin dependencias ni compilación.
- En la demo, los cambios del panel se guardan en el navegador (`localStorage`). En un proyecto real para un cliente, productos y pedidos se guardan en una base de datos (por ejemplo Firebase o Supabase) con inicio de sesión seguro.
- Brasa Café es una marca ficticia. Los pedidos marcados como "Ejemplo" son datos de muestra.
