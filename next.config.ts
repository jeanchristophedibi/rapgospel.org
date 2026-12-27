import { OPTIMIZED_IMAGE_HOSTS } from "./src/lib/image-hosts";
import type { NextConfig } from "next";

const APP_URL = "https://app.rapgospel.org";

// Pictures and sounds are shown under this site's address and relayed from the API, so its own name never reaches visitors.
// The API answers with those same addresses (PUBLIC_URL there).
const API_ORIGIN = new URL(process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL || "https://hub.rapgospel.org/api/v1").origin;
const RELAYED = ["/media/:path*", "/images/artists/:path*", "/images/default/:path*", "/api/v1/tracks/:slug/audio", "/api/v1/tracks/:slug/download", "/api/v1/tracks/:slug/snippet/audio", "/api/v1/tracks/:slug/snippet/download"];

// Security headers on every response. No script-src: the players load Spotify and YouTube scripts.
const base = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/((?!embed/|media/|images/artists/|images/default/|api/v1/).*)", // relayed files keep the API's stricter ones
        headers: [...base, { key: "X-Frame-Options", value: "DENY" }, { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" }],
      },
      // The embeddable player is meant to be shown inside other sites.
      { source: "/embed/:path*", headers: [...base, { key: "Content-Security-Policy", value: "frame-ancestors *; object-src 'none'; base-uri 'self'" }] },
    ];
  },
  output: "standalone",
  async rewrites() {
    return [
      ...RELAYED.map((source) => ({ source, destination: `${API_ORIGIN}${source}` })),
      { source: "/apple-touch-icon:end(-precomposed)?.png", destination: "/apple-icon.png" }, // iPhones ask for these by themselves, whatever the page says
    ];
  },
  async redirects() {
    return [
      // Nouveau site : la recherche est sur l'accueil et sur chaque liste ; les playlists se font dans l'app.
      { source: "/search", destination: "/tracks", permanent: false },
      { source: "/playlists", destination: "https://app.rapgospel.org/playlists", permanent: false },
      { source: "/playlists/new", destination: "https://app.rapgospel.org/compte/playlists/nouvelle", permanent: false },
      { source: "/playlists/:slug/edit", destination: "https://app.rapgospel.org/compte/playlists/:slug/modifier", permanent: false },
      { source: "/playlists/:slug", destination: "https://app.rapgospel.org/sorties/:slug", permanent: false }, // l'adresse que donne « Partager » dans l'app
      { source: "/contacts", destination: "/contact", permanent: false },
      { source: "/collection", destination: "/t-shirts", permanent: false },
      // Events, tickets, the beatstore, the store and courses are switched off for now.
      { source: "/courses", destination: "/", permanent: false },
      { source: "/courses/:path*", destination: "/", permanent: false },
      { source: "/store", destination: "/", permanent: false },
      { source: "/store/:path*", destination: "/", permanent: false },
      { source: "/product_cart", destination: "/", permanent: false },
      { source: "/checkout/:path*", destination: "/", permanent: false },
      { source: "/:username/products", destination: "/", permanent: false },
      { source: "/:username/products/:path*", destination: "/", permanent: false },
      { source: "/beatstore", destination: "/", permanent: false },
      { source: "/events", destination: "/", permanent: false },
      { source: "/events/:path*", destination: "/", permanent: false },
      // The signed-in space is in the app. It knows these former addresses and leads each to its screen (its next.config.ts); what follows « ? » goes along.
      ...["/dashboard/:path*", "/tracks/new", "/tracks/:slug/edit", "/releases/new", "/releases/:slug/edit", "/:username/settings/:section",
        "/users/sign_in", "/users/sign_up", "/users/password/new", "/users/password/edit", "/users/invitation/accept",
        "/conversations/:path*", "/account_connections/:path*", "/purchases/:path*", "/sales/:path*", "/service_bookings/:path*", "/admin"]
        .map((source) => ({ source, destination: `${APP_URL}${source}`, permanent: false })),
      { source: "/articles/:page(new|mine)", destination: `${APP_URL}/compte`, permanent: false },
    ];
  },
  images: {
    remotePatterns: OPTIMIZED_IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
    // Covers and photos do not change under the same address: resize each one once a month, not every 4 hours.
    minimumCacheTTL: 2_592_000,
  },
  experimental: {
    // A page seen less than a minute ago is shown again without asking the server.
    staleTimes: { dynamic: 60 },
    // A paused song stops reading: the relay waits for it 10 minutes instead of cutting it after 30 seconds.
    proxyTimeout: 600_000,
  },

};

export default nextConfig;
