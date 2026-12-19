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
        string codigo PK "PON-VAR-001"
        string slug UK
        string categoria_slug FK
        string nombre
        string descripcion
        decimal precio "soles"
        string publico "Mujer, Varon, Unisex"
        string material "opcional"
        string origen "opcional"
        boolean destacado
        string estado "Borrador, Publicado, Oculto"
    }
    VARIANTE {
        string sku PK
        string producto_codigo FK
        string talla
        string color "opcional"
        decimal precio "opcional, reemplaza al del producto"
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
- **El precio está en el producto.** Una variante solo lleva precio si cuesta distinto.
- **Cada variante tiene su propia imagen.** Negro en S y negro en L son dos imágenes distintas. Al elegir color y tamaño, la página busca esa variante y muestra su imagen y su precio.
- **Mismo encuadre en todas las imágenes de un producto:** entre ellas solo cambia el color o el tamaño de la pieza. La diferencia de tamaño es orientativa, no una medida exacta.
- Solo se publica lo que tiene `estado = Publicado`.

## Equivalencia en cada CMS

| Entidad | Notion | Sanity |
|---|---|---|
| Categoría | Base de datos | Documento |
| Producto | Base de datos | Documento |
| Variante | Base de datos con relación a Producto | Lista dentro de Producto |
| Imagen | Propiedades *Imagen* (archivo original), *Foto* (ruta en la web), *Descripción de foto* y *Portada* en cada variante | Imagen con texto alternativo dentro de cada variante |
| Configuración | Base de datos con una sola fila | Documento único |

El sitio lee siempre la misma forma de datos; solo cambia el adaptador de Notion o Sanity.

## Cómo llega a la web

`npm run catalogo` lee las bases de Notion, revisa que los datos estén completos y que cada variante tenga su imagen, prepara las fotos que cambiaron y escribe `data/productos.json`, que es lo que lee la web. No edites ese JSON a mano.

El script busca las bases y las columnas por su nombre: si cambias uno en Notion, se detiene y avisa. La columna *Orden* de Productos y Variantes define en qué orden aparecen en la web.

Los CSV de `datos/` son la carga inicial, hecha con `scripts/cargar-notion.mjs`. Al pasar a Sanity cambia solo la lectura.
