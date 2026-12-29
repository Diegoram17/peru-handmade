import { Card } from '@sanity/ui';
import { useCallback, useEffect, useState } from 'react';
import { useClient } from 'sanity';
import { IntentLink } from 'sanity/router';
import { CONSULTA_VITRINA } from './datosVitrina.js';
import { Vitrina } from './Vitrina.jsx';

const Editar = ({ id, children }) => <IntentLink intent="edit" params={{ id, type: 'producto' }}>{children}</IntentLink>;
const Crear = (props) => <IntentLink intent="create" params={{ type: 'producto' }} {...props} />;

// Conecta la vitrina con Sanity: trae los productos y se actualiza sola cuando alguien edita.
export function PantallaVitrina() {
  const client = useClient({ apiVersion: '2026-12-01' });
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [vista, publicados] = await Promise.all([
        client.fetch(CONSULTA_VITRINA, {}, { perspective: 'drafts' }),
        client.fetch('*[_type == "producto"]._id', {}, { perspective: 'published' }),
      ]);
      setDatos({ ...vista, productos: vista.productos.map((p) => ({ ...p, publicado: publicados.includes(p.id) })) });
      setError(false);
    } catch {
      setError(true);
    }
  }, [client]);

  useEffect(() => {
    cargar();
    let espera;
    const escucha = client.listen('*[_type in ["producto", "categoria"]]', {}, { includeResult: false, visibility: 'query' })
      .subscribe({ next: () => { clearTimeout(espera); espera = setTimeout(cargar, 600); }, error: () => {} });
    return () => { clearTimeout(espera); escucha.unsubscribe(); };
  }, [client, cargar]);

  // Card pone el fondo y el color de texto del panel, claro u oscuro.
  return (
    <Card height="fill" style={{ height: '100%' }}>
      {datos ? <Vitrina {...datos} Editar={Editar} Crear={Crear} />
        : error ? <p style={{ margin: 0, padding: 32 }}>No se pudieron cargar los productos. <button type="button" onClick={cargar}>Reintentar</button></p>
          : <p style={{ margin: 0, padding: 32 }} role="status">Cargando productos…</p>}
    </Card>
  );
}
