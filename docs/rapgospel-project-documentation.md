# Documentation projet Rap Gospel

## 1. Objectif

Rap Gospel est une plateforme web centrée sur la diffusion et la monetisation d'un ecosysteme musical chretien urbain. Le projet est actuellement compose de deux depots principaux :

- `rapgospel-web` : front office public et espace utilisateur/artiste construits avec Next.js.
- `rapgospel-api` : API metier, administration et persistance construites avec Laravel.

Cette documentation decrit l'architecture actuelle telle qu'elle ressort du code des deux depots.

## 2. Vue d'ensemble technique

### Frontend : `rapgospel-web`

- Framework : Next.js 16.1.6
- Runtime UI : React 19.2.3
- Langage : TypeScript
- Styling : Tailwind CSS 4
- Structure applicative : App Router (`src/app`)

Le frontend sert :

- les pages publiques du site ;
- les parcours d'authentification ;
- les tableaux de bord utilisateur/artiste ;
- les interfaces de lecture audio, playlists, evenements, boutique, achats et messagerie ;
- une couche BFF legere via `src/app/api/*` pour gerer la session navigateur.

### Backend : `rapgospel-api`

- Framework : Laravel 12
- Langage : PHP 8.2+
- Auth API : Laravel Sanctum
- Admin panel : Filament 4
- Front d'administration : panneau `/admin`
- Outils front internes au back : Vite + Tailwind CSS 4

Le backend expose :

- l'API REST `api/v1/*` ;
- l'administration interne Filament ;
- les regles metier des artistes, tracks, playlists, achats, evenements, smart links et notifications ;
- les migrations, seeders et jobs de synchronisation.

## 3. Architecture fonctionnelle

Les deux depots couvrent les domaines metier suivants.

### Catalogue musical

- artistes ;
- tracks ;
- playlists ;
- releases ;
- albums ;
- lectures, likes, commentaires et sauvegardes.

### Evenementiel

- liste d'evenements ;
- detail, agenda, equipe, tickets, streaming, recordings ;
- sauvegarde d'evenements ;
- gestion artiste des evenements.

### Commerce

- store de produits par artiste ;
- categories `music`, `gear`, `merch`, `service` ;
- panier ;
- checkout ;
- achats et factures.

### Beatstore

- beats ;
- beatmakers ;
- produits beatstore ;
- commandes et dashboard dedies.

### Social / communaute

- followers / following ;
- conversations ;
- recommandations d'artistes ;
- demandes de role ;
- liens de plateforme artiste ;
- notifications in-app.

### Smart links / projets

- projets artistes accessibles publiquement ;
- publication / depublication ;
- analytics vues / clics ;
- pages et redirections dediees.

## 4. Cartographie des depots

### `rapgospel-web`

Dossiers principaux :

- `src/app` : routes Next.js ;
- `src/components` : ecrans et composants metier ;
- `src/lib/api/*` : clients API et normalisation des payloads ;
- `src/lib/auth-*` : session front et token backend ;
- `src/data/*` : jeux de donnees statiques / mocks ;
- `src/app/api/auth/*` : endpoints serveur Next pour la session.

Exemples de routes front detectees :

- accueil : `/`
- auth : `/users/sign_in`, `/users/sign_up`, `/users/password/new`
- artistes : `/artists`, `/artists/[username]`
- tracks : `/tracks`, `/tracks/[slug]`, `/tracks/new`
- playlists : `/playlists`, `/playlists/[slug]`, `/playlists/new`
- articles : `/articles`, `/articles/[slug]`, `/articles/new`
- evenements : `/dashboard/events`, pages publiques et detail depuis les composants `events/*`
- store : `/store`, `/store/[slug]`, `/product_cart`
- achats : `/purchases`, `/purchases/[id]`, `/sales`
- dashboard : `/dashboard`, `/dashboard/tracks`, `/dashboard/settings`, `/dashboard/projects`
- profils publics : `/[username]/*`
- beatstore : `/beatstore`
- conversations : `/conversations`, `/conversations/[id]`

### `rapgospel-api`

Zones principales :

