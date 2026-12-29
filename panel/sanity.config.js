import { esESLocale } from '@sanity/locale-es-es';
import { BasketIcon } from '@sanity/icons/Basket';
import { CogIcon } from '@sanity/icons/Cog';
import { ColorWheelIcon } from '@sanity/icons/ColorWheel';
import { ExpandIcon } from '@sanity/icons/Expand';
import { StackIcon } from '@sanity/icons/Stack';
import { TagIcon } from '@sanity/icons/Tag';
import { ThLargeIcon } from '@sanity/icons/ThLarge';
import { ThListIcon } from '@sanity/icons/ThList';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { Marca } from './componentes/Marca.jsx';
import { PantallaVitrina } from './componentes/PantallaVitrina.jsx';
import { esquemas } from './esquemas/index.js';
import { dataset, projectId } from './proyecto.js';

const SITIO = 'https://peru-handmade.vercel.app';
const RUTAS = { producto: 'productos', categoria: 'categorias' };

// La configuración es un solo documento: no se crea otro, no se duplica ni se borra.
const UNICO = 'configuracion';

export default defineConfig({
  name: 'default',
  title: 'Peru Handmade',
  icon: Marca,
  projectId,
  dataset,
  plugins: [
    esESLocale(),
    structureTool({
      title: 'Todo el catálogo',
      icon: ThListIcon,
      structure: (S) => S.list().title('Catálogo').items([
        S.documentTypeListItem('producto').title('Productos').icon(BasketIcon),
        S.listItem().id('por-categoria').title('Productos por categoría').icon(StackIcon).child(
          S.documentTypeList('categoria').title('Categorías').child((id) => S.documentList().title('Productos')
            .schemaType('producto').apiVersion('2026-12-01')
            .filter('_type == "producto" && categoria._ref == $id').params({ id })),
        ),
        S.divider(),
        S.listItem().id(UNICO).title('Portada y WhatsApp').icon(CogIcon).child(S.document().schemaType(UNICO).documentId(UNICO)),
        S.documentTypeListItem('categoria').title('Categorías').icon(TagIcon),
        S.documentTypeListItem('color').title('Colores').icon(ColorWheelIcon),
        S.documentTypeListItem('talla').title('Tallas y medidas').icon(ExpandIcon),
        S.documentTypeListItem('material').title('Materiales').icon(StackIcon),
      ]),
    }),
  ],
  // La vitrina va primero: es lo que se ve al entrar.
  tools: (herramientas) => [{ name: 'vitrina', title: 'Tus productos', icon: ThLargeIcon, component: PantallaVitrina }, ...herramientas],
  schema: {
    types: esquemas,
    templates: (plantillas) => plantillas.filter((p) => p.schemaType !== UNICO),
  },
  document: {
    comments: { enabled: false },
    actions: (acciones, { schemaType }) => (schemaType === UNICO
      ? acciones.filter(({ action }) => ['publish', 'discardChanges', 'restore'].includes(action))
      : acciones),
    // «Abrir vista previa», en el menú del documento: la página en la web publicada.
    productionUrl: async (previa, { document }) => (RUTAS[document._type] && document.slug?.current
      ? `${SITIO}/${RUTAS[document._type]}/${document.slug.current}/`
      : previa),
  },
  // Funciones para equipos grandes, que aquí solo estorban.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
});
