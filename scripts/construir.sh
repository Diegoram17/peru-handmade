#!/usr/bin/env bash
# Lo ejecuta Vercel en cada publicación: actualiza el catálogo desde Notion y deja en dist/ solo los archivos de la web.
# Si Notion tiene un error, se detiene y la web publicada queda como estaba.
set -euo pipefail

node scripts/generar-datos.mjs

rm -rf dist
mkdir -p dist/data
cp -r ./*.html css js fonts img dist/
cp data/productos.json dist/data/
