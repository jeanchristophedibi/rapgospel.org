# Front Update: Artist Claim And Panel Access

Date: 2026-03-12

Cette mise a jour change la gestion des artistes crees par admin.

Objectif:
- un artiste catalogue cree par admin ne doit plus etre traite comme un vrai compte utilisateur actif
- un user qui demande a devenir artiste peut reclamer un artiste existant
- si aucun artiste existant ne correspond, on active juste un nouveau profil artiste sur son compte

## Resume produit

Avant:
- beaucoup d artistes catalogue etaient stockes dans `users`
- ces comptes pouvaient etre interpretes comme de vrais comptes avec acces dashboard
- cela faussait la data user et la logique d acces

Maintenant:
- `users` reste le compte d auth
- `artist_profiles` porte le statut metier artiste / beatmaker / organizer
- les profils catalogue crees par admin sont non reclames par defaut
- un vrai user peut faire une demande de role artiste en pointant vers un artiste existant

## Ce que le front doit changer

### 1. Lire le nouvel etat dans `/auth/me`

Les payloads auth retournent maintenant:

```json
{
  "user": {
    "id": "public-id",
    "name": "Real Artist",
    "email": "artist@example.com",
    "role": "artist",
    "can_manage_artist_panel": true,
    "artist_profile": {
      "status": "active",
      "is_artist": true,
      "is_beatmaker": false,
      "is_event_organizer": false,
      "manages_panel": true
    }
  }
}
```

Regle front:
- si `can_manage_artist_panel === true`, afficher les entrees dashboard createur
- si `can_manage_artist_panel === false`, masquer les pages/outils createur

Ne plus deduire l acces createur uniquement depuis `role`.

## 2. Nouvelle demande pour devenir artiste

Endpoint:
- `POST /api/v1/dashboard/role-requests`

Payload possible:

```json
{
  "target_role": "artist",
  "motivation": "Je veux gerer mon catalogue.",
  "catalog_artist_username": "zion-house"
}
```

Champs:
- `target_role`: obligatoire
- `motivation`: optionnel
- `catalog_artist_username`: optionnel

Usage:
- si l utilisateur reconnait son profil public deja cree par admin, envoyer `catalog_artist_username`
- si aucun profil existant ne correspond, ne pas envoyer ce champ

## 3. Nouvelle reponse des role requests

Les endpoints suivants peuvent maintenant retourner l artiste catalogue vise:
- `GET /api/v1/dashboard/role-requests`
- `GET /api/v1/dashboard/role-requests/{id}`
- `POST /api/v1/dashboard/role-requests`

Exemple:

```json
{
  "request": {
    "id": "public-role-request-id",
    "target_role": "artist",
    "status": "pending",
    "motivation": "Je veux gerer mon catalogue.",
    "requested_catalog_artist": {
      "id": "public-artist-id",
      "username": "zion-house",
      "name": "Zion House"
    }
  }
}
```

Regle front:
- si `requested_catalog_artist` est present, afficher clairement a l utilisateur quel profil il est en train de reclamer

## 4. Resultat a l approbation

### Cas A: l artiste existe deja dans le catalogue

Si `catalog_artist_username` matche un artiste catalogue existant:
- le compte user reel devient artiste
- le catalogue existant est transfere vers ce vrai compte
- le faux compte catalogue est desactive
- le user recupere `can_manage_artist_panel = true`

Concretement:
- memes tracks
- memes playlists
- memes events
- memes products
- memes smart links
- meme username public si disponible

### Cas B: aucun artiste existant a reclamer

Si aucun `catalog_artist_username` n est fourni ou si aucun profil catalogue n est lie:
- le user garde son compte
- un nouveau profil artiste est active sur son compte
- il recupere `can_manage_artist_panel = true`

## 5. Routes createur maintenant bloquees si panel inactif

Si `can_manage_artist_panel === false`, ces routes peuvent repondre `403`:

- `GET /api/v1/me/platform-links`
- `POST /api/v1/me/platform-links`
- `PUT /api/v1/me/platform-links/{id}`
- `DELETE /api/v1/me/platform-links/{id}`
- `GET /api/v1/me/projects`
- `POST /api/v1/me/projects`
- `GET /api/v1/me/projects/{id}`
- `PUT /api/v1/me/projects/{id}`
- `GET /api/v1/me/projects/{id}/stats`
- `POST /api/v1/me/projects/{id}/publish`
- `POST /api/v1/me/projects/{id}/unpublish`
- `POST /api/v1/tracks`
- `PUT /api/v1/tracks/{slug}`
- `DELETE /api/v1/tracks/{slug}`
- `POST /api/v1/store/products`
- `PUT /api/v1/store/products/{slug}`
- `PATCH /api/v1/store/products/{slug}/archive`
- `DELETE /api/v1/store/products/{slug}`
- `GET /api/v1/beatstore/dashboard/summary`
- `GET /api/v1/beatstore/dashboard/beats`
- `GET /api/v1/beatstore/dashboard/products`
- `GET /api/v1/beatstore/dashboard/orders`
- `GET /api/v1/beatstore/manage/beats`
- `POST /api/v1/beatstore/beats`
- `PUT /api/v1/beatstore/beats/{slug}`
- `DELETE /api/v1/beatstore/beats/{slug}`
- `GET /api/v1/beatstore/manage/products`
- `POST /api/v1/beatstore/products`
- `PUT /api/v1/beatstore/products/{slug}`
- `DELETE /api/v1/beatstore/products/{slug}`

Regle front:
- ne pas attendre le `403` pour decider de l UI
- utiliser `can_manage_artist_panel`

## 6. Comportement login a connaitre

Les comptes catalogue crees par admin ne sont pas des comptes front a utiliser.

Si un compte catalogue desactive tente de se connecter:
- `POST /api/v1/auth/sign-in`
- `POST /api/v1/auth/login`

La reponse sera une erreur de validation sur `email` indiquant que le compte doit etre reclamed d abord.

Regle front:
- ce cas ne doit normalement pas arriver si on ne propose pas ces credentials aux utilisateurs

## 7. Parcours UX recommande

### Ecran demande devenir artiste

Le front devrait:
- demander le role cible
- demander une motivation
- proposer un champ optionnel `username de votre profil deja visible sur la plateforme`

### Aide utilisateur

Texte recommande:
- "Si ton profil artiste existe deja sur RapGospel, entre ton username pour le reclamer."
- "Sinon laisse vide et un nouveau profil sera cree apres validation."

### Etat apres approbation

Au refresh de session ou au prochain `/auth/me`:
- si `can_manage_artist_panel` passe a `true`, rediriger vers le dashboard createur

## 8. Checklist implementation front

- mettre a jour le typage de `AuthUser`
- ajouter `can_manage_artist_panel`
- ajouter `artist_profile` dans le store/session user
- masquer les features createur si `can_manage_artist_panel` est false
- ajouter `catalog_artist_username` au formulaire de role request
- afficher `requested_catalog_artist` dans l historique des demandes
- ne plus deduire l acces createur seulement depuis `role`

## 9. Notes backend utiles au front

- un `role = artist` ne garantit plus a lui seul un acces panel
- la source de verite UI pour les outils createur est `can_manage_artist_panel`
- la source de verite metier detaillee est `artist_profile`

