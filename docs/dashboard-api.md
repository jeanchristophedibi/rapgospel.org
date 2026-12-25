# API Payloads — RapGospel Dashboard Web

Base URL: `process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL`

Auth header pour les endpoints protégés:

```http
Authorization: Bearer <token>
```

---

## Types communs

### `Cover`

```ts
{
  small: string;
  medium: string;
  large: string;
  cropped_image?: string;
}
```

### `UserRef`

```ts
{
  id?: number | string;
  username: string;
  full_name?: string;
  city?: string;
  country?: string;
  avatar_url?: Cover;
}
```

### `TrackListItem`

```ts
{
  id: number | string;
  slug: string;
  title: string;
  kind: string;
  source: "hosted" | "external";
  playback_mode: "stream" | "redirect";
  audio_url: string | null;
  redirect_url: string | null;
  spotify?: {
    url: string;
    track_id: string | null;
    uri: string | null;
    embed_url: string | null;
  } | null;
  cover_url: Cover;
  user: UserRef | null;
  external_links: Array<{
    platform: string;
    url: string;
    external_id?: string | null;
    is_primary: boolean;
  }>;
  tags: string[];
  likes_count: number;
  comments_count: number;
  saves_count: number;
  listens_count: number;
  created_at: string | null;
  createdAt?: string | null;
}
```

### `PlaylistListItem`

```ts
{
  id: number | string;
  slug: string;
  title: string;
  description?: string | null;
  summary?: string | null;
  kind: "playlist" | "album" | "ep" | "demo";
  tracks_count: number;
  saves_count: number;
  cover_url: Cover;
  user: UserRef | null;
}
```

### `ArtistListItem`

```ts
{
  id: number | string;
  username: string;
  full_name: string;
  avatar_url: Cover;
  city?: string | null;
  country?: string | null;
  followers_count: number;
  tracks_count: number;
  is_featured: boolean;
  badge: "established" | "rising";
  bio?: string | null;
  bibliography?: Record<string, unknown> | null;
  catalog_import_status?: string | null;
  bio_source_url?: string | null;
}
```

### `EventListItem`

```ts
{
  id: number | string;
  slug: string;
  title: string;
  description?: string | null;
  event_start: string | null;
  venue?: string | null;
  city?: string | null;
  online: boolean;
  cover_url: Cover;
  access: {
    mode: "free" | "ticket";
    href: string | null;
    price?: number | null;
    currency?: string | null;
    price_label?: string | null;
    original_price?: number | null;
    original_currency?: string | null;
  };
  author: UserRef | null;
  saves_count: number;
}
```

---

## 1. Dashboard social

### `GET /api/v1/dashboard/summary` — Auth

Utilisé par: vue d’ensemble dashboard user/artiste.

```json
{
  "orders_count": 12,
  "tickets_count": 5,
  "saved_tracks_count": 34,
  "downloads_count": 8,
  "listens_count": 420,
  "followers_count": 200,
  "following_count": 45
}
```

### `GET /api/v1/dashboard/saved-tracks?per_page=4` — Auth

```json
{
  "data": [/* TrackListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 4,
    "total": 10,
    "last_page": 3,
    "currency": "USD"
  }
}
```

### `GET /api/v1/dashboard/saved-events?per_page=4` — Auth

```json
{
  "data": [/* EventListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 4,
    "total": 6,
    "last_page": 2,
    "currency": "USD"
  }
}
```

### `GET /api/v1/dashboard/saved-playlists?per_page=4` — Auth

```json
{
  "data": [/* PlaylistListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 4,
    "total": 8,
    "last_page": 2,
    "currency": "USD"
  }
}
```

### `GET /api/v1/dashboard/following-artists?per_page=4` — Auth

```json
{
  "data": [/* ArtistListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 4,
    "total": 12,
    "last_page": 3,
    "currency": "USD"
  }
}
```

### `POST /api/v1/artists/{username}/follow` — Auth
### `DELETE /api/v1/artists/{username}/follow` — Auth

```json
{
  "following": true,
  "followers_count": 201
}
```

