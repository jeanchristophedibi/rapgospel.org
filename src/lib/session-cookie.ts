// Same options as the dashboard, which sets the session: COOKIE_DOMAIN (".rapgospel.org" in production) makes it one
// session for both sites. Clearing it must use the same domain, or the browser keeps it.
export const SESSION_COOKIE = {
  httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7,
  ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
} as const;
