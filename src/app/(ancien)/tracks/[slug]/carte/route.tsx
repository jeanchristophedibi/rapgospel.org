/* eslint-disable @next/next/no-img-element -- these <img> are drawn by next/og into a PNG, not shown in a page */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getPublicJson } from "@/lib/catalog";
import { cardFormat, cardLink, clampText, fitTitle, FORMATS, shortLink } from "@/lib/share-card";
import { SITE_URL } from "@/lib/site";

type Json = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

// Read once per server: Archivo is the site's title face (public/fonts, SIL Open Font License).
const files = (async () => {
  const dir = join(process.cwd(), "public");
  const [black, medium, logo] = await Promise.all([
    readFile(join(dir, "fonts/Archivo-BlackItalic.ttf")), readFile(join(dir, "fonts/Archivo-Medium.ttf")), readFile(join(dir, "logo/logo-black.png")),
  ]);
  return { black, medium, logo: `data:image/png;base64,${logo.toString("base64")}` };
})();

/** The cover as a data URL, or null when it is missing, slow, or a kind the renderer cannot draw (only PNG and JPEG). */
async function coverOf(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(new URL(url, SITE_URL), { signal: AbortSignal.timeout(4000) });
    const type = response.headers.get("content-type")?.split(";")[0].trim() ?? "";
    if (!response.ok || !["image/png", "image/jpeg"].includes(type)) return null;
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

/** GET /tracks/{slug}/carte?format=square|story|wide[&download=1]: a "Nouveau titre" card for the artist to post. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const query = new URL(request.url).searchParams;
  const format = cardFormat(query.get("format"));
  const { width, height, label } = FORMATS[format];

  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}`);
  const track = (data?.track ?? null) as Json | null;
  if (!track) return new Response(status === 404 ? "Titre introuvable" : "Indisponible", { status: status === 404 ? 404 : 502 });

  const title = clampText(text(track.title) ?? slug, 120);
  const user = (track.user ?? {}) as Json;
  const artist = clampText(text(user.full_name) ?? text(user.name) ?? text(user.username) ?? "", 40);
  const cover = (track.cover_url ?? {}) as Json;
  const profile = text(user.username) ? (await getPublicJson(`/artists/${encodeURIComponent(String(user.username))}`)).data : null;
  const link = shortLink(cardLink({ slug, title: text(track.title) ?? slug }, Array.isArray(profile?.smart_links) ? profile.smart_links : [], SITE_URL));
  const coverUrl = text(cover.large) ?? text(cover.medium);
  const [{ black, medium, logo }, picture] = await Promise.all([files, coverOf(coverUrl)]);

  const wide = format === "wide";
  const side = wide ? 470 : format === "story" ? 860 : 560;
  const base = wide ? 84 : format === "story" ? 128 : 104;
  const art = picture
    ? <img src={picture} width={side} height={side} style={{ borderRadius: 8, objectFit: "cover" }} alt="" />
    : null; // no usable cover: the title alone carries the card, bigger
  const room = wide ? (picture ? width - 2 * 64 - side - 56 : 620) : width - 140; // beside the cover, or the card without its margins
  const size = fitTitle(title, picture ? base : base * 1.35, room, 3);

  const words = (
    <div style={{ display: "flex", flexDirection: "column", ...(wide ? { flex: 1 } : {}), minWidth: 0, alignItems: wide ? "flex-start" : "center", textAlign: wide ? "left" : "center" }}>
      <div style={{ fontFamily: "Archivo", fontWeight: 500, fontSize: wide ? 26 : 32, letterSpacing: 6, color: "#B8F44A" }}>NOUVEAU TITRE</div>
      <div style={{ fontFamily: "Archivo Black", fontStyle: "italic", fontSize: size, lineHeight: 1.02, marginTop: 14, lineClamp: 3, wordBreak: "break-word", display: "block", maxWidth: room }}>{title}</div>
      {artist ? <div style={{ fontFamily: "Archivo", fontWeight: 500, fontSize: wide ? 34 : 44, color: "#d6d3d1", marginTop: 18 }}>{artist}</div> : null}
      <div style={{ display: "flex", marginTop: wide ? 28 : 40, padding: wide ? "12px 22px" : "16px 30px", borderRadius: 999, background: "#B8F44A", color: "#111", fontFamily: "Archivo", fontWeight: 500, fontSize: link.length > 34 ? (wide ? 20 : 26) : wide ? 26 : 32 }}>{link}</div>
    </div>
  );

  const image = new ImageResponse(
    (
      <div style={{ width, height, display: "flex", flexDirection: wide ? "row" : "column", alignItems: "center", justifyContent: "center", gap: 56, padding: wide ? 64 : 70, background: "#111111", color: "#fff", position: "relative" }}>
        <img src={logo} width={wide ? 64 : 88} height={wide ? 64 : 88} style={{ position: "absolute", top: wide ? 28 : 44, right: wide ? 32 : 48 }} alt="" />
        {art}
        {words}
      </div>
    ),
    {
      width, height,
      fonts: [{ name: "Archivo Black", data: black, style: "italic", weight: 900 }, { name: "Archivo", data: medium, style: "normal", weight: 500 }],
    },
  );
  // Public picture of a public track: a day in the CDN, a week stale; the dashboard adds ?v= when the title or cover changes.
  // A cover that did not come in time is asked again at once: the card without it is not kept.
  image.headers.set("Cache-Control", coverUrl && !picture ? "no-store" : "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
  image.headers.set("Access-Control-Allow-Origin", "*"); // the dashboard fetches it to share the file itself
  if (query.get("download")) image.headers.set("Content-Disposition", `attachment; filename="${slug.replace(/[^a-z0-9-]/gi, "")}-${label}.png"`);
  return image;
}
