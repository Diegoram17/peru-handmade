import { useMemo, useState } from 'react';

// Productos en tarjetas, con foto, precio y lo que falta revisar. «Editar» y «Crear» son los enlaces del panel.
const ESTILO = `
.vitrina { box-sizing: border-box; height: 100%; overflow: auto; padding: 28px clamp(16px, 3vw, 40px) 56px; font: 400 15px/1.45 Inter, system-ui, sans-serif; }
.vitrina *, .vitrina *::before { box-sizing: border-box; }
.vitrina header { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: center; justify-content: space-between; }
.vitrina h1 { margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.01em; }
.vitrina p { margin: 4px 0 0; opacity: .72; }
.vitrina a { color: inherit; text-decoration: none; }
.vitrina__nuevo { display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 4px; background: #4a2318; color: #fff !important; font-weight: 600; }
.vitrina__nuevo:hover { background: #a8452a; }
.vitrina__filtros { display: flex; flex-wrap: wrap; gap: 8px; margin: 22px 0 24px; }
.vitrina__filtros input { flex: 1 1 220px; max-width: 320px; min-height: 44px; padding: 0 14px; border: 1px solid #8b8480; border-radius: 4px; background: transparent; color: inherit; font: inherit; }
.vitrina__filtros button { min-height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.vitrina__filtros button:hover { border-color: #8b8480; }
.vitrina__filtros button[aria-pressed=true] { border-color: currentColor; font-weight: 600; }
.vitrina ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 28px 20px; margin: 0; padding: 0; list-style: none; }
.vitrina__foto { display: block; position: relative; aspect-ratio: 3 / 4; overflow: hidden; border-radius: 4px; background: #e9e6e1; }
.vitrina__foto img { width: 100%; height: 100%; object-fit: cover; transition: transform .35s cubic-bezier(.2, .7, .2, 1); }
.vitrina li a:hover img { transform: scale(1.05); }
.vitrina li strong { display: block; margin-top: 10px; font-weight: 600; }
.vitrina li span { display: block; }
.vitrina__precio { font-variant-numeric: tabular-nums; }
.vitrina__dato { font-size: 13px; opacity: .72; }
.vitrina .vitrina__aviso { position: absolute; left: 8px; bottom: 8px; padding: 3px 8px; border-radius: 3px; background: #fff; color: #4a2318; font-size: 13px; font-weight: 600; }
.vitrina a:focus-visible, .vitrina button:focus-visible, .vitrina input:focus-visible { outline: 3px solid #c8643f; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .vitrina__foto img { transition: none; } }
`;

const sinTildes = (v) => (v ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function precio(variantes) {
  const precios = variantes.map((v) => v.precio).filter((p) => p > 0);
  if (!precios.length) return 'Sin precio';
  const [menor, mayor] = [Math.min(...precios), Math.max(...precios)];
  return menor === mayor ? `S/ ${menor}` : `S/ ${menor} a S/ ${mayor}`;
}

function aviso({ publicado, borrador, variantes }) {
  if (!publicado) return 'Sin publicar';
  if (borrador) return 'Cambios sin publicar';
  if (variantes.length && variantes.every((v) => !v.disponible)) return 'No disponible';
  return '';
}

export function Vitrina({ productos, categorias, Editar, Crear }) {
  const [categoria, setCategoria] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const visibles = useMemo(() => productos.filter((p) => (!categoria || p.categoria === categoria)
    && sinTildes(p.nombre).includes(sinTildes(busqueda.trim()))), [productos, categoria, busqueda]);
  const pendientes = productos.filter((p) => !p.publicado || p.borrador).length;

  return (
    <div className="vitrina">
      <style>{ESTILO}</style>
      <header>
        <div>
          <h1>Tus productos</h1>
          <p>{productos.length} productos. {pendientes ? `${pendientes} con cambios sin publicar.` : 'Todo está publicado.'}</p>
        </div>
        <Crear className="vitrina__nuevo">Agregar producto</Crear>
      </header>
      <div className="vitrina__filtros">
        <input type="search" aria-label="Buscar producto" placeholder="Buscar producto" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        {[{ _id: '', nombre: 'Todos' }, ...categorias].map((c) => (
          <button key={c._id} type="button" aria-pressed={categoria === c._id} onClick={() => setCategoria(c._id)}>{c.nombre}</button>
        ))}
      </div>
      {visibles.length ? (
        <ul>
          {visibles.map((p) => (
            <li key={p.id}>
              <Editar id={p.id}>
                <span className="vitrina__foto">
                  {p.foto && <img src={`${p.foto}?w=480&h=640&fit=crop&auto=format`} alt="" loading="lazy" />}
                  {aviso(p) && <span className="vitrina__aviso">{aviso(p)}</span>}
                </span>
                <strong>{p.nombre || 'Sin nombre'}</strong>
                <span className="vitrina__precio">{precio(p.variantes)}</span>
                <span className="vitrina__dato">{p.variantes.length === 1 ? '1 presentación' : `${p.variantes.length} presentaciones`}{p.destacado ? ', en la portada' : ''}</span>
              </Editar>
            </li>
          ))}
        </ul>
      ) : <p>No hay productos con esa búsqueda.</p>}
    </div>
  );
}
