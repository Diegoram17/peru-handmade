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

HTML, CSS y JavaScript, sin frameworks ni dependencias. El catálogo se edita en Notion y un script lo convierte en el JSON que lee la web:

```
Notion  →  scripts/generar-datos.mjs  →  data/productos.json  →  páginas
```

| Carpeta | Contenido |
|---|---|
| `datos/` | CSV de la carga inicial a Notion; ya no se editan |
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

Requiere Node.js 20.6 o superior y un archivo `.env` en la raíz, que nunca se sube al repositorio:

```
NOTION_TOKEN=clave de la integración
NOTION_PAGINA=enlace de la página del catálogo
```

Después de editar en Notion, vuelve a generar el catálogo:

```bash
node --env-file=.env scripts/generar-datos.mjs
```

Si falta un dato o una foto, el script muestra qué corregir y deja el JSON como estaba.

## Próximos pasos

- [x] Administrar el catálogo desde Notion
- [ ] Publicar en Vercel
- [ ] Migrar el catálogo a Sanity
