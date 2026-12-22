import { cookies } from "next/headers";
import { getPreferenceDefaults, normalizeLocale, type Locale } from "@/lib/preferences";

/** The visitor's language in a server component: their saved choice (cookie set by PreferencesProvider), else the site default. */
export async function serverLocale(): Promise<Locale> {
  return normalizeLocale((await cookies()).get("rg-lang")?.value, getPreferenceDefaults().locale);
}
