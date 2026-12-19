"use client";

export async function handleUnauthenticated() {
  await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => undefined);
  window.location.href = "/users/sign_in";
}