- `routes/api.php` : API publique et protegee ;
- `routes/web.php` : routes web Laravel, notamment smart links ;
- `app/Http/Controllers/Api/V1` : logique HTTP de l'API ;
- `app/Models` : modele de donnees ;
- `database/migrations` : schema ;
- `database/seeders` : donnees de demo ;
- `app/Filament` : back office d'administration ;
- `app/Jobs` : synchronisations et traitements asynchrones ;
- `app/Support` / `app/Services` : services metier transverses.

## 5. Authentification et session

### Cote API

L'API Laravel expose notamment :

- `POST /api/v1/auth/sign-up`
- `POST /api/v1/auth/sign-in`
- `POST /api/v1/auth/sign-out`
- `GET /api/v1/me`
- `PUT /api/v1/me`
- reset password et acceptation d'invitation

Les routes protegees utilisent `auth:sanctum`.

### Cote Web

Le frontend ne s'appuie pas uniquement sur un state client. Il maintient une session navigateur via les routes Next.js :

- `src/app/api/auth/sign-in/route.ts`
- `src/app/api/auth/sign-up/route.ts`
- `src/app/api/auth/me/route.ts`
- `src/app/api/auth/sign-out/route.ts`

Cookies utilises :

- `rg_session` : session utilisateur serialisee pour le frontend ;
- `rg_backend_token` : bearer token backend stocke en cookie httpOnly.

Le provider `src/components/auth/auth-provider.tsx` recharge l'utilisateur courant depuis `/api/auth/me`.

## 6. Integration entre `web` et `api`

Le frontend consomme le backend via :

- `RAPGOSPEL_API_URL`
- `NEXT_PUBLIC_RAPGOSPEL_API_URL`

Le helper central est `src/lib/api-base-url.ts`.

Strategie :

- les composants serveur ou routes Next peuvent utiliser `RAPGOSPEL_API_URL` ;
- les composants client utilisent surtout `NEXT_PUBLIC_RAPGOSPEL_API_URL` ;
- un fallback HTTP est prevu pour les URLs locales en `.ddev.site`.

En pratique, la majorite des composants metier du frontend attendent `NEXT_PUBLIC_RAPGOSPEL_API_URL`.

## 7. API metier principale

Le fichier `routes/api.php` montre les familles d'endpoints suivantes.

### Public

- auth publique ;
- devises ;
- catalogue de plateformes ;
- recommandation d'artiste ;
- artistes ;
- articles ;
- tracks et decouverte ;
- playlists, releases, albums ;
- player bootstrap ;
- evenements ;
- store public ;
- beatstore public.

### Protege utilisateur

- profil courant `/me` ;
- notifications ;
- dashboard social ;
- suivi d'artistes ;
- panier et checkout ;
- achats et factures ;
- likes, commentaires et sauvegardes ;
- playlists, evenements et produits cote createur.

### Protege artiste

Sous middleware `artist.panel`, l'API ouvre en plus :

- gestion des liens de plateforme ;
- gestion des projets/smart links ;
- CRUD tracks ;
- CRUD produits store ;
- dashboard beatstore ;
- gestion beats et produits beatstore.

## 8. Modele de donnees principal

Les migrations et modeles indiquent les entites suivantes :

- `User`
- `Administrator`
- `ArtistProfile`
- `Track`
- `TrackLike`
- `TrackComment`
- `TrackListen`
- `TrackPlatformLink`
- `Playlist`
- `SavedPlaylist`
- `SavedTrack`
- `Event`
- `EventTicket`
- `SavedEvent`
- `Product`
- `Purchase`
- `PurchasedItem`
- `Article`
- `SmartLink`
- `SmartLinkLink`
- `SmartLinkView`
- `SmartLinkClick`
- `ArtistFollow`
- `ArtistPlatformLink`
- `ArtistRecommendation`
- `InAppNotification`
- `RoleRequest`
- `Country`
- `AppSetting`

Cela confirme une plateforme plus large qu'un simple site vitrine : musique, commerce, social, editorial et administration sont geres dans le meme socle.

## 9. Administration

Le back office est configure par `app/Providers/Filament/AdminPanelProvider.php`.

Caracteristiques notables :

- acces via `/admin` ;
- guard `admin` ;
- reset password ;
- authentification multifacteur par email ;
- widgets de dashboard (stats, revenus, derniers achats, contenus sauvegardes) ;
- ressources Filament pour artistes, users, tracks, produits, articles, playlists, events, purchases, smart links, notifications, role requests et modules beatshop.

