const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** The day a title or a release came out, "" when nobody gave it. The day it was added here is not its release, except for a title sent to Rap Gospel itself. */
export const releaseDate = (item: { release_date?: unknown; created_at?: unknown; source?: unknown }): string =>
  text(item.release_date) || (item.source === "hosted" ? text(item.created_at).slice(0, 10) : "");
