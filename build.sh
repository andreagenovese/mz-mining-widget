#!/bin/sh
# Crea i pacchetti per Chrome e Firefox in dist/.
#   dist/chrome/   e  dist/mz-mining-widget-chrome-X.Y.Z.zip
#   dist/firefox/  e  dist/mz-mining-widget-firefox-X.Y.Z.zip  (da firmare su addons.mozilla.org)
# Il codice è lo stesso: cambia solo il manifest.
set -e
cd "$(dirname "$0")"

FILES="widget.js widget.css LICENSE icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png"
VERSION=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])")

rm -rf dist/chrome dist/firefox
mkdir -p dist/chrome/icons dist/firefox/icons
for f in $FILES; do cp "$f" "dist/chrome/$f"; cp "$f" "dist/firefox/$f"; done

# Chrome: il manifest così com'è.
cp manifest.json dist/chrome/manifest.json

# Firefox: aggiunge l'ID e le impostazioni Gecko, toglie le chiavi solo-Chrome.
python3 - <<'EOF'
import json
m = json.load(open('manifest.json'))
m.pop('minimum_chrome_version', None)
m['browser_specific_settings'] = {
    'gecko': {
        'id': 'mz-mining-widget@andreagenovese.github.io',
        'strict_min_version': '140.0',
        'data_collection_permissions': {'required': ['none']},
    },
    'gecko_android': {'strict_min_version': '142.0'},
}
json.dump(m, open('dist/firefox/manifest.json', 'w'), indent=2, ensure_ascii=False)
EOF

for target in chrome firefox; do
  OUT="dist/mz-mining-widget-$target-$VERSION.zip"
  rm -f "$OUT"
  (cd "dist/$target" && zip -q -X -r "../$(basename "$OUT")" .)
  echo "Creato $OUT"
done
