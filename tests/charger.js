// Charge js/modele.js et js/donnees.js dans un contexte isolé, comme le ferait la page.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function chargerJeu() {
  const ctx = vm.createContext({ Math, JSON, Object, Array, String, Number });
  for (const f of ['modele.js', 'donnees.js']) {
    const code = fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
    vm.runInContext(code, ctx, { filename: f });
  }
  // les déclarations const/let du haut des fichiers ne sont lisibles que par le contexte lui-même
  const get = (nom) => vm.runInContext(nom, ctx);
  return { ctx, get };
}

module.exports = { chargerJeu };
