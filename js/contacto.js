import './layout.js';
import { t } from './idioma.js';
import { enlaceWhatsapp } from './whatsapp.js';

document.querySelector('[data-whatsapp]').href = enlaceWhatsapp(t('consulta'));
