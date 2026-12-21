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