## 10. Installation locale recommandee

### Backend `rapgospel-api`

Prerequis :

- PHP 8.2+
- Composer
- Node.js
- base SQLite ou autre SGBD compatible Laravel

Demarrage type :

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm install
composer run dev
```

Le script `composer run dev` lance :

- `php artisan serve`
- `php artisan queue:listen`
- `php artisan pail`
- `npm run dev`

### Frontend `rapgospel-web`

Prerequis :

- Node.js
- API Laravel disponible

Demarrage type :

```bash
npm install
npm run dev
```

Configurer au minimum :

```env
NEXT_PUBLIC_RAPGOSPEL_API_URL=http://localhost:8000/api/v1
RAPGOSPEL_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_DEFAULT_LANGUAGE=fr
NEXT_PUBLIC_DEFAULT_THEME=dark
NEXT_PUBLIC_DEFAULT_CURRENCY=USD
```

Selon le code actuel, `DEFAULT_LANGUAGE`, `DEFAULT_THEME` et `DEFAULT_CURRENCY` peuvent aussi etre fournis en variables serveur.

## 11. Variables d'environnement identifiees

### Backend

Variables standard Laravel :

- `APP_*`
- `DB_*`
- `SESSION_*`
- `QUEUE_CONNECTION`
- `CACHE_STORE`
- `REDIS_*`
- `AWS_*`

Variables metier detectees :

- `MAIL_MAILER`
- `NOTIFICATIONS_EMAIL_ENABLED`
- `NOTIFICATIONS_EMAIL_MAILER`
- `NOTIFICATIONS_EMAIL_FRONTEND_URL`
- `NOTIFICATIONS_EMAIL_ASSET_BASE_URL`
- `NOTIFICATIONS_EMAIL_RESET_PASSWORD_URL`
- `RESEND_API_KEY`

### Frontend

Variables detectees dans le code :

- `RAPGOSPEL_API_URL`
- `NEXT_PUBLIC_RAPGOSPEL_API_URL`
- `DEFAULT_LANGUAGE`
- `NEXT_PUBLIC_DEFAULT_LANGUAGE`
- `DEFAULT_THEME`
- `NEXT_PUBLIC_DEFAULT_THEME`
- `DEFAULT_CURRENCY`
- `NEXT_PUBLIC_DEFAULT_CURRENCY`
- `NEXT_PUBLIC_BEATSTORE_URL`

## 12. Points d'attention techniques

### Documentation existante insuffisante

Les `README.md` actuels des deux depots sont encore des squelettes Next.js / Laravel. Ils ne documentent pas le produit.

### Couplage front/back fort

Le frontend depend directement des conventions de payload et de routes du backend. Toute evolution de contrat API doit etre versionnee ou validee par tests d'integration.

### Session hybride

Le frontend combine :

- cookies httpOnly ;
- token backend ;
- normalisation de la session utilisateur cote Next.

Ce choix simplifie les appels serveur et client, mais demande de garder coherents les formats de `user`, les cookies et les routes `/api/auth/*`.

### Configuration sensible

Le fichier `.env.example` de `rapgospel-api` contient actuellement une valeur `RESEND_API_KEY`. Cette cle ne devrait pas etre conservee dans un exemple si elle est reelle ; elle doit etre consideree comme a rotation immediate.

## 13. Recommandations de documentation a maintenir ensuite

Pour rendre la documentation durable, il serait utile d'ajouter ensuite :

- un `README.md` reel dans chaque depot ;
- une reference API resumee par domaine ;
- un schema des roles (`user`, `artist`, `admin`, etc.) ;
- un guide de deploiement ;
- un guide de seed/demo data ;
- une convention de versionnement des contrats API.

## 14. Resume executif

Rap Gospel est actuellement structure comme une plateforme numerique complete pour artistes, auditeurs et administrateurs :

- `rapgospel-web` porte l'experience utilisateur publique et connectee ;
- `rapgospel-api` centralise la logique metier, l'authentification, l'administration, le catalogue et le commerce ;
- les domaines les plus matures visibles dans le code sont la musique, les playlists, les evenements, les achats, les smart links, les notifications et l'espace artiste/admin.

Le document present peut servir de base de reference projet, puis etre decliné en documentations plus fines par domaine.
