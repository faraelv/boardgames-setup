// Prepara artifact/ a partir de dist/: la misma app de Ronda Cero lista para publicarse
// como página de Claude (para consultarla en el PC). Ejecutar después de build.mjs.
// - Quita lo que solo sirve a la PWA instalada (manifest, service worker, metas de móvil).
// - La página va sin <html>/<head>/<body>: el esqueleto lo pone el artefacto al publicar.
// - artifact/files.json lista los ficheros que acompañan a la página.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist', OUT = 'artifact';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const version = html.match(/data-version="([^"]+)"/)?.[1] ?? 'artefacto';
html = html
  .replace(/<!doctype html>\s*/i, '')
  .replace(/<html[^>]*>\s*/i, '').replace(/<\/html>\s*/i, '')
  .replace(/<head>\s*/i, '').replace(/<\/head>\s*/i, '')
  .replace(/<body[^>]*>\s*/i, '').replace(/<\/body>\s*/i, '')
  .replace(/<meta charset[^>]*>\s*/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/i, '')
  .replace(/<meta name="theme-color"[^>]*>\s*/gi, '')
  .replace(/<link rel="manifest"[^>]*>\s*/i, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/i, '')
  .replace(/<meta name="apple-[^>]*>\s*/gi, '')
  .replace(/<title>([^<]*)<\/title>/, '<title>$1</title>\n<meta name="claude:viewport-fit-sides" content="cover">')
  .replace('<script type="module" src="app.js"></script>',
    `<script>document.documentElement.lang = 'es'; document.documentElement.dataset.version = ${JSON.stringify(version)}; window.RONDA_CERO_ARTIFACT = true;</script>\n<script type="module" src="app.js"></script>`);
fs.writeFileSync(path.join(OUT, 'index.html'), html);

const files = {};
const copy = rel => {
  fs.mkdirSync(path.join(OUT, path.dirname(rel)), { recursive: true });
  fs.copyFileSync(path.join(DIST, rel), path.join(OUT, rel));
  files[rel] = rel;
};
['app.js', 'engine.js', 'games.json', 'icons/icon.svg'].forEach(copy);
for (const f of fs.readdirSync(path.join(DIST, 'covers'))) copy('covers/' + f);
fs.writeFileSync(path.join(OUT, 'files.json'), JSON.stringify(files, null, 1));
console.log(`artefacto listo en ${OUT}/ · versión ${version} · ${Object.keys(files).length} ficheros`);
