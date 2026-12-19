<img src="img/marca/sello-128.webp" width="96" alt="Logo de Peru Handmade">

# Peru Handmade

Tienda web de artesanía peruana: ropa, accesorios, textiles para el hogar, cerámica y joyería. El cliente elige sus piezas, las agrega a su bolsa y envía el pedido por WhatsApp.

Es un proyecto de portafolio. Los productos, precios y condiciones de venta son de ejemplo.

## Qué se puede hacer

- Ver 20 productos en 5 categorías, filtrarlos y ordenarlos por precio.
- Elegir color y tamaño: cada una de las 45 variantes tiene su propia foto y su precio.
- Guardar una bolsa en el navegador, sin crear una cuenta.
- Enviar el pedido por WhatsApp con el mensaje ya escrito.
- Preparar una hoja de reclamación y guardarla en PDF.

## Cómo está hecho

HTML, CSS y JavaScript, sin frameworks. El catálogo y las fotos se administran en Notion; un script los descarga, prepara las fotos para la web con [sharp](https://sharp.pixelplumbing.com) y genera el JSON que leen las páginas:

```
Notion  →  scripts/generar-datos.mjs  →  data/productos.json + img/productos/  →  páginas
```

| Carpeta | Contenido |
|---|---|
| `datos/` | CSV de la primera carga a Notion, con la estructura anterior; ya no se editan |
| `scripts/` | Generar el catálogo y carga inicial a Notion |
| `data/` | JSON generado; no se edita a mano |
| `js/`, `css/`, `fonts/`, `img/` | Archivos de la web |
| `imagenes_handmade/` | Fotos originales |
| `docs/` | [Marca](docs/marca.md), [modelo de datos](docs/modelo-datos.md) y [fotos](docs/fotos.md) |

## Cómo verlo en tu computadora

Necesita un servidor local; no funciona al abrir `index.html` con doble clic.

```bash
python -m http.server 8000
```

Luego entra a `http://localhost:8000`.

## Cómo actualizar el catálogo

Requiere Node.js 20.9 o superior, instalar la dependencia una vez con `npm install` y un archivo `.env` en la raíz, que nunca se sube al repositorio:

```
NOTION_TOKEN=clave de la integración
NOTION_PAGINA=enlace de la página del catálogo
```

Después de editar en Notion, vuelve a generar el catálogo:

```bash
npm run catalogo
```

En la base Productos, cada fila es una talla y un color:

- **Otra talla o color:** duplica una fila del producto y cambia *Talla*, *Color*, *Imagen* y *Precio*. El *Nombre* debe quedar igual.
- **Producto nuevo:** crea una fila con un nombre nuevo, su categoría y *Estado* en Publicado.
- **Cambiar una foto:** reemplázala en *Imagen*. Solo se descargan las que cambiaron.

Si falta un dato o una foto, el script muestra qué corregir y deja todo como estaba.

## Próximos pasos

- [x] Administrar el catálogo desde Notion
- [ ] Publicar en Vercel, con un enlace para actualizar la web desde Notion
- [ ] SEO: una página propia por producto, vista previa al compartir, datos estructurados, mapa del sitio y `robots.txt`
- [ ] Estados de espera y aviso de error cuando el catálogo demora o no carga
- [ ] Accesibilidad: revisar contraste, teclado y lector de pantalla
- [ ] Pruebas automáticas con GitHub Actions: precios, bolsa y mensaje de WhatsApp
- [ ] Versión en español e inglés
- [ ] Migrar el catálogo a Sanity
