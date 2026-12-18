// La bolsa vive solo en este navegador: [{ sku, cantidad }].
const CLAVE = 'peru-handmade:bolsa';
export const MAXIMO = 20;

export function leer() {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(lista) ? lista.filter((i) => i?.sku && Number.isInteger(i.cantidad) && i.cantidad > 0) : [];
  } catch {
    return [];
  }
}

// Deja una variante en la cantidad indicada; con 0 la quita. Devuelve false si no se pudo guardar.
export function cambiar(sku, cantidad) {
  const lista = leer();
  const nueva = Math.min(MAXIMO, Math.max(0, cantidad));
  const item = lista.find((i) => i.sku === sku);
  if (item) item.cantidad = nueva;
  else lista.push({ sku, cantidad: nueva });
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista.filter((i) => i.cantidad > 0)));
  } catch {
    return false;
  }
  dispatchEvent(new Event('bolsa'));
  return true;
}

export const agregar = (sku, cantidad) =>
  cambiar(sku, (leer().find((i) => i.sku === sku)?.cantidad ?? 0) + cantidad);

export const vaciar = () => leer().forEach((i) => cambiar(i.sku, 0));

export const total = () => leer().reduce((suma, i) => suma + i.cantidad, 0);