### `POST /api/v1/tracks/{slug}/save` — Auth
### `DELETE /api/v1/tracks/{slug}/save` — Auth

```json
{
  "saved": true,
  "saves_count": 35
}
```

### `POST /api/v1/playlists/{slug}/save` — Auth
### `DELETE /api/v1/playlists/{slug}/save` — Auth

```json
{
  "saved": true,
  "saves_count": 12
}
```

### `POST /api/v1/events/{slug}/save` — Auth
### `DELETE /api/v1/events/{slug}/save` — Auth

```json
{
  "saved": true,
  "saves_count": 6
}
```

### `POST /api/v1/tracks/{slug}/listen`

Auth optionnel.

Request:

```json
{
  "source": "public"
}
```

Valeurs recommandées pour `source`: `public`, `dashboard`, `playlist`, `discover`

Response:

```json
{
  "listened": true,
  "listens_count": 421
}
```

---

## 2. Player bootstrap

### `GET /api/v1/player/bootstrap`

```json
{
  "source": "tracks",
  "playlist": null,
  "tracks": [/* TrackListItem[] */],
  "current_track": {/* TrackListItem */}
}
```

Notes:
- `source` vaut `playlist` ou `tracks`
- `playlist` contient un `PlaylistListItem` quand la file vient d’une playlist configurée

---

## 3. Tracks

### `GET /api/v1/tracks?per_page=24&tag=worship`

Query params supportés:
- `per_page`
- `search`
- `type`
- `tag`
- `artist`

```json
{
  "data": [/* TrackListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 24,
    "total": 24,
    "last_page": 1,
    "currency": "USD"
  }
}
```

### `GET /api/v1/tracks/{slug}`

```json
{
  "track": {
    "id": "…",
    "slug": "victory-code",
    "title": "Victory Code",
    "kind": "music",
    "source": "external",
    "playback_mode": "redirect",
    "audio_url": null,
    "redirect_url": "https://open.spotify.com/track/abc123xyz",
    "spotify": {
      "url": "https://open.spotify.com/track/abc123xyz",
      "track_id": "abc123xyz",
      "uri": "spotify:track:abc123xyz",
      "embed_url": "https://open.spotify.com/embed/track/abc123xyz"
    },
    "cover_url": {
      "small": "https://...",
      "medium": "https://...",
      "large": "https://...",
      "cropped_image": "https://..."
    },
    "user": {
      "username": "zion-house",
      "full_name": "Zion House",
      "city": "Abidjan",
      "country": "Côte d’Ivoire",
      "avatar_url": {
        "small": "https://...",
        "medium": "https://...",
        "large": "https://...",
        "cropped_image": "https://..."
      }
    },
    "external_links": [],
    "tags": ["worship"],
    "likes_count": 10,
    "likes": 10,
    "comments_count": 3,
    "saves_count": 5,
    "listens_count": 150,
    "created_at": "2025-01-15T10:00:00Z",
    "createdAt": "2025-01-15T10:00:00Z",
    "description": "Description du track",
    "genre": "Rap Gospel",
    "import_status": "imported",
    "import_source": "spotify"
  },
  "related_tracks": [/* TrackListItem[] */]
}
```

### `POST /api/v1/tracks` — Auth

Content-Type: `multipart/form-data`

Champs supportés:
- `title`
- `slug`
- `description`
- `genre`
- `type`
- `release_date`
- `price`
- `visibility`
- `tags[]`
- `audio_file`
- `cover_image`

Réponse actuelle:

```json
{
  "message": "Track created successfully.",
  "track": {
    "id": "…",
    "slug": "victory-code"
  }
}
```

---

## 4. Artists

### `GET /api/v1/artists?per_page=12&sort=shuffle`

`sort=shuffle` (optionnel) : ordre aléatoire, le même pour tous, qui change toutes les heures.

```json
{
  "data": [/* ArtistListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 12,
    "total": 40,
    "last_page": 4,
    "currency": "USD"
  }
}
```

### `GET /api/v1/artists/{username}`

