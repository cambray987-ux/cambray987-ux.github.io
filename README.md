# Somos uno · Haciendo lo bueno: páginas web de ejemplo

Inicio tipo catálogo con búsqueda, filtros y tres páginas de ejemplo. Cada tarjeta permite abrir la página o consultar el plan de pagos y sus condiciones.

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

## Publicar gratis con GitHub Pages

1. En GitHub, abre **Settings → General → Danger Zone → Change visibility** y cambia el repositorio a **Public**.
2. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guarda.
3. En uno o dos minutos el sitio estará en **https://cambray987-ux.github.io**

## Estructura

```
index.html            Inicio: catálogo filtrable con enlaces y detalles de pago
config.js             Tus datos y precios
assets/ddl.css        Estilo del inicio (mismo sistema que Formulador)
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
