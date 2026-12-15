// Tests du modèle SimLoire : ils protègent le message pédagogique quand on retouche les chiffres.
// Lancer avec : npm test   (ou : node --test tests/*.test.js)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chargerJeu } = require('./charger.js');

const { get } = chargerJeu();
const simulate = get('simulate');
const score = get('score');
const freshP = get('freshP');
const SCEN = get('SCEN');
const LEVELS = get('LEVELS');
const ZONES = get('ZONES');
const NODES = get('NODES');
const CR = get('CR');

const ETE = [6, 7, 8]; // juillet, août, septembre
const partie = (niveau) => freshP(SCEN[0], niveau);
const jouer = (P) => { const r = simulate(P); return { r, s: score(r, P) }; };

test('la simulation donne 12 mois de débits positifs à chaque station', () => {
  LEVELS.forEach((_, niveau) => {
    const { r } = jouer(partie(niveau));
    NODES.forEach((n) => {
      assert.equal(r.nodes[n.id].length, 12, n.name);
      r.nodes[n.id].forEach((q) => assert.ok(Number.isFinite(q) && q > 0, `${n.name} : ${q}`));
    });
  });
});

test('les notes restent entre 0 et 100', () => {
  LEVELS.forEach((_, niveau) => {
    const { s } = jouer(partie(niveau));
    for (const k of ['mil', 'aep', 'agri', 'ene', 'ind', 'loi', 'glob']) {
      assert.ok(s[k] >= 0 && s[k] <= 100, `${LEVELS[niveau].id} ${k} = ${s[k]}`);
    }
  });
});

test("l'année moyenne sans action ne connaît aucun mois de crise", () => {
  assert.equal(jouer(partie(0)).s.crisis, 0);
});

test('une année sèche sans aucune action donne au moins un mois de crise', () => {
  // « Comme en 2026 » et « Climat 2100 » : sans rien faire, on ne doit pas gagner
  for (const niveau of [1, 2]) {
    const { s } = jouer(partie(niveau));
    assert.ok(s.crisis >= 1, `${LEVELS[niveau].id} : ${s.crisis} mois de crise`);
    assert.ok(s.glob < LEVELS[niveau].goal, `${LEVELS[niveau].id} : ${s.glob} sans rien faire`);
  }
});

test("plus l'année est difficile, moins il y a d'eau l'été à Montjean", () => {
  const aout = LEVELS.map((_, niveau) => jouer(partie(niveau)).r.nodes.MON[7]);
  assert.ok(aout[0] > aout[1] && aout[1] > aout[2], aout.join(' > '));
});

// Remarque : le débit MESURÉ en juillet peut baisser un peu après un aménagement nature,
// parce que la rivière plus haute lève des restrictions (on prélève plus) et que les
// barrages relâchent moins. On teste donc l'eau produite par le bassin et les résultats.
for (const action of ['haies', 'zh', 'meandre', 'tourb', 'desimp', 'recharge']) {
  test(`« ${action} » rend de l'eau l'été et n'aggrave jamais le bilan`, () => {
    LEVELS.forEach((_, niveau) => {
      const P0 = partie(niveau);
      const { r: base, s: s0 } = jouer(P0);
      ZONES.forEach((z) => {
        for (let lv = 1; lv <= 3; lv++) {
          const P = partie(niveau);
          P.z[z.id][action] = lv;
          const { r, s } = jouer(P);
          const ou = `${LEVELS[niveau].id}, ${z.name} x${lv}`;
          ETE.forEach((m) => assert.ok(r.nat[z.id][m] >= base.nat[z.id][m] - 1e-9, `${ou}, mois ${m + 1}`));
          assert.ok(s.def <= s0.def + 1e-9, `${ou} : plus d'eau manquante`);
          assert.ok(s.crisis <= s0.crisis, `${ou} : plus de mois de crise`);
          assert.ok(s.glob >= s0.glob, `${ou} : équilibre ${s0.glob} -> ${s.glob}`);
        }
      });
    });
  });
}

test("les gestes des habitants réduisent l'eau manquante", () => {
  const P = partie(1);
  const avant = jouer(P).s.def;
  const ancien = { ...CR };
  try {
    Object.assign(CR, { aep: 0.2, irr: 0.2, ene: 0.1, ind: 0.2, tour: 0.1 });
    assert.ok(jouer(P).s.def < avant);
  } finally {
    Object.assign(CR, ancien);
  }
});

test("couper le soutien d'étiage des barrages fait baisser l'été à Gien", () => {
  const avec = jouer(partie(0)).r.nodes.GIE;
  const P = partie(0);
  P.g.soutien = 0;
  const sans = simulate(P).nodes.GIE;
  assert.ok(ETE.every((m) => sans[m] < avec[m]), `${sans.map(Math.round)} / ${avec.map(Math.round)}`);
});

test('le plan de partage solidaire ne crée pas de mois de crise en plus', () => {
  LEVELS.forEach((_, niveau) => {
    const sans = jouer(partie(niveau)).s.crisis;
    const P = partie(niveau);
    P.g.partage = 1;
    assert.ok(jouer(P).s.crisis <= sans, LEVELS[niveau].id);
  });
});
