"use client";

// Calls that need the signed-in user go through /api/backend: the server adds the token from the httpOnly cookie,
// so the token never reaches page scripts.
export function authedFetch(input: string, init?: RequestInit) {
  const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
  const path = base && input.startsWith(base) ? input.slice(base.length) : input;
  return fetch(`/api/backend${path}`, { ...init, credentials: "same-origin" });
}
