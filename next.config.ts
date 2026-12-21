import { OPTIMIZED_IMAGE_HOSTS } from "./src/lib/image-hosts";
import type { NextConfig } from "next";

const DASHBOARD_URL = process.env.DASHBOARD_URL ?? "https://dashboard.rapgospel.org";
// The API serves the one public smart link page (it counts views and clicks).
// Its public address, not RAPGOSPEL_API_URL, which may be an address inside the server's network.
const HUB_URL = process.env.HUB_PUBLIC_URL ?? "https://hub.rapgospel.org";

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
        source: "/((?!embed/).*)",
        headers: [...base, { key: "X-Frame-Options", value: "DENY" }, { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" }],
      },
      // The embeddable player is meant to be shown inside other sites.
      { source: "/embed/:path*", headers: [...base, { key: "Content-Security-Policy", value: "frame-ancestors *; object-src 'none'; base-uri 'self'" }] },
    ];
  },
  output: "standalone",
  async redirects() {
    return [
      { source: "/smart-link/:path*", destination: `${HUB_URL}/smart-link/:path*`, permanent: false },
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
      { source: "/purchases", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/purchases/:path*", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/store/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/:username/settings/:section", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/account_connections", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/account_connections/:id/approve", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/admin", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/articles/mine", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/articles/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/checkout/failure", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/checkout/payment", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/checkout/success", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/conversations", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/conversations/:id", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/conversations/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/cart", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/events", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/followers", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/following", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/projects", destination: `${DASHBOARD_URL}/dashboard/projects`, permanent: false },
      { source: "/dashboard/projects/new", destination: `${DASHBOARD_URL}/dashboard/projects/new`, permanent: false },
      { source: "/dashboard/purchases", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/purchases/:id", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/purchases/music", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/purchases/products", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/purchases/tickets", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/sales", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/settings", destination: `${DASHBOARD_URL}/dashboard/settings`, permanent: false },
      { source: "/dashboard/shop", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/shop/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/shop/store", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/shop/store/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/store", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/store/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/dashboard/tracks", destination: `${DASHBOARD_URL}/dashboard/tracks`, permanent: false },
      { source: "/events/:slug/attendees", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/edit", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/recordings", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/schedule", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/settings", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/streaming", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/team", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/:slug/tickets", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/events/new", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/playlists/:slug/edit", destination: `${DASHBOARD_URL}/dashboard/collections/:slug/edit`, permanent: false },
      { source: "/playlists/new", destination: `${DASHBOARD_URL}/dashboard/collections/new`, permanent: false },
      { source: "/product_cart", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/releases/:slug/edit", destination: `${DASHBOARD_URL}/dashboard/collections/:slug/edit`, permanent: false },
      { source: "/releases/new", destination: `${DASHBOARD_URL}/dashboard/collections/new`, permanent: false },
      { source: "/sales", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/sales/:id", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/service_bookings", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/service_bookings/:id", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/store/:slug/edit", destination: `${DASHBOARD_URL}/dashboard`, permanent: false },
      { source: "/tracks/:slug/edit", destination: `${DASHBOARD_URL}/tracks/:slug/edit`, permanent: false },
      { source: "/tracks/new", destination: `${DASHBOARD_URL}/tracks/new`, permanent: false },
      { source: "/users/invitation/accept", destination: `${DASHBOARD_URL}/users/invitation/accept`, permanent: false },
      { source: "/users/password/edit", destination: `${DASHBOARD_URL}/users/password/edit`, permanent: false },
      { source: "/users/password/new", destination: `${DASHBOARD_URL}/users/password/new`, permanent: false },
      { source: "/users/sign_in", destination: `${DASHBOARD_URL}/users/sign_in`, permanent: false },
      { source: "/users/sign_up", destination: `${DASHBOARD_URL}/users/sign_up`, permanent: false },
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
  },

};

export default nextConfig;
