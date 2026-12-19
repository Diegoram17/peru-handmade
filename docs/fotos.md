# Fotos de producto

Una foto base por producto, generada con IA, de la que salen sus variantes. Formato vertical 3:4.

## Archivos

- **Originales:** `imagenes_handmade/<producto>/`, con una imagen por variante: `<color>-<tamaño>.jpg` (`negro-s.jpg`, `rojo-grande.jpg`), solo `<color>.jpg` o `<tamaño>.jpg` si hay una sola opción, o `principal.jpg` si no hay ninguna.
- **Colores y tamaños:** salen de la misma foto y conservan el encuadre; solo cambia el tono o el tamaño de la pieza.
- **Versión web:** `img/productos/<producto>/<archivo>-<ancho>.webp`, en 432 y 864 px.
- **Vínculo con el catálogo:** base Variantes en Notion. En *Imagen* va la foto original (JPG, PNG o WebP) y en *Foto*, la ruta de la versión web dentro de `img/`. En una variante nueva, *Foto* puede quedar vacía: la ruta se arma con el slug del producto y el SKU.
- **Conversión:** `npm run catalogo` descarga las fotos que cambiaron y crea la versión web. Lo que no sea 3:4 se recorta desde el centro. `data/fotos.json` registra de qué archivo salió cada una; no se edita a mano.

## Estilo común

Se agrega al final de cada descripción para que las 20 parezcan de la misma sesión:

> Realistic e-commerce product photograph, single product centered and fully visible, plain warm off-white background (#F7F3EA), soft natural window light from the left, gentle contact shadow, true-to-life handmade texture with small natural irregularities, sharp focus, 50mm lens, vertical 3:4. No people, no text, no logos, no labels, no watermark, no extra props.

## Descripciones

| Archivo | Descripción |
|---|---|
| `chompa-de-llamas` | Cream crew-neck knitted alpaca-blend sweater with one horizontal band of dark brown llamas across the chest, laid flat, sleeves slightly folded |
| `poncho-andino` | Black handwoven wool Andean poncho with multicolor geometric bands and fringed edges, hanging open on a simple wooden rod, full diamond drape visible |
| `ruana-tejida` | Beige woven open-front ruana wrap with thin terracotta stripes along the edges, draped on a plain wooden hanger |
| `chaleco-bordado` | Black wool sleeveless women's vest with colorful hand-embroidered flowers on both front panels, on a plain wooden hanger |
| `chullo-con-orejeras` | Red knitted Andean chullo hat with earflaps, geometric pattern bands, braided ties and small pompoms, standing upright |
| `chalina-de-llamas` | Dusty pink woven scarf with a central ochre and brown band showing white llamas, fringed ends, neatly folded once |
| `bolso-de-manta-andina` | Shoulder tote bag made from multicolor striped Andean aguayo wool cloth, zipper top and fabric strap, standing upright |
| `vincha-tejida` | Wide brown and cream knitted ear-warmer headband with Andean geometric pattern, standing as a ring |
| `manta-andina` | Red handwoven Andean wool blanket with multicolor stripes and geometric figures, neatly folded in a thick square stack with one corner turned |
| `funda-de-cojin` | Square 45 cm cushion with terracotta woven wool cover and cream Andean diamond pattern, upright front view |
| `camino-de-mesa` | Long narrow red woven table runner with ochre and dark stripes and fringed ends, partly rolled with one end extended |
| `tapiz-de-pared` | Rectangular vertical handwoven wool wall tapestry with Andean stepped geometric design in earth tones, hanging from a thin wooden rod, front view |
| `torito-de-pucara` | Traditional Peruvian Torito de Pucara ceramic bull figurine, cream glaze with painted brown and green spirals and flowers, curved tail, small handle on the back, three-quarter view |
| `retablo-ayacuchano` | Traditional Peruvian retablo from Ayacucho, small wooden box with a gabled top and two open doors painted with colorful flowers, two levels inside with small modeled figures of musicians and farmers |
| `mate-burilado` | Peruvian mate burilado, round dried gourd with finely engraved scenes of rural Andean life in burnt brown tones on natural golden skin |
| `plato-de-chulucanas` | Round 25 cm decorative ceramic plate in Peruvian Chulucanas style, cream, terracotta and smoky black geometric design, polished surface, upright on a minimal stand |
| `aretes-de-sol` | Pair of silver dangle earrings shaped like an Andean sun with pointed rays, French hooks, lying side by side, macro product shot |
| `pulsera-tejida` | Thin woven cotton bracelet with multicolor Andean geometric pattern and adjustable sliding-knot cords, laid in a loose circle, macro product shot |
| `collar-de-semillas` | Necklace of glossy red and black huayruro seeds strung on dark cord, laid in a soft oval, full necklace visible |
| `anillo-chakana` | Silver ring with a flat front engraved with the chakana stepped Andean cross, three-quarter view, macro product shot |

## Control de cada foto

- La pieza coincide con el nombre, el color y la descripción del catálogo.
- No hay letras, logos ni piezas duplicadas.
- El fondo y la luz se parecen a los del resto.
- El original se sube a la columna *Imagen* en Notion y la versión web se genera a partir de él.
