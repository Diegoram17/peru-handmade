<img src="img/marca/sello-128.webp" width="96" alt="Logo de Peru Handmade">

# Peru Handmade

Tienda web de artesanía peruana: ropa, accesorios, textiles para el hogar, cerámica y joyería. El cliente elige sus piezas, las agrega a su bolsa y envía el pedido por WhatsApp.

Es un proyecto de portafolio. Los productos, precios y condiciones de venta son de ejemplo, y las fotos se generaron con IA.

## Qué se puede hacer

- Ver 20 productos en 5 categorías, filtrarlos y ordenarlos por precio.
- Elegir color y tamaño: cada una de las 45 variantes tiene su propia foto y su precio.
- Guardar una bolsa en el navegador, sin crear una cuenta.
- Enviar el pedido por WhatsApp con el mensaje ya escrito.
- Preparar una hoja de reclamación y guardarla en PDF.

## Cómo está hecho

HTML, CSS y JavaScript, sin frameworks ni dependencias. El catálogo se edita en archivos CSV y un script lo convierte en el JSON que lee la web:

```
datos/*.csv  →  scripts/generar-datos.mjs  →  data/productos.json  →  páginas
```

| Carpeta | Contenido |
|---|---|
| `datos/` | Catálogo editable: productos, variantes, categorías, imágenes y configuración |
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

Si cambias algo en `datos/`, vuelve a generar el catálogo (requiere Node.js):

```bash
node scripts/generar-datos.mjs
```

## Próximos pasos

- [ ] Administrar el catálogo desde Notion
- [ ] Publicar en Vercel
- [ ] Migrar el catálogo a Sanity
