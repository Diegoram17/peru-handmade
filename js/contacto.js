import './layout.js';
import { enlaceWhatsapp } from './whatsapp.js';

document.querySelector('[data-whatsapp]').href = enlaceWhatsapp('Hola, tengo una consulta.');
// El encabezado se dibuja después de cargar: vuelve a ubicar enlaces como #tallas.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
