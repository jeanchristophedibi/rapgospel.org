// The "new track" card (/tracks/{slug}/carte): its formats, the address it shows and how big its title can be.

export const FORMATS = {
  square: { width: 1080, height: 1080, label: "carre" },  // Instagram post
  story: { width: 1080, height: 1920, label: "story" },   // story, WhatsApp status, TikTok
  wide: { width: 1200, height: 630, label: "paysage" },   // link preview
} as const;
export type CardFormat = keyof typeof FORMATS;

export const cardFormat = (value: string | null): CardFormat => (value && Object.hasOwn(FORMATS, value) ? (value as CardFormat) : "square");

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The artist's published smart link with the same title (its clicks are counted), otherwise the track's page. */
export function cardLink(track: { slug: string; title: string }, smartLinks: unknown[], site: string): string {
  const same = smartLinks.find((l): l is { public_url: string } => {
    const { title, public_url: url } = (l ?? {}) as Record<string, unknown>;
    return typeof title === "string" && typeof url === "string" && /^https?:\/\//i.test(url) && plain(title) === plain(track.title);
  });
  return same ? same.public_url : `${site}/tracks/${encodeURIComponent(track.slug)}`;
}

export const shortLink = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

/** Cuts at `max` characters (not bytes, so accents and emoji stay whole). */
export const clampText = (text: string, max: number) => {
  const chars = [...text.trim()];
  return chars.length > max ? `${chars.slice(0, max - 1).join("").trimEnd()}…` : chars.join("");
};

/** Full size up to 12 characters, then smaller in step with the length, never under 45 %: a long title wraps on two lines instead of overflowing. */
export const titleSize = (title: string, base: number) => {
  const n = [...title].length;
  return Math.round(n <= 12 ? base : Math.max(base * 0.45, (base * 12) / n));
};

/** Never narrower than the letter really is in Archivo Black Italic, in parts of the font size (read in the font file; accents change nothing). */
const letterWidth = (c: string) => (/[ ijlIrtf.,:;!'’"|()[\]-]/.test(c) ? 0.44 : /[a-ln-vx-z0-9#+?$_]/.test(c) ? 0.67 : /[A-FJLPR-TVX-Z]/.test(c) ? 0.78 : /[GHKNOQU]/.test(c) ? 0.83 : /[MWmwæœ@%…&]/.test(c) ? 1.03 : 1.25);
const textWidth = (s: string) => [...s.normalize("NFD").replace(/\p{Diacritic}/gu, "")].reduce((sum, c) => sum + letterWidth(c), 0);

/** titleSize, then smaller until the whole title holds in `width` pixels and `lines` lines, no word past the edge. The card has no way to measure text by itself. */
export const fitTitle = (title: string, base: number, width: number, lines: number) => {
  const words = title.split(/\s+/).map(textWidth);
  const holds = (size: number) => {
    const room = (width * 0.98) / size; // the last letter leans past its own width
    let used = 1, line = 0;
    for (const word of words) {
      if (word > room) return false;
      if (line && line + letterWidth(" ") + word > room) { used++; line = word; } else line += (line && letterWidth(" ")) + word;
    }
    return used <= lines;
  };
  let size = titleSize(title, base);
  while (size > 20 && !holds(size)) size--;
  return size;
};
