# Marca: Peru Handmade

**Nombre:** Peru Handmade, sin subtítulo.
**Idea:** un sol andino con una huella digital en el centro. Cada pieza lleva la mano de quien la hizo.

## Colores

Tomados del logo y ajustados para pantalla. El contraste se mide sobre Blanco.

| Nombre | Hex | Uso | Contraste |
|---|---|---|---|
| Blanco | `#FFFFFF` | Fondo general | n/a |
| Gris cálido | `#F3F2EF` | Formularios y avisos | n/a |
| Café | `#4B2419` | Títulos, texto y botones | 13:1 |
| Café suave | `#6B4A3E` | Texto secundario | 7:1 |
| Terracota | `#A8482C` | Enlaces, contador de la bolsa y botones al pasar el cursor | 6:1 |
| Terracota oscura | `#8C3820` | Totales de la bolsa y confirmación al agregar | 8:1 |
| Ocre | `#C08A2E` | Adornos y líneas | 2.7:1, **nunca para texto** |
| Borde | `#857A72` | Bordes de campos y opciones | 4:1 |
| Error | `#8A1029` | Solo avisos de error, siempre con ícono | 8:1 |

## Tipografía

- **Todo el sitio:** Alegreya Sans, de Huerta Tipográfica (Argentina), cercana al «HANDMADE» del logo. 800 en títulos, 700 en botones y nombres, 400 en texto. Se agranda un 12 % con `size-adjust` para que se lea como el tamaño indicado.
- Una sola familia: la jerarquía sale del tamaño y del peso.
- Se sirven desde el propio sitio, sin Google Fonts.

## Composición

- La portada son tres fotos a todo el ancho que pasan solas, con flechas a los lados y puntos abajo. La foto se desliza hacia el lado de la flecha, se acerca despacio y luego sube su texto. Las fotos se eligen en `FOTOS_PORTADA`, en `js/vistas.js`; los títulos salen de Sanity y el texto breve de cada foto está en `texto_lamina`, en `js/idioma.js`.
- Fotos y bloques con esquinas rectas; botones y campos, casi rectos (2 px).
- Líneas finas para separar, sin tarjetas con sombra, íconos decorativos ni bloques de color.
- La guarda de rombos aparece una vez, sobre el pie.
- Al abrir cada página y al bajar, hasta el pie, las piezas suben y aparecen una tras otra. Con «reducir movimiento» activado en el sistema, todo queda quieto.
- El resto del movimiento explica algo: la foto que pasa del catálogo a la ficha, las piezas que cambian de orden, la confirmación al agregar.

## Logo

| Archivo en `img/marca/` | Uso |
|---|---|
| `sello.webp` | Pie de página |
| `sello-128.webp` | Encabezado, junto al nombre escrito como texto |
| `favicon-48.png` | Pestaña del navegador: solo la huella, porque el sol completo no se lee |
| `apple-touch-icon.png` | Icono al guardar la web en el móvil |


El original es un JPEG de 1024 px (`Logo_peru_handmade.jpeg`). Sirve para la web; para imprimir hace falta un vector.

## Tono

Cercano y concreto: qué es, de dónde viene y cuánto cuesta. No se afirma un material, un origen o un proceso que no esté confirmado para esa pieza.
