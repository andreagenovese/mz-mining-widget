#!/bin/sh
# Crea lo ZIP da caricare sul Chrome Web Store, con solo i file dell'estensione.
set -e
cd "$(dirname "$0")"
VERSION=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])")
mkdir -p dist
OUT="dist/mz-mining-widget-$VERSION.zip"
rm -f "$OUT"
zip -q -X "$OUT" manifest.json widget.js widget.css LICENSE icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png
echo "Creato $OUT"
