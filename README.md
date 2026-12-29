<img src="img/marca/sello-128.webp" width="96" alt="Logo de Peru Handmade">

# Peru Handmade

Tienda web de artesanía peruana: ropa, accesorios, textiles para el hogar, cerámica y joyería. El cliente elige sus piezas, las agrega a su bolsa y envía el pedido por WhatsApp.

**Ver la web: [en español](https://peru-handmade.vercel.app) · [in English](https://peru-handmade.vercel.app/en/)**

![Portada de la tienda en español, con la foto de un retablo ayacuchano, el título, las flechas para pasar de foto y el selector de idioma](docs/capturas/web-inicio.webp)

## Sobre el proyecto

Muchas pequeñas empresas tienen una web que queda desactualizada porque cada cambio depende de un programador. Este proyecto muestra otra forma de trabajar: una web estática que el propio negocio mantiene al día desde un panel, sin saber programar.

Una vez entregada la web, el cliente puede:

- agregar productos, tallas y colores;
- cambiar precios, por ejemplo para una promoción;
- reemplazar fotos y descripciones;
- ocultar productos o marcarlos como no disponibles;
- editar los textos de la portada y el número de WhatsApp.

Cuando termina, publica los cambios con un clic. Como la web es estática, no hay un servidor ni una base de datos propios que mantener. El mismo enfoque se puede adaptar a otros negocios que necesiten mostrar un catálogo.

Es un proyecto de portafolio: los productos, precios y condiciones de venta son de ejemplo.

## Qué se puede hacer

- Ver 20 productos en 5 categorías, filtrarlos y ordenarlos por precio.
- Elegir color y tamaño: cada una de las 45 variantes tiene su propia foto y su precio.
- Guardar una bolsa en el navegador, sin crear una cuenta.
- Enviar el pedido por WhatsApp con el mensaje ya escrito.
- Preparar una hoja de reclamación y guardarla en PDF.
- Ver la tienda en español o en inglés. El pedido llega siempre en español.

### Así se ve

Ficha de producto, en inglés:

![Ficha de la chompa de llamas en inglés, con color, talla, cantidad y el botón Add to bag](docs/capturas/web-producto-en.webp)

En el celular: catálogo, ficha en inglés y bolsa.

<p>
  <img src="docs/capturas/movil-catalogo.webp" width="32%" alt="Catálogo en el celular, con filtros por categoría y orden por precio">
  <img src="docs/capturas/movil-producto-en.webp" width="32%" alt="Ficha de un chullo en inglés en el celular">
  <img src="docs/capturas/movil-bolsa.webp" width="32%" alt="Bolsa en el celular, con dos piezas, el total y el formulario del pedido">
</p>

## Cómo se administra

Los productos, precios y fotos se editan en un panel de [Sanity](https://www.sanity.io), en https://peru-handmade.sanity.studio, sin tocar el código. Solo entran las personas invitadas:

![Panel de la tienda en Sanity, con los productos en tarjetas, su precio, un buscador y filtros por categoría](docs/capturas/panel-productos.webp)

1. Se abre un producto. En una sola ficha están sus datos y sus **presentaciones**: una por cada talla y color, con su foto y su precio.
2. Se hace clic en **Publicar**. Mientras no se publique, el cambio queda como borrador y nadie lo ve en la web.
3. Vercel vuelve a generar el catálogo y publica los cambios. Si falta un dato o una foto, la web queda como estaba.

El panel avisa mientras se escribe: no deja publicar un producto sin foto o sin precio, ni dos presentaciones con el mismo color y la misma talla.

- **Otra talla o color:** en el producto, agrega una presentación.
- **Producto nuevo:** crea el producto y genera su enlace a partir del nombre.
- **Color, talla o material nuevo:** se crea en su lista, una sola vez, y luego se elige en los productos.
- **Retirar un producto:** en el menú junto a Publicar, «Anular publicación».

### Por qué Sanity y no Notion

Hasta la versión 1.5 el catálogo se editaba en una tabla de Notion. Funcionaba, pero la tabla no conoce las reglas de una tienda. Esto es lo que cambió:

| | Notion | Sanity |
|---|---|---|
| **Un producto** | Una fila por cada talla y color; el nombre se repite y debe escribirse igual en todas | Una sola ficha, con sus tallas y colores dentro |
| **Errores** | Se descubren al publicar, en el registro de Vercel | El panel los marca al escribir y no deja publicar |
| **Borradores** | Un cambio en la tabla sale en la siguiente publicación | Nada sale en la web hasta pulsar *Publicar* |
| **Publicar** | Hay que volver a la página y abrir «Actualizar la web» | *Publicar* actualiza la web solo |
| **Enlace del producto** | Cambia si se cambia el nombre, y los enlaces compartidos se rompen | Es un campo aparte: el nombre se puede corregir sin romper nada |
| **Colores y tallas** | La traducción debe coincidir letra por letra con la tabla | Se eligen de una lista y se traducen una vez |
| **Claves** | Hace falta una clave secreta para leer el catálogo | El catálogo publicado se lee sin clave |
| **Pantallas** | Las de Notion | Se programan: la de inicio de este panel es propia |

Notion conserva dos ventajas: muchos negocios ya lo conocen, y en una tabla es más rápido cambiar muchos precios de una vez. El panel, además, es código que alguien debe mantener. Para un catálogo muy pequeño que cambia poco, Notion sigue siendo una buena opción.

### Textos en inglés

La versión en inglés está en `/en/` y sus textos también se editan en el panel, en la pestaña **Inglés** de cada producto, de cada categoría y de «Portada y WhatsApp». Los colores, tallas y materiales se traducen una sola vez, en su lista.

Lo que falta traducir se ve en español y no detiene la publicación; el registro de Vercel dice qué falta. Los textos fijos de la web están en `js/idioma.js` y en `en/`.

## Estadísticas

El dueño ve en **Google Analytics** cuántas personas visitan la web, de dónde llegan y, por producto, cuántas veces se vio, se agregó a la bolsa y se pidió por WhatsApp. Search Console está vinculado a Analytics, así que en el mismo panel aparecen también las búsquedas de Google que traen visitas (*Informes › Search Console*).

La web envía tres eventos de tienda en línea de Google: `view_item`, `add_to_cart` y `begin_checkout`, que corresponde al envío del pedido por WhatsApp. Se ven en *Informes › Monetización › Compras de comercio electrónico*. El pedido termina en WhatsApp, así que se sabe que se envió, no si se concretó la venta.

Las cookies de Analytics solo se guardan si la persona las acepta en el aviso de la web; si no, Google recibe solo datos sin cookies. La etiqueta va únicamente en la web publicada, no en las vistas previas ni en tu computadora.

Para configurarlo una vez:

1. Crear una propiedad en [Google Analytics](https://analytics.google.com) con un flujo de datos web para la dirección de la web, y poner su ID (`G-…`) en `GA_ID`, en `scripts/generar-paginas.mjs`. La web usa `G-PT6KM7SJ58`.
2. Publicar, y agregar en [Search Console](https://search.google.com/search-console) una propiedad de **prefijo de URL** con la dirección de la web. Se verifica con el método *Google Analytics*, con la misma cuenta de Google.
3. En Search Console, enviar el sitemap: `sitemap.xml`.
4. En Analytics, *Administrar › Vínculos de productos › Search Console* y vincular la propiedad. Luego, en *Informes › Biblioteca*, publicar la colección de Search Console.
5. Dar acceso al dueño en Analytics, *Administrar › Gestión de acceso a la propiedad*, con el rol Lector.

## Cómo está hecho

HTML, CSS y JavaScript, sin frameworks. El catálogo y las fotos se administran en Sanity; un script los descarga, prepara las fotos para la web con [sharp](https://sharp.pixelplumbing.com) y genera el JSON que leen las páginas:

```
Sanity  →  scripts/generar-datos.mjs  →  data/productos.json + img/productos/
        →  scripts/generar-paginas.mjs  →  dist/ (páginas, sitemap.xml, robots.txt)  →  Vercel
```

Cada producto tiene su propia página (`/productos/<slug>/`) y cada categoría también (`/categorias/<slug>/`). Al publicar, `generar-paginas.mjs` escribe en el HTML el contenido que antes dibujaba solo el navegador, junto con el título, la descripción, la vista previa al compartir y los datos estructurados de cada página. Así Google, WhatsApp y Facebook lo leen sin ejecutar JavaScript. El HTML sale de `js/vistas.js`, el mismo módulo que usan las páginas en el navegador.

La dirección pública de la web está en `scripts/generar-paginas.mjs` (`SITIO`). Con un dominio propio, se cambia ahí o con la variable `SITIO_URL` en Vercel.

| Carpeta | Contenido |
|---|---|
| `panel/` | Panel de Sanity donde se edita el catálogo: qué campos tiene cada cosa y qué se valida |
| `datos/` | CSV de la primera carga, con la estructura anterior; ya no se editan |
| `scripts/` | Generar el catálogo y las páginas, preparar la publicación y migraciones de un solo uso |
| `en/` | Páginas en inglés escritas a mano |
| `plantilla-producto.html` | Molde de las páginas de producto; `catalogo.html` sirve de molde para las categorías |
| `pruebas/` | Pruebas automáticas, con un catálogo de ejemplo |
| `data/` | JSON generado; no se edita a mano |
| `js/`, `css/`, `fonts/`, `img/` | Archivos de la web |
| `imagenes_handmade/` | Fotos originales |
| `docs/` | [Marca](docs/marca.md), [modelo de datos](docs/modelo-datos.md) y [fotos](docs/fotos.md) |

## Cómo verlo en tu computadora

Primero arma la web en `dist/` (no necesita conexión) y luego ábrela con un servidor local; no funciona al abrir `index.html` con doble clic.

```bash
npm run paginas
python -m http.server 8000 -d dist
```

Después de cambiar HTML, CSS o JavaScript, vuelve a ejecutar `npm run paginas`.

Luego entra a `http://localhost:8000`.

## Pruebas

```bash
npm test
```

Revisan los precios, la bolsa, el mensaje de WhatsApp, la versión en inglés y que un catálogo incompleto no se publique, sin instalar nada más. Requieren Node.js 21 o superior. GitHub Actions las ejecuta en cada cambio que se sube y comprueba también que las páginas se generen. Vercel también las ejecuta antes de publicar: si una falla, la web queda como estaba. Usan un catálogo de ejemplo, así que cambiar precios en el panel no las afecta.

## Cómo actualizar el catálogo en tu computadora

Requiere Node.js 20.9 o superior e instalar la dependencia una vez con `npm install`. No necesita claves: el catálogo publicado se lee sin contraseña.

```bash
npm run catalogo
```

Trae los productos de Sanity, descarga solo las fotos que cambiaron y vuelve a generar las páginas. Si falta un dato o una foto, muestra qué corregir y deja todo como estaba.

## Cómo abrir el panel en tu computadora

Requiere Node.js 22.21 o superior y una cuenta con acceso al proyecto de Sanity.

```bash
cd panel
npm install
npm run dev
```

Luego entra a `http://localhost:3333`. Edita el catálogo real, no una copia.

## Cómo evolucionó

| Versión | Qué se agregó |
|---|---|
| [v1.0](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.0.0) | Tienda con catálogo administrado desde Notion, bolsa y pedido por WhatsApp |
| [v1.1](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.1.0) | Una página por producto para Google y para compartir, y estadísticas de visitas y pedidos |
| [v1.2](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.2.0) | Estados de espera y error: si el catálogo falla, se puede reintentar sin perder la bolsa |
| [v1.3](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.3.0) | Accesibilidad con teclado y contraste, y pruebas automáticas que frenan una publicación con errores |
| [v1.4](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.4.0) | Tienda en inglés, con traducciones que se editan en Notion |
| [v1.5](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.5.0) | Diseño nuevo: portada con fotos que pasan solas, animaciones al bajar y compra más a mano en el celular |
| [v2.0](https://github.com/Diegoram17/peru-handmade/releases/tag/v2.0.0) | Panel propio en Sanity en lugar de Notion, con borradores, avisos de error y publicación automática |
