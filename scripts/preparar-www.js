// Prepara la carpeta www/ del APK: la app va DENTRO del APK (abre al instante, sin barra de navegador).
// Copia index.html, config.js y las bases de la Biblioteca, y marca la versión (OCTAVIA_BUILD)
// para que la app avise cuando haya una versión nueva publicada.
// Si se define OCTAVIA_URL, en cambio, el APK abre ese sitio (modo antiguo).
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const www = path.join(raiz, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'biblioteca'), { recursive: true });
fs.copyFileSync(path.join(raiz, 'config.js'), path.join(www, 'config.js'));
for (const f of ['repertorio_piano.json', 'repertorio_lirico.json']) {
  const src = path.join(raiz, 'biblioteca', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(www, 'biblioteca', f));
}
// Fundamentos («¿Por qué lo hacemos así?»): datos editables, también dentro del APK
fs.mkdirSync(path.join(www, 'data'), { recursive: true });
if (fs.existsSync(path.join(raiz, 'data', 'fundamentos.json'))) fs.copyFileSync(path.join(raiz, 'data', 'fundamentos.json'), path.join(www, 'data', 'fundamentos.json'));
// pdf.js (partitura anotable) va dentro del APK, igual que en la web
fs.mkdirSync(path.join(www, 'vendor', 'pdfjs'), { recursive: true });
for (const f of ['pdf.min.js', 'pdf.worker.min.js']) {
  const src = path.join(raiz, 'vendor', 'pdfjs', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(www, 'vendor', 'pdfjs', f));
}
// Librería de Supabase, letra e íconos: también dentro del APK, para que abra sin internet
for (const d of ['supabase', 'fonts', 'icono']) fs.cpSync(path.join(raiz, 'vendor', d), path.join(www, 'vendor', d), { recursive: true });
fs.copyFileSync(path.join(raiz, 'manifest.webmanifest'), path.join(www, 'manifest.webmanifest'));
const build = (process.env.OCTAVIA_BUILD || '').trim();
let html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
if (build) {
  const marca = "window.OCTAVIA_BUILD='';";
  if (!html.includes(marca)) throw new Error('No encuentro la marca de versión en index.html');
  html = html.replace(marca, "window.OCTAVIA_BUILD='" + build.replace(/[^\w.-]/g, '') + "';");
}
fs.writeFileSync(path.join(www, 'index.html'), html);
const cfgPath = path.join(raiz, 'capacitor.config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const url = (process.env.OCTAVIA_URL || '').trim();
cfg.server = { androidScheme: 'https' };
if (url) {
  if (!/^https:\/\//.test(url)) throw new Error('OCTAVIA_URL debe empezar con https://');
  cfg.server.url = url;
  cfg.server.allowNavigation = [new URL(url).host, '*.supabase.co'];
  console.log('El APK abrirá ' + url);
} else {
  console.log('La app va dentro del APK' + (build ? ' (versión ' + build + ')' : '') + '.');
}
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
