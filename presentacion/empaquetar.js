/* =========================================================================
   EMPAQUETAR · genera un único HTML autocontenido para reenviar
   Uso (desde esta carpeta):   node empaquetar.js
   Resultado: ../WS01_Workshop_Comercial.html  (estilos, scripts e imágenes
   incrustados; solo las tipografías se cargan de Google Fonts).
   ========================================================================= */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, '..', 'WS01_Workshop_Comercial.html');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };
const cache = {};

function dataUri(file) {
  if (cache[file]) return cache[file];
  if (!fs.existsSync(file)) { console.warn('No existe:', path.relative(ROOT, file)); return null; }
  const ext = path.extname(file).toLowerCase();
  return (cache[file] = 'data:' + (MIME[ext] || 'application/octet-stream') + ';base64,' + fs.readFileSync(file).toString('base64'));
}
// url(...) dentro de CSS o estilos en línea; base = carpeta desde la que se resuelve la ruta
function inlineUrls(text, base) {
  return text.replace(/url\((['"]?)(?!data:|https?:|#)([^'")]+)\1\)/g, (m, q, p) => {
    const uri = dataUri(path.resolve(base, p));
    return uri ? 'url(' + uri + ')' : m;
  });
}

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// Hojas de estilo locales → <style>
html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (m, href) => {
  const file = path.join(ROOT, href);
  return '<style>\n' + inlineUrls(fs.readFileSync(file, 'utf8'), path.dirname(file)) + '\n</style>';
});

// Scripts locales → <script> en línea
html = html.replace(/<script( type="text\/ws01")? src="(js\/[^"]+)"><\/script>/g, (m, type, src) => {
  let js = fs.readFileSync(path.join(ROOT, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  // Rutas de imagen escritas como texto en JavaScript ('img/...')
  js = js.replace(/(['"])(img\/[^'"]+\.(?:png|jpe?g|webp|svg|gif))\1/gi, (m, q, p) => {
    const uri = dataUri(path.join(ROOT, p));
    return uri ? q + uri + q : m;
  });
  return '<script' + (type || '') + '>\n' + js + '\n</script>';
});

// Imágenes: src="img/..." y href="img/..." (incluye <image> de SVG)
html = html.replace(/\b(src|href)="(img\/[^"]+)"/g, (m, attr, p) => {
  const uri = dataUri(path.join(ROOT, p));
  return uri ? attr + '="' + uri + '"' : m;
});

// Fondos en estilos en línea (--img:url(../img/...)): se escribieron relativos a css/
html = html.replace(/style="([^"]*url\([^"]*)"/g, (m, st) => 'style="' + inlineUrls(st, path.join(ROOT, 'css')) + '"');

fs.writeFileSync(OUT, html);
const mb = (fs.statSync(OUT).size / 1048576).toFixed(1);
const left = (html.match(/(src|href)="img\//g) || []).length + (html.match(/url\((\.\.\/)?img\//g) || []).length;
console.log('Listo:', OUT, '·', mb, 'MB ·', Object.keys(cache).length, 'imágenes incrustadas · rutas sin resolver:', left);
