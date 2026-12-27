# Nouveau rapgospel.org : notes de chantier (Salomon)

Branche `nouveau-site`, partie de `origin/main` `7213d18`. Consigne : `taches/site-nouvelle-version.md`. Maquette : `docs/maquette/`.

## Décisions de Christophe (27/12)
- Option A : le nouveau site remplace les pages publiques. Connexion, aimer, enregistrer, commenter, playlists et lecteur quittent le site et renvoient vers l'app.
- On garde sans y toucher : lecteur intégré (`/embed`), liens intelligents (`/smart-link`), désabonnement (`/annonces`), confidentialité, conditions, cookies, `/api`.

## Comment c'est rangé
- `src/app/(site)/` : les nouvelles pages, dans la coquille `.rg` (en-tête, pied de page, mouvements).
- `src/app/(ancien)/` : les pages d'avant, avec leurs anciens fournisseurs (connexion, lecteur). On les vide lot après lot.
- `src/components/site/` : composants du nouveau site. `site.css` (styles venus de la maquette, tous sous `.rg`) et `en.ts` (dictionnaire anglais) se modifient maintenant à la main : les scripts qui les fabriquaient depuis la maquette sont retirés.
- Textes : écrits en français dans le code, traduits par `src/components/site/en.ts` (dictionnaire de la maquette).
- Thème : classe `dark` sur `<html>` (déjà en place), témoins `rg-theme` et `rg-lang`.

## Lots
1. Socle et accueil.
2. Titres, artistes, albums et leurs fiches.
3. Scène, fonctionnalités, app, à propos, espace artiste, verset.
4. T-shirts, contacts (sans envoi).
5. Ménage : retirer `(ancien)` devenu inutile, plan du site, redirections.

## Lot 2, fait le 27/12

Titres, artistes, albums et EP, et leurs fiches, dans `src/app/(site)/`. `/releases` renvoie vers `/albums`. Les fiches gardent leurs métadonnées et leurs données pour les moteurs de recherche.
La question des cookies passe en bas de l'écran sur le nouveau site (`site-plus.css`).

Vérifié sur des données d'essai (29 titres, 3 artistes, 5 projets) à 1280 et 390 : pas de débordement, pas d'erreur de page, filtres des titres, thème sombre, anglais, bascule en direct.
Pas vérifié : le vrai catalogue, les crédits (les données d'essai n'en ont pas, donc ni invités ni « Leurs invités »), Safari, un vrai téléphone.
Restent dans `(ancien)` : extrait, carte et genre d'un titre, dossier de presse et « proposer un artiste ».

## Lots 3, 4 et 5, faits le 27/12

- Lot 3 : `/scene`, `/fonctionnalites`, `/verset` (lit `/verses` de l'API), `/app`, `/about`, `/espace-artiste`.
- Lot 4 : `/t-shirts` (images dans `public/site/tee-*.jpg`) et `/contact`.
- Lot 5 : confidentialité, conditions et cookies passent dans le nouveau site (`legale.tsx`, en français et en anglais) ; `/search` renvoie vers `/tracks`, `/playlists` vers l'app ; le plan du site liste les nouvelles pages.

### Le formulaire de contact

Le formulaire n'apparaît que si la variable du serveur `RAPGOSPEL_CONTACT_URL` est posée. Sans elle, la page dit d'écrire sur TikTok et rien ne part.
Avec elle, `contact/envoyer/route.ts` revérifie le message (même origine, champ caché, trois secondes, tailles, deux liens au plus, trois messages par heure et par adresse) puis le remet en JSON à cette adresse : `{nom, mail, sujet, message, origine}`.
La limite par adresse vit dans la mémoire du processus : elle repart de zéro à chaque redémarrage et ne se partage pas entre plusieurs instances.

### Ce qui reste dans `(ancien)`, avec l'ancien habillage

Extrait, carte et genre d'un titre, dossier de presse, « proposer un artiste », articles, documentation de l'API, `/annonces/couper`, `/embed`, `/smart-link`, la page 500.
« Proposer un artiste » pointe vers `/artists/recommend` : l'app n'a pas de page pour ça.

### Pas vérifié

Le vrai catalogue, les crédits et invités, Safari, un vrai téléphone, le fichier Android (lien repris de l'ancienne page), les adresses de l'app vers lesquelles on renvoie (`/titre/…`, `/sorties/…`, `/artistes`, `/verset`, `/inscription` existent dans le code de l'app ; pas ouvertes en vrai).

## Invités

Les listes de l'API donnent les crédits acceptés depuis `ad758bd` : `donnees.ts` ne lit plus chaque titre un par un.

## Code mort, retiré le 27/12

Fonctions, types, textes anglais, styles et animations que plus rien n'appelle, et les deux scripts qui fabriquaient les styles et le dictionnaire depuis la maquette. Comparé avant et après : 26 pages, à 1280 (clair, français) et 390 (sombre, anglais).
Gardés exprès : `public/sw.js` (chargé par son adresse), `scripts/perf` (décrits dans `docs/performance.md`), les tests, `docs/maquette`.

## Le menu du téléphone

Sous 1001 px, les liens de l'en-tête laissent la place à un bouton qui ouvre un menu plein écran (`<dialog>` dans `entete.tsx`, styles dans `site-plus.css`) : les cinq pages principales en grand, six autres dessous, puis « Ouvrir l'app », la langue et le thème. Sous 351 px, « Ouvrir l'app » n'est plus que dans le menu.

## Le chargement et la scène de l'accueil (vidéo d'iPhone du 27/12)

- La classe `mv` est posée par une ligne de script dans `(site)/layout.tsx`, avant le premier affichage. Avant, elle arrivait avec le code : la page se montrait, disparaissait, puis revenait en s'animant. À la première visite, ce qui est déjà à l'écran n'est plus caché puis rejoué.
- Après les chiffres, « Ton rap gospel, tu l'écoutes où ? » monte par-dessus la scène restée en place. Avant, un disque effaçait tout et laissait un écran vide.
- `faits.tsx` : sans invité crédité, le nombre d'albums et EP remplace « 0 titres avec un invité ».
