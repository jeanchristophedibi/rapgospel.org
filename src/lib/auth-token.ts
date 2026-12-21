"use client";

/** The session is no longer valid: forget it. The visitor stays on the page, everything here can be read signed out. */
export async function endSession() {
  await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => undefined);
}
