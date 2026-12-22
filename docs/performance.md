# Speed of the public site

What makes rapgospel.org fast, what was measured, and how to measure it again.
Work done on the branch `feature/speed` (December 2026).

## What a visitor gets now

- **First load**: the page arrives with its content (track rows, artist cards, covers) in the HTML. Before, it arrived empty, then showed a spinner while the browser fetched the data.
- **Navigation**: the next page is fetched before the click, so it appears in about one frame. Before, every click showed a full-screen loader for at least 220 ms, then a spinner.
- **Music**: every navigation stays inside the same document, so the player keeps playing.

## Numbers

Same machine, production build run like the Dockerfile does (`node server.js` from `.next/standalone`), local API, headless Chrome, medians of 5 runs. "Content" is the moment the real data is on screen (track rows, artist cards, the title of a track or artist) with no loader over it. "Before" is `main` at commit `a0027ef`.

@@TABLES@@

Reading the tables:

- Unthrottled numbers mostly show the removed work. The fast 4G profile (Chrome's preset: 165 ms round trip, 8.1 Mbit/s down) shows what a phone feels: each request the browser no longer makes saves at least one round trip.
- Time to first byte is unchanged: the server already answered in a few milliseconds, and still does, now with the data inside (catalogue reads are cached for a minute on the server).
- JavaScript on first load did not change much (about 190 KB compressed, 120 KB of it React and Next.js). The gain comes from not waiting for JavaScript to see the content, not from shipping less of it.
- "After idle" counts what the warm-up adds once the page has finished loading: 3 to 12 small requests, 15 to 30 KB.
- The local API answers in 5 to 10 ms. In production the browser reached the API through the site in about 500 ms per call (measured from a laptop, 19 Dec 2026), and a page made two to four such calls one after the other. Those calls are gone from the first load, so the gain in production should be larger than here. It was not measured in production.

## What changed and why

### 1. Pages carry their data (`src/lib/catalog.ts`, `src/app/**/page.tsx`)

`/tracks`, `/artists`, `/playlists`, `/releases`, `/albums` and their detail pages load the public data on the server with `getPublicJson()` and pass it to the existing client component as `initial…` props. The component renders it at once and only fetches in the browser for what the visitor asks next (filters, "more", search, comments, likes).

- Lists needed by one page are fetched in parallel (`/tracks` loads the tracks and the featured release together). A track page also carries its artist, so the three chained browser calls are down to one (comments).
- `getPublicJson()` is for public data only: it sends no session, and its answers are shared between visitors and refreshed every 60 seconds (`next: { revalidate: 60 }`). Never use it for anything personal.
- If the API cannot be reached, the page is sent without data and the component loads it in the browser as before, with the same error states.
- Unknown tracks, artists, playlists, releases and albums now answer **HTTP 404** with the not-found page (they answered 200 before).
- Detail pages are keyed by slug (`key={slug}`), so going from one track to another starts from the new data.
- Release dates are formatted in UTC. Otherwise a visitor west of Greenwich would get another day than the server printed, and React would rebuild the whole page.

Pages are still rendered per request (`ƒ` in the build output), not stored as static files: the root layout reads the session cookie to render the signed-in state without a flash. Rendering takes about 5 ms because the data is cached. See "Decisions left open".

### 2. The next page is fetched before the click (`src/components/system/route-prefetcher.tsx`, `src/lib/prefetch-rules.ts`)

One component in the root layout, no change to the links themselves:

- **Intent**: when the visitor moves the mouse over a link, touches it, or focuses it with the keyboard, the page behind it is fetched with its data (`router.prefetch(path, { kind: "full" })`).
- **Idle warm-up**: 1.2 s after the page has finished loading, when the browser is idle, the main sections (`/tracks`, `/artists`, `/playlists`, `/releases`) and the first 6 detail links on screen are fetched. Same again after each navigation.
- Next.js keeps a fetched page for 5 minutes; a page visited less than a minute ago is also reused (`experimental.staleTimes.dynamic: 60` in `next.config.ts`). Back and forward always reuse what was shown.

Limits, on purpose:

- Only public catalogue pages are fetched ahead: `/`, `/about`, `/search`, and `/tracks`, `/artists`, `/playlists`, `/releases`, `/albums`, `/articles` with at most one slug. Never `/api/…`, the dashboard, sign-in, forms (`/artists/recommend`, `…/new`), external links, downloads, or links opening a new tab. The rule is one expression in `prefetch-rules.ts`, checked by `node --test src/lib/prefetch-rules.test.mjs`.
- **Save-Data or a 2G connection: nothing** is fetched ahead by this component. **3G: intent only**, no warm-up. Safari and Firefox do not tell the page about the connection, so they get the full behaviour.
- A fetch ahead is a GET of a public page: it changes nothing on the server and sends no more than a normal visit would.
- Track rows on `/tracks` are play buttons, not links, so there is nothing to fetch ahead for them; the links to a track are on the home page, in the player bar and on artist and release pages.
- Next.js's own `<Link>` still makes two very small requests (about 1 KB each) per link on screen, as before; those ignore Save-Data.
- What is fetched ahead can be up to 5 minutes old when it is shown.

### 3. No loading screen in the way (`src/app/loading.tsx` removed, `route-transition-feedback.tsx`)

- The global `loading.tsx` is gone. It replaced every page with a full-screen loader during navigation, limited what could be fetched ahead, and forced the status 200 on pages that should answer 404.
- The loader shown on a click now waits 400 ms: a page that is ready is shown at once, a slow one still gets the loader (up to 5 s). The short sound on navigation is unchanged.
- Without `loading.tsx`, a page that was not fetched ahead keeps the current page on screen until the new one is ready (then the loader after 400 ms).

### 4. Saved language and theme are rendered by the server (`layout.tsx`, `preferences-provider.tsx`)

The choice was only in local storage, so the server always sent French and dark, and the browser switched afterwards. Now that pages arrive with their content, that switch would be a visible flash. The choice is mirrored in two cookies (`rg-lang`, `rg-theme`, one year, no personal data) which the layout reads. Visitors without the cookie get the site default, as before.

### 5. Smaller things

- **Proxy** (`src/app/api/backend/[...path]/route.ts`): an anonymous GET that the API itself marks `public` is kept in memory for 30 s (300 entries at most), so filters, paging and repeated calls do not each pay a round trip to the API. A request with a session token never reads or writes this cache and still answers `private, no-store`. The key stays on the server.
- **Player** (`player-provider.tsx`): the player bar and the Spotify/YouTube embed code are loaded when there is a track to show, not with the page.
- **Images**: the largest image of each page has `sizes`, `preload` and `fetchPriority="high"` (covers went from 640 px to 256–384 px wide files); resized images are kept a month instead of 4 hours (`images.minimumCacheTTL`).

## What was checked

`scripts/perf/verify.mjs` (31 checks, all passing on this branch; 13 of them fail on `main`, as expected):

- the HTML of `/tracks` and `/artists` contains every title and name the API returns; track and artist pages have their `<h1>`, `<title>`, canonical and Open Graph tags; the sitemap still lists tracks and artists;
- unknown addresses answer 404;
- security headers are unchanged; pages answer `private, no-store`; the listener key appears in no HTML, RSC payload or browser file; the proxy never caches a request that carries a session token;
- a track started on `/tracks` keeps playing through three navigations and a "back": same document, same embed iframe, the embed keeps reporting progress;
- only public catalogue pages are fetched ahead, and nothing from our component with Save-Data;
- no console error or warning; hydration keeps every server-rendered element on 9 pages, also in the Los Angeles time zone; French/dark by default, English/light when chosen.

## Measure again

```bash
pnpm build
# run the build the way production does
cp -R .next/static .next/standalone/.next/static && cp -R public .next/standalone/public
(cd .next/standalone && set -a && . ../../.env.local && set +a && PORT=3111 HOSTNAME=127.0.0.1 node server.js) &

BASE=http://localhost:3111 node scripts/perf/verify.mjs                       # behaviour, from the repo root
BASE=http://localhost:3111 OUT=/tmp node scripts/perf/bench.mjs mylabel 5 none    # timings, no throttling
BASE=http://localhost:3111 OUT=/tmp node scripts/perf/bench.mjs mylabel 5 fast4g  # timings, fast 4G
node --test src/lib/prefetch-rules.test.mjs                                   # prefetch rules
```

Needs Node 24 and Google Chrome (macOS path in the scripts). `TRACK=` and `ARTIST=` choose the detail pages (defaults: `happier-lynn`, `lynn`, which exist in the local database). The bench keeps the service worker out so that throttling applies to every request; `WITH_SW=1` leaves it in. On a laptop, keep the machine awake during a run (`caffeinate -i …`).

## Not verified

- Real phones and real mobile networks; production (network, the API's real response time, the proxy in front of the site).
- The service worker in production. It was active during the behaviour checks (it registers on any production build), but its caches after a deployment were not exercised. It answers pages network-first, so it does not serve old pages while online.
- Several instances: the proxy's memory cache and Next's data cache are per process. With more than one container each has its own copy (harmless, slightly fewer hits).
- A signed-in session end to end (it needs a real account on the dashboard domain). Checked instead: the layout still receives the session cookie, and the proxy bypasses its cache when a token is present.

## Decisions left open

1. **Static pages / Cache Components.** Pages are fast but still rendered per request because the layout reads the session cookie. Making them static (or adopting Next 16 Cache Components with a static shell) would let a CDN serve them, at the price of moving the signed-in state to the browser (a short flash for signed-in visitors) and a larger migration. Worth it only if a CDN is put in front of the site.
2. **The navigation loader and sound.** The loader now appears only after 400 ms. It can be removed entirely, or the delay changed (`SHOW_AFTER_MS`). The sound still plays on every click.
3. **How much to fetch ahead.** 4 sections + 6 detail pages per page view, about 15–30 KB. Raise `WARM_LINKS` for more instant pages, lower it (or drop the warm-up and keep intent only) to spend less data.
4. **Freshness.** Catalogue data on pages can be 60 s old on the server, plus up to 5 minutes for a page fetched ahead. A new track therefore appears within about a minute on a fresh load. Lower the `revalidate` in `catalog.ts` if that is too long.
5. **Preference cookies.** `rg-lang` and `rg-theme` are functional cookies; add them to the cookies page if it lists cookies by name.
6. **Track rows as links.** `/tracks` rows only play; making the title a link to the track page would give that page the same instant navigation.
