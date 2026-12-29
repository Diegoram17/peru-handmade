// Con la perspectiva «drafts» se ven también los borradores; _originalId dice si el documento es uno.
export const CONSULTA_VITRINA = `{
  "categorias": *[_type == "categoria"] | order(orden asc){ _id, nombre },
  "productos": *[_type == "producto"] | order(categoria->orden asc, nombre asc){
    "id": _id, nombre, destacado, "categoria": categoria._ref,
    "borrador": _originalId in path("drafts.**"),
    "foto": variantes[defined(imagen.asset)][0].imagen.asset->url,
    "variantes": coalesce(variantes[]{ precio, "disponible": coalesce(disponible, false) }, [])
  }
}`;
