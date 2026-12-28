// Prépare dist/, le dossier à mettre en ligne (Netlify, GitHub Pages…).
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const racine = path.join(__dirname, '..');
const dist = path.join(racine, 'dist');
const CONTENU = ['index.html', 'sources.html', '404.html', 'manifest.webmanifest', 'sw.js', '_headers', 'css', 'js', 'fonts', 'icons'];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const f of CONTENU) fs.cpSync(path.join(racine, f), path.join(dist, f), { recursive: true });

// La version du cache hors ligne est l'empreinte de tous les fichiers.
const empreinte = crypto.createHash('sha256');
for (const f of fs.readdirSync(dist, { recursive: true }).sort()) {
  const chemin = path.join(dist, f);
  if (fs.statSync(chemin).isFile()) empreinte.update(f).update(fs.readFileSync(chemin));
}
const version = 'simloire-' + empreinte.digest('hex').slice(0, 10);
const sw = path.join(dist, 'sw.js');
const avant = fs.readFileSync(sw, 'utf8');
const apres = avant.replace(/const VERSION = '[^']*'/, `const VERSION = '${version}'`);
if (apres === avant) throw new Error('VERSION introuvable dans sw.js');
fs.writeFileSync(sw, apres);
console.log(`dist/ prêt (${version})`);
