# SimLoire, le jeu du partage de l'eau

Outil de sensibilisation sur le partage de l'eau dans le bassin de la Loire, pensé pour un stand grand public et les enfants.

On choisit une année (moyenne, comme en 2026, climat 2100), puis on aide six habitants (Fario la truite, Léa, Paul, Inès, Karim, Tom) à passer l'été sans crise : d'abord avec leurs gestes d'économie d'eau, ensuite en aménageant le bassin versant (haies, zones humides, retenues, règles de partage…). Un quiz complète le jeu.

## Jouer

- **En ligne** : la page GitHub Pages du dépôt, publiée automatiquement à chaque mise à jour de `main`.
- **Sans Internet (stand, salon, classe)** : ouvrir la page une fois avec Internet, puis l'installer (« Ajouter à l'écran d'accueil » sur tablette, icône d'installation dans la barre d'adresse sur ordinateur). Le jeu, ses polices et la page des sources restent ensuite disponibles hors ligne.
- **En local** : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000. Ouvrir directement `index.html` marche aussi, mais sans le mode hors ligne.

## Organisation du code

Aucune dépendance et aucune étape de compilation : ce sont des fichiers statiques.

| Fichier | Rôle |
| --- | --- |
| `index.html` | La structure de la page |
| `css/simloire.css` | Les styles |
| `js/modele.js` | Le modèle hydrologique (`simulate`) et les notes (`score`), sans accès à la page |
| `js/donnees.js` | Les données : zones, stations et seuils, solutions, niveaux, habitants |
| `js/jeu.js` | L'interface : carte, panneaux, bilan, habitants jouables, quiz |
| `sources.html` | D'où viennent les chiffres |
| `sw.js`, `manifest.webmanifest`, `icons/`, `fonts/` | Le mode hors ligne et l'installation |

Pour changer un seuil, un coût ou un texte de solution, il suffit en général de modifier `js/donnees.js` (ou `NODES` dans `js/modele.js` pour les seuils de débit).

Après une modification, pensez à changer `VERSION` dans `sw.js` pour que les appareils déjà installés récupèrent la nouvelle version.

## Tests

```sh
npm test
```

Les tests (Node 18 ou plus, sans dépendance) vérifient que le modèle garde son message pédagogique. Par exemple : une année sèche sans action donne au moins un mois de crise, et chaque aménagement nature rend de l'eau l'été sans aggraver le bilan. Ils tournent automatiquement à chaque push.

## Avertissement

SimLoire est un modèle simplifié à visée pédagogique. Ses débits et seuils sont calés sur des ordres de grandeur réels, mais ce ne sont ni des prévisions ni des résultats d'étude. Voir `sources.html`.

Polices Baloo 2 et Nunito sous licence SIL Open Font License 1.1 (`fonts/OFL-*.txt`).
