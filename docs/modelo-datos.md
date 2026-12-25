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
        string slug PK "sale del nombre"
        string categoria_slug FK
        string nombre
        string descripcion
        string publico "Mujer, Varon, Unisex"
        string material "opcional"
        string origen "opcional"
        boolean destacado
        string estado "Borrador, Publicado, Oculto"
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
- Solo se publica lo que tiene `estado = Publicado`.

## Equivalencia en cada CMS

| Entidad | Notion | Sanity |
|---|---|---|
| Categoría | Base de datos | Documento |
| Producto | Filas de la base Productos con el mismo *Nombre* | Documento |
| Variante | Una fila de la base Productos | Lista dentro de Producto |
| Imagen | Columna *Imagen* de cada fila | Imagen con texto alternativo dentro de cada variante |
| Configuración | Base de datos con una sola fila | Documento único |

El sitio lee siempre la misma forma de datos; solo cambia el adaptador de Notion o Sanity.

## Cómo llega a la web

`npm run catalogo` lee las bases de Notion, revisa que los datos estén completos y que cada variante tenga su imagen, prepara las fotos que cambiaron y escribe `data/productos.json`, que es lo que lee la web. No edites ese JSON a mano.

El script busca las bases y las columnas por su nombre: si cambias uno en Notion, se detiene y avisa.

### Inglés

Los textos en inglés son opcionales. `data/productos.json` los guarda en `en`, dentro de cada producto, variante, categoría y configuración. Al publicar, `scripts/localizar.mjs` arma un catálogo por idioma: `productos.json` y `productos-en.json`. El slug y el SKU son los mismos en los dos, así que la bolsa se comparte.

| Texto | Dónde se traduce en Notion |
|---|---|
| Nombre y descripción del producto | Columnas en inglés de Productos, en una sola fila |
| Color, talla, material y público | Base Traducciones, una fila por valor |
| Categorías y portada | Columnas en inglés de sus bases |

### La base Productos

Hay una sola tabla para administrar todo: cada fila es una talla y un color, con su foto y su precio. El script agrupa las filas por *Nombre* y calcula lo demás:

| Dato | Cómo se obtiene |
|---|---|
| Slug | Del nombre: «Torito de Pucará» → `torito-de-pucara` |
| SKU y ruta de la foto | Del nombre, el color y la talla |
| Texto alternativo | Del nombre, el color y la talla |
| Portada | El primer color, en su talla más grande |
| Orden de productos | Por categoría y luego por nombre |
| Orden de colores y tallas | El de las opciones de cada columna en Notion |

- *Categoría*, *Descripción*, *Material*, *Origen* y *Público* son del producto: pueden quedar vacíos en algunas filas, pero no ser distintos.
- Basta marcar *Destacado* en una fila para destacar el producto.
- No puede haber dos filas con el mismo nombre, color y talla.
- Cambiar el nombre de un producto cambia también su enlace.

Los CSV de `datos/` y `scripts/cargar-notion.mjs` son de la primera carga, cuando productos y variantes estaban en bases separadas. Al pasar a Sanity cambia solo la lectura.
