# Cap Exécutif — Six Bricks & ScratchJr

Application pédagogique francophone destinée aux enseignants de classe préparatoire. Elle organise un parcours de 12 semaines pour exercer les fonctions exécutives avec :

- cinq micro-interventions Six Bricks de 15 minutes par semaine ;
- une séance ScratchJr de 45 minutes par semaine ;
- 72 activités préplanifiées dans un tableau Kanban ;
- une progression enregistrée uniquement dans le navigateur ;
- le guide enseignant Word téléchargeable depuis l'application.

## Aperçu local

Node.js 22 ou une version plus récente est requis.

```bash
npm install
npm run dev
```

## GitHub Pages

Le projet contient une construction statique séparée, adaptée aux adresses GitHub Pages basées sur le nom du dépôt.

```bash
npm ci
npm run build:pages
```

Le site public est produit dans `gh-pages-dist/`.

Après avoir créé le dépôt GitHub et envoyé le code :

1. Ouvrir **Settings → Pages**.
2. Dans **Build and deployment → Source**, choisir **GitHub Actions**.
3. Ouvrir **Actions → Déployer Cap Exécutif sur GitHub Pages**.
4. Cliquer sur **Run workflow**.

Le workflow est volontairement manuel : aucune publication ne commence avant ce clic.

## Commandes utiles

- `npm run build` vérifie la version Sites/Vinext ;
- `npm run build:pages` génère la version statique GitHub Pages ;
- `npm run preview:pages` prévisualise localement la version GitHub Pages ;
- `npm run lint` vérifie le code.

## Confidentialité

L'application ne demande aucun compte et ne collecte aucune donnée d'enseignant ou d'élève. Les statuts des activités sont conservés dans le stockage local du navigateur utilisé.
