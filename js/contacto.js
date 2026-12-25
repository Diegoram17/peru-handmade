import './layout.js';
import { enlaceWhatsapp } from './whatsapp.js';

document.querySelector('[data-whatsapp]').href = enlaceWhatsapp('Hola, tengo una consulta.');