```json
{
  "artist": {/* ArtistListItem */},
  "tracks": [/* TrackListItem[] */],
  "playlists": [/* PlaylistListItem[] */],
  "events": [/* EventListItem[] */],
  "releases": [/* PlaylistListItem[] */],
  "platform_links": [
    {
      "platform": "spotify",
      "platform_label": "Spotify",
      "label": "Spotify",
      "url": "https://open.spotify.com/artist/...",
      "is_featured": true,
      "position": 0
    }
  ],
  "bibliography": {
    "origin": "Abidjan"
  },
  "smart_links": []
}
```

### `POST /api/v1/platforms/detect`

Request:

```json
{
  "url": "https://open.spotify.com/artist/..."
}
```

Response:

```json
{
  "platform": "spotify",
  "label": "Spotify"
}
```

---

## 5. Events

### `GET /api/v1/events/featured/upcoming-popup`

```json
{
  "data": [/* EventListItem[] */],
  "meta": {
    "limit": 3,
    "generated_at": "2026-03-13T12:00:00Z"
  }
}
```

### `GET /api/v1/events/{slug}`

```json
{
  "event": {
    "id": "…",
    "slug": "concert-paris",
    "title": "Concert Paris",
    "description": "Un super concert",
    "event_start": "2025-06-20T20:00:00Z",
    "venue": "Bataclan",
    "city": "Paris",
    "online": false,
    "cover_url": {
      "small": "https://...",
      "medium": "https://...",
      "large": "https://..."
    },
    "access": {
      "mode": "ticket",
      "href": "/events/concert-paris/tickets",
      "price_label": "15 €"
    },
    "author": {
      "username": "rapgospel",
      "full_name": "RapGospel",
      "avatar_url": {
        "small": "https://...",
        "medium": "https://...",
        "large": "https://..."
      }
    },
    "saves_count": 23,
    "streaming": {
      "stream_url": null
    }
  },
  "lineup": [/* UserRef[] */],
  "related_events": [/* EventListItem[] */]
}
```

---

## 6. Playlists

### `GET /api/v1/playlists?per_page=12&sort=shuffle`

`sort=shuffle` (optionnel) : ordre aléatoire, le même pour tous, qui change toutes les heures.

```json
{
  "data": [/* PlaylistListItem[] */],
  "meta": {
    "current_page": 1,
    "per_page": 12,
    "total": 20,
    "last_page": 2,
    "currency": "USD"
  }
}
```

### `GET /api/v1/playlists/{slug}`

```json
{
  "playlist": {/* PlaylistListItem */},
  "tracks": [/* TrackListItem[] */]
}
```

---

## 7. Mapping rapide front

| Zone front | Endpoint(s) |
|---|---|
| Dashboard overview | `GET /api/v1/dashboard/summary` |
| Dashboard library | `GET /api/v1/dashboard/saved-tracks`, `GET /api/v1/dashboard/saved-events`, `GET /api/v1/dashboard/saved-playlists` |
| Dashboard activity | `GET /api/v1/dashboard/following-artists`, `POST/DELETE /api/v1/artists/{username}/follow` |
| Player global | `GET /api/v1/player/bootstrap`, `POST /api/v1/tracks/{slug}/listen` |
| Tracks | `GET /api/v1/tracks`, `GET /api/v1/tracks/{slug}`, `POST /api/v1/tracks` |
| Artists | `GET /api/v1/artists`, `GET /api/v1/artists/{username}`, `POST /api/v1/platforms/detect` |
| Events | `GET /api/v1/events/featured/upcoming-popup`, `GET /api/v1/events/{slug}` |
| Playlists | `GET /api/v1/playlists`, `GET /api/v1/playlists/{slug}` |

---

## Notes d’intégration

- Les IDs publics sont hashés sur plusieurs ressources; le front doit les traiter comme des strings opaques.
- Les endpoints listes retournent en standard un wrapper paginé `{ data, meta }`.
- Pour les tracks externes, `audio_url` peut être `null`; utiliser `redirect_url`, `spotify.embed_url` ou `external_links`.
- `cover_url` et `avatar_url` sont normalisés pour simplifier les composants front.
