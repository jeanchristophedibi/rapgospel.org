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

export function isMaintenanceMessage(message: string | null | undefined, locale: "fr" | "en" = "fr") {
  return message === getMaintenanceMessage(locale);
}

export function toUserFacingErrorMessage(
  message: string | null | undefined,
  locale: "fr" | "en" = "fr",
  status?: number,
) {
  if (isDebugModeEnabled()) {
    return message ?? getMaintenanceMessage(locale);
  }

  if (typeof status === "number" && isServerErrorStatus(status)) {
    return getMaintenanceMessage(locale);
  }

  if (!message) {
    return getMaintenanceMessage(locale);
  }

  const serverStatusMatch = message.match(/\((\d{3})\)/);
  const parsedStatus = serverStatusMatch ? Number(serverStatusMatch[1]) : null;
  if (parsedStatus && isServerErrorStatus(parsedStatus)) {
    return getMaintenanceMessage(locale);
  }

  if (/500|501|502|503|504/.test(message) && /unable|error|erreur|failed|maintenance/i.test(message)) {
    return getMaintenanceMessage(locale);
  }

  return message;
}
