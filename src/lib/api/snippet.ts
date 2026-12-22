// The audio snippet of a title, as its page (/tracks/{slug}/extrait) needs it.

export type Snippet = { title: string; artist: string; artistUsername: string | null; cover: string; seconds: number; audioUrl: string; downloadUrl: string | null; fullUrl: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const record = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

/** The API's answer (GET /tracks/{slug}/snippet) as the page needs it, null when it is not one. */
export function toSnippet(data: unknown): Snippet | null {
  const { track, snippet, full_url: fullUrl } = record(data);
  const { title, cover_url: cover, user } = record(track);
  const { duration, audio_url: audioUrl, download_url: downloadUrl } = record(snippet);
  if (!text(title) || !text(audioUrl) || !text(fullUrl) || typeof duration !== "number") return null;
  const { large, medium } = record(cover);
  return {
    title: text(title), artist: text(record(user).full_name) || text(record(user).username), artistUsername: text(record(user).username) || null,
    cover: text(large) || text(medium), seconds: duration, audioUrl: text(audioUrl), downloadUrl: text(downloadUrl) || null, fullUrl: text(fullUrl),
  };
}
