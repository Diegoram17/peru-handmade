#!/usr/bin/env bash
# Lo ejecuta Vercel en cada publicación: actualiza el catálogo desde Notion y arma en dist/ la web con sus páginas.
# Si Notion tiene un error, se detiene y la web publicada queda como estaba.
set -euo pipefail

node scripts/generar-datos.mjs
node scripts/generar-paginas.mjs
