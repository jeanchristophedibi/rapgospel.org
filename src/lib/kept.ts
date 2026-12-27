// What this browser remembers. Some browsers close or fill this storage: the site then goes on without it.
export function readKept(key: string, store: "localStorage" | "sessionStorage" = "localStorage"): string | null {
  try { return window[store].getItem(key); } catch { return null; }
}

export function keep(key: string, value: string, store: "localStorage" | "sessionStorage" = "localStorage") {
  try { window[store].setItem(key, value); } catch { /* not kept: asked or reset next time */ }
}
