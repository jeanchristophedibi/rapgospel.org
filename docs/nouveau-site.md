# Nouveau rapgospel.org : notes de chantier (Salomon)

Branche `nouveau-site`, partie de `origin/main` `7213d18`. Consigne : `taches/site-nouvelle-version.md`. Maquette : `docs/maquette/`.

## Décisions de Christophe (27/12)
- Option A : le nouveau site remplace les pages publiques. Connexion, aimer, enregistrer, commenter, playlists et lecteur quittent le site et renvoient vers l'app.
- On garde sans y toucher : lecteur intégré (`/embed`), liens intelligents (`/smart-link`), désabonnement (`/annonces`), confidentialité, conditions, cookies, `/api`.

## Comment c'est rangé
- `src/app/(site)/` : les nouvelles pages, dans la coquille `.rg` (en-tête, pied de page, mouvements).
- `src/app/(ancien)/` : les pages d'avant, avec leurs anciens fournisseurs (connexion, lecteur). On les vide lot après lot.
- `src/components/site/` : composants du nouveau site. `site.css` vient de la maquette, rangé sous `.rg` par `scripts/maquette-vers-css.mjs`.
- Textes : écrits en français dans le code, traduits par `src/components/site/en.ts` (dictionnaire de la maquette).
- Thème : classe `dark` sur `<html>` (déjà en place), témoins `rg-theme` et `rg-lang`.

## Lots
1. Socle et accueil.
2. Titres, artistes, albums et leurs fiches.
3. Scène, fonctionnalités, app, à propos, espace artiste, verset.
4. T-shirts, contacts (sans envoi).
5. Ménage : retirer `(ancien)` devenu inutile, plan du site, redirections.
