#!/usr/bin/env bash
# Lo ejecuta Vercel en cada publicación: pasa las pruebas, actualiza el catálogo desde Notion y arma en dist/ la web con sus páginas.
# Si falla una prueba o Notion tiene un error, se detiene y la web publicada queda como estaba.
set -euo pipefail

npm test
node scripts/generar-datos.mjs
node scripts/generar-paginas.mjs
