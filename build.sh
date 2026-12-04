#!/bin/sh
# Builds the files the app actually loads: one minified script and one minified stylesheet.
# Sources stay readable; run this before every deploy.
set -e
cd "$(dirname "$0")"
ESB=${ESBUILD:-../node_modules/.bin/esbuild}
cat adhan.js prayer.js i18n.js scenes.js dhikr.js journey.js app.js learn.js search.js listen.js calendar.js share.js together.js > /tmp/kalima.bundle.js
$ESB /tmp/kalima.bundle.js --minify --target=safari14,chrome90 --charset=utf8 --legal-comments=none --outfile=kalima.min.js --log-level=warning
$ESB style.css --minify --target=safari14,chrome90 --charset=utf8 --outfile=style.min.css --log-level=warning
echo "built: $(wc -c < kalima.min.js) bytes js, $(wc -c < style.min.css) bytes css"
