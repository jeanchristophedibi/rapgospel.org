"use client";

const AUTH_TOKEN_KEY = "rg_backend_token";
export const AUTH_TOKEN_CHANGED_EVENT = "rg:auth-token-changed";

function dispatchAuthTokenChangedEvent() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new CustomEvent(AUTH_TOKEN_CHANGED_EVENT));
}

export function getBackendAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setBackendAuthToken(token: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  dispatchAuthTokenChangedEvent();
}

export function clearBackendAuthToken() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  dispatchAuthTokenChangedEvent();
}

export async function handleUnauthenticated() {
  clearBackendAuthToken();
  await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => undefined);
  window.location.href = "/users/sign_in";
}
