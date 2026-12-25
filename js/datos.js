// Catálogo que comparten las páginas, y las piezas de interfaz de vistas.js.
// Solo lo importan las páginas que lo necesitan (producto, listado y bolsa): quien lo importa espera a que
// cargue. Mientras tanto sus controles están desactivados, y si falla se puede reintentar sin recargar.
import { idioma, t, texto } from './vistas.js';
import { enlaceWhatsapp } from './whatsapp.js';
export * from './vistas.js';

const ARCHIVO = idioma === 'en' ? '/data/productos-en.json' : '/data/productos.json';
const LIMITE = 8000; // por intento, en milisegundos
const INTENTOS = 2;
const PAUSA = 1000; // entre un intento y otro
const DEMORA = 500; // antes de mostrar el mensaje de espera, para que no parpadee si carga rápido

const esperar = (ms) => new Promise((listo) => { setTimeout(listo, ms); });

async function descargar(cache) {
  const r = await fetch(ARCHIVO, { cache, signal: AbortSignal.timeout(LIMITE) });
  if (!r.ok) throw new Error(`No se pudo leer el catálogo (${r.status})`);
  const datos = await r.json();
  if (!Array.isArray(datos?.productos) || !Array.isArray(datos.categorias)) throw new Error('El catálogo está incompleto');
  return datos;
}

async function intentar(cache) {
  for (let intento = 1; ; intento += 1) {
    try {
      // Después de un fallo se ignora la copia guardada en el navegador: podría ser la dañada.
      return await descargar(intento === 1 ? cache : 'reload');
    } catch (error) {
      console.error(error);
      if (intento === INTENTOS) return null;
      await esperar(PAUSA);
    }
  }
}

async function cargar() {
  const main = document.querySelector('main');
  const raiz = document.documentElement;
  // El aviso va junto a los controles que no responden; en la bolsa, debajo del título.
  const aviso = document.createElement('div');
  aviso.className = 'carga';
  aviso.setAttribute('role', 'status');
  const vecino = main.querySelector('.compra, .filtros');
  if (vecino) vecino.after(aviso);
  else main.append(aviso);

  const mostrarEspera = () => {
    raiz.classList.add('esperando');
    aviso.innerHTML = `<p class="aviso">${texto(main.dataset.espera)}</p>`;
  };

  const reloj = setTimeout(mostrarEspera, DEMORA);
  let datos = await intentar('default');
  clearTimeout(reloj);

  while (!datos) {
    raiz.classList.add('esperando');
    aviso.innerHTML = `<div class="aviso aviso--error">
      <p>${texto(main.dataset.error)} ${t('revisa_conexion')}</p>
      <div class="acciones"><button class="boton" type="button">${t('reintentar')}</button>
        <a class="enlace" href="${texto(enlaceWhatsapp(t('consulta_error')))}" target="_blank" rel="noopener">${t('escribir_whatsapp')}</a></div>
    </div>`;
    await new Promise((clic) => { aviso.querySelector('button').addEventListener('click', clic, { once: true }); });
    // El botón desaparece: el foco pasa al contenido para no perder el lugar con el teclado.
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
    mostrarEspera();
    datos = await intentar('reload');
  }

  aviso.remove();
  raiz.classList.remove('esperando');
  raiz.classList.add('lista');
  return datos;
}

export const catalogo = await cargar();
