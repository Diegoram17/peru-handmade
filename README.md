<img src="img/marca/sello-128.webp" width="96" alt="Logo de Peru Handmade">

# Peru Handmade

Tienda web de artesanía peruana: ropa, accesorios, textiles para el hogar, cerámica y joyería. El cliente elige sus piezas, las agrega a su bolsa y envía el pedido por WhatsApp.

**Ver la web: [en español](https://peru-handmade.vercel.app) · [in English](https://peru-handmade.vercel.app/en/)**

![Portada de la tienda en español, con un poncho andino y el botón para verla en inglés](docs/capturas/web-inicio.webp)

## Sobre el proyecto

Muchas pequeñas empresas tienen una web que queda desactualizada porque cada cambio depende de un programador. Este proyecto muestra otra forma de trabajar: una web estática que el propio negocio mantiene al día desde Notion, sin saber programar.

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

Los productos, precios y fotos se editan en Notion, sin tocar el código:

1. Se edita la tabla **Productos**, donde cada fila es una talla y un color.

   ![Tabla Productos en Notion, con nombre, imagen, categoría, talla, color y precio](docs/capturas/notion-productos.png)

2. Se hace clic en **Actualizar la web**, en la página del catálogo.

   <img src="docs/capturas/notion-pagina.png" width="620" alt="Página del catálogo en Notion, con las instrucciones y el enlace Actualizar la web">

3. Vercel vuelve a generar el catálogo y publica los cambios en cerca de un minuto. Si falta un dato o una foto, la web queda como estaba.

### Textos en inglés

La versión en inglés está en `/en/` y sus textos también se editan en Notion:

- **Productos:** *Nombre (inglés)* y *Descripción (inglés)*. Basta llenarlas en una fila de cada producto.
- **Traducciones:** colores, tamaños, materiales y público. El español se escribe igual que en Productos.
- **Categorías** y **Configuración:** tienen sus propias columnas en inglés.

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

HTML, CSS y JavaScript, sin frameworks. El catálogo y las fotos se administran en Notion; un script los descarga, prepara las fotos para la web con [sharp](https://sharp.pixelplumbing.com) y genera el JSON que leen las páginas:

```
Notion  →  scripts/generar-datos.mjs  →  data/productos.json + img/productos/
        →  scripts/generar-paginas.mjs  →  dist/ (páginas, sitemap.xml, robots.txt)  →  Vercel
```

Cada producto tiene su propia página (`/productos/<slug>/`) y cada categoría también (`/categorias/<slug>/`). Al publicar, `generar-paginas.mjs` escribe en el HTML el contenido que antes dibujaba solo el navegador, junto con el título, la descripción, la vista previa al compartir y los datos estructurados de cada página. Así Google, WhatsApp y Facebook lo leen sin ejecutar JavaScript. El HTML sale de `js/vistas.js`, el mismo módulo que usan las páginas en el navegador.

La dirección pública de la web está en `scripts/generar-paginas.mjs` (`SITIO`). Con un dominio propio, se cambia ahí o con la variable `SITIO_URL` en Vercel.

| Carpeta | Contenido |
|---|---|
| `datos/` | CSV de la primera carga a Notion, con la estructura anterior; ya no se editan |
| `scripts/` | Generar el catálogo y las páginas, preparar la publicación y carga inicial a Notion |
| `en/` | Páginas en inglés escritas a mano |
| `plantilla-producto.html` | Molde de las páginas de producto; `catalogo.html` sirve de molde para las categorías |
| `pruebas/` | Pruebas automáticas, con un catálogo de ejemplo |
| `data/` | JSON generado; no se edita a mano |
| `js/`, `css/`, `fonts/`, `img/` | Archivos de la web |
| `imagenes_handmade/` | Fotos originales |
| `docs/` | [Marca](docs/marca.md), [modelo de datos](docs/modelo-datos.md) y [fotos](docs/fotos.md) |

## Cómo verlo en tu computadora

Primero arma la web en `dist/` (no necesita Notion) y luego ábrela con un servidor local; no funciona al abrir `index.html` con doble clic.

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

Revisan los precios, la bolsa, el mensaje de WhatsApp y la versión en inglés, sin instalar nada más. Requieren Node.js 21 o superior. GitHub Actions las ejecuta en cada cambio que se sube y comprueba también que las páginas se generen. Vercel también las ejecuta antes de publicar: si una falla, la web queda como estaba. Usan un catálogo de ejemplo, así que cambiar precios en Notion no las afecta.

## Cómo actualizar el catálogo en tu computadora

Requiere Node.js 20.9 o superior, instalar la dependencia una vez con `npm install` y un archivo `.env` en la raíz, que nunca se sube al repositorio:

```
NOTION_TOKEN=clave de la integración
NOTION_PAGINA=enlace de la página del catálogo
```

La web publicada se actualiza desde Notion. Para traer los cambios a tu computadora, vuelve a generar el catálogo y las páginas:

```bash
npm run catalogo
```

En la base Productos, cada fila es una talla y un color:

- **Otra talla o color:** duplica una fila del producto y cambia *Talla*, *Color*, *Imagen* y *Precio*. El *Nombre* debe quedar igual.
- **Producto nuevo:** crea una fila con un nombre nuevo, su categoría y *Estado* en Publicado.
- **Cambiar una foto:** reemplázala en *Imagen*. Solo se descargan las que cambiaron.

Si falta un dato o una foto, el script muestra qué corregir y deja todo como estaba.

## Cómo evolucionó

| Versión | Qué se agregó |
|---|---|
| [v1.0](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.0.0) | Tienda con catálogo administrado desde Notion, bolsa y pedido por WhatsApp |
| [v1.1](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.1.0) | Una página por producto para Google y para compartir, y estadísticas de visitas y pedidos |
| [v1.2](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.2.0) | Estados de espera y error: si el catálogo falla, se puede reintentar sin perder la bolsa |
| [v1.3](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.3.0) | Accesibilidad con teclado y contraste, y pruebas automáticas que frenan una publicación con errores |
| [v1.4](https://github.com/Diegoram17/peru-handmade/releases/tag/v1.4.0) | Tienda en inglés, con traducciones que se editan en Notion |

## Próximos pasos

- [x] Administrar el catálogo desde Notion
- [x] Publicar en Vercel, con un enlace para actualizar la web desde Notion
- [x] SEO: una página propia por producto, vista previa al compartir, datos estructurados, mapa del sitio y `robots.txt`
- [x] Estadísticas con Google Analytics y Search Console en un solo panel
- [x] Estados de espera y aviso de error cuando el catálogo demora o no carga
- [x] Accesibilidad: contraste, teclado, títulos y avisos
- [ ] Accesibilidad: probar una compra completa con un lector de pantalla real
- [x] Pruebas automáticas con GitHub Actions: precios, bolsa y mensaje de WhatsApp
- [x] Versión en español e inglés
- [ ] Migrar el catálogo a Sanity
