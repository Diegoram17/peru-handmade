# Modelo de datos

```mermaid
erDiagram
    CATEGORIA ||--o{ PRODUCTO : agrupa
    PRODUCTO ||--|{ VARIANTE : "se ofrece en"
    VARIANTE ||--|{ IMAGEN : "tiene su propia"

    CATEGORIA {
        string slug PK
        string nombre
        string descripcion
        int orden
    }
    PRODUCTO {
        string slug PK "es el enlace"
        string categoria_slug FK
        string nombre
        string descripcion
        string publico "Mujer, Varon, Unisex"
        string material "opcional"
        string origen "opcional"
        boolean destacado
    }
    VARIANTE {
        string sku PK
        string producto_slug FK
        string talla
        string color "opcional"
        decimal precio "soles"
        boolean disponible
    }
    IMAGEN {
        string id PK
        string variante_sku FK
        string archivo
        string texto_alternativo
        int orden "dentro del producto; la 1 es la portada"
    }
    CONFIGURACION {
        string id PK "un solo registro"
        string whatsapp
        string aviso_superior
        string titulo_portada
        string texto_portada
    }
```

## Decisiones

- **Los pedidos no se guardan.** La bolsa vive en el navegador y el pedido sale por WhatsApp; así no se almacenan datos personales.
- **Pieza hecha por pedido:** `disponible` es sí o no; no hay conteo de stock.
- **Cada variante lleva su precio**, aunque se repita entre tallas y colores.
- **Cada variante tiene su propia imagen.** Negro en S y negro en L son dos imágenes distintas. Al elegir color y tamaño, la página busca esa variante y muestra su imagen y su precio.
- **Mismo encuadre en todas las imágenes de un producto:** entre ellas solo cambia el color o el tamaño de la pieza. La diferencia de tamaño es orientativa, no una medida exacta.
- Solo sale en la web lo que está publicado en Sanity; los borradores no.

## Dónde está cada dato en Sanity

| Entidad | Sanity |
|---|---|
| Categoría | Documento |
| Producto | Documento |
| Variante | Lista *Presentaciones*, dentro del producto |
| Imagen | Campo *Foto* de cada presentación |
| Color, talla y material | Documentos que los productos eligen de una lista |
| Configuración | Documento único, *Portada y WhatsApp* |

Los campos y sus reglas están en `panel/esquemas/index.js`. Las páginas no leen Sanity directamente, sino `data/productos.json`: solo `scripts/generar-datos.mjs` y `scripts/armar-catalogo.mjs` dependen de él. El proyecto y el conjunto de datos están en `panel/proyecto.js`; no son claves.

**Todo lo publicado en Sanity se puede leer sin contraseña**, como en la web. No guardes ahí datos de clientes, costos ni notas internas.

## Cómo llega a la web

`npm run catalogo` lee Sanity, revisa que los datos estén completos y que cada variante tenga su imagen, prepara las fotos que cambiaron y escribe `data/productos.json`, que es lo que lee la web. No edites ese JSON a mano.

Al publicar en el panel, el webhook «Actualizar la web» de Sanity avisa a Vercel, que ejecuta `scripts/construir.sh`. El webhook está en la sección *API* del proyecto, en sanity.io/manage, y guarda la dirección secreta de Vercel, que no va en el repositorio. Si la web no se actualiza, ahí se ve si el aviso salió, y el registro de Vercel dice si faltó algún dato.

| Dato | Cómo se obtiene |
|---|---|
| Slug | Campo *Enlace* del producto; se genera del nombre, y cambiar el nombre no lo cambia |
| SKU y ruta de la foto | Del enlace, el color y la talla |
| Texto alternativo | Del nombre, el color y la talla |
| Portada | El primer color, en su talla más grande |
| Orden de productos | Por categoría y luego por nombre |
| Orden de colores y tallas | Campo *Orden* de cada color y talla |

### Inglés

Los textos en inglés son opcionales. `data/productos.json` los guarda en `en`, dentro de cada producto, variante, categoría y configuración. Al publicar, `scripts/localizar.mjs` arma un catálogo por idioma: `productos.json` y `productos-en.json`. El slug y el SKU son los mismos en los dos, así que la bolsa se comparte.

El público (Mujer, Varón, Unisex) es una lista fija y se traduce en `scripts/armar-catalogo.mjs`.

## De dónde viene

El catálogo se administró en Notion hasta la versión 1.5. `scripts/migrar-notion.mjs` lo pasó a Sanity, y `scripts/cargar-notion.mjs` con los CSV de `datos/` hizo la primera carga a Notion.
