// Remote hosts Next may resize. next/image throws on any other host, so those stay unoptimized.
export const OPTIMIZED_IMAGE_HOSTS = ["rapgospel.org", "hub.rapgospel.org", "i.scdn.co", "images.unsplash.com"];

export function canOptimizeImage(src: unknown): boolean {
  if (typeof src !== "string") return true; // static import
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

const OURS = /^https:\/\/rapgospel\.org\/(media|images\/artists)\//;
const copy = (src: string, width: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
/**
 * What an <img> needs to show an artist's photo at its real size: ours are kept as the artist sent them, up to several MB, and Next makes lighter copies.
 * `sizes`: the width the photo takes. Without it, a small round one. A photo from elsewhere (Spotify, YouTube) stays as it is.
 */
export function lightPhoto(src: string, sizes?: string): { sizes?: string; srcSet?: string; src: string } {
  if (!OURS.test(src)) return { src };
  if (!sizes) return { src: copy(src, 256) };
  return { sizes, srcSet: [384, 640, 1080].map((w) => `${copy(src, w)} ${w}w`).join(", "), src: copy(src, 640) };
}
