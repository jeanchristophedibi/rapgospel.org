/** Someone credited on a track. `username` is set only when that person has a public artist page to link to. */
export type TrackCredit = { role: string; name: string; username: string };

/** The `credits` of the track JSON: accepted credits only, in the order the artist gave them. */
export function mapTrackCredits(value: unknown): TrackCredit[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
    if (typeof item.role !== "string" || typeof item.name !== "string" || !item.name) return [];
    return [{ role: item.role, name: item.name, username: typeof item.username === "string" ? item.username : "" }];
  });
}
