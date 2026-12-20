import { SITE_URL } from "@/lib/site";

/** The dashboard's sign-in or sign-up page (rapgospel.org redirects /users/*), coming back to `path` afterwards. */
export const authHref = (kind: "sign_in" | "sign_up", path: string) => `/users/${kind}?next=${encodeURIComponent(SITE_URL + path)}`;
