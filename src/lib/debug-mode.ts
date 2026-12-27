export function isDebugModeEnabled() {
  const raw = process.env.DEBUG_MODE ?? process.env.NEXT_PUBLIC_DEBUG_MODE;
  if (!raw) {
    return false;
  }

  const normalized = raw.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "on";
}

export function isServerErrorStatus(status: number) {
  return status >= 500 && status <= 599;
}

export function getMaintenanceMessage(locale: "fr" | "en" = "fr") {
  return locale === "fr"
    ? "La page est actuellement en maintenance ou en construction."
    : "This page is currently under maintenance or construction.";
}
