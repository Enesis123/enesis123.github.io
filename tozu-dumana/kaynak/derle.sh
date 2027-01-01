#!/bin/sh
# npm i three esbuild  ->  sh derle.sh
cd "$(dirname "$0")" && NODE_PATH="${NODE_PATH:-node_modules}" ${ESBUILD:-npx esbuild} ana.js --bundle --minify --format=esm --target=safari16 --outfile=../oyun.js
