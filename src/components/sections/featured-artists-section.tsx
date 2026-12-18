import Link from "next/link";
import type { Artist } from "@/data/home-data";
import { usePreferences } from "@/components/ui/preferences-provider";

export function FeaturedArtistsSection({ artists }: { artists: Artist[] }) {
  const { locale } = usePreferences();
  const copy = locale === "fr"
    ? {
        title: "Artistes mis en avant",
        subtitle: "Decouvrez de nouveaux artistes et morceaux",
        cta: "Voir tout",
        tracks: "Titres",
        followers: "Followers",
      }
    : {
        title: "Featured Artists",
        subtitle: "Discover new artists and music",
        cta: "See All",
        tracks: "Tracks",
        followers: "Followers",
      };

  return (
    <section className="px-4 sm:px-8 py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div className="space-y-2 animate-[rg-card-rise_720ms_ease-out_both]">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">{copy.title}</h2>
            <p className="text-lg text-muted-foreground">{copy.subtitle}</p>
          </div>
          <Link href="/artists" className="group animate-[rg-card-rise_800ms_ease-out_both] rounded-md border border-border px-5 py-2.5 text-sm text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-foreground hover:text-background">{copy.cta}</Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {artists.map((artist, index) => (
            <div
              key={artist.id}
              className="relative aspect-[4/5] group"
              style={{ animation: `rg-card-rise 760ms ease-out ${index * 80}ms both` }}
            >
              <Link href={`/artists/${artist.username}`}>
                <div className="absolute inset-0 overflow-hidden rounded-2xl border border-black/10 transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_32px_70px_-40px_rgba(0,0,0,0.85)] dark:border-white/10">
                  <div className="absolute inset-0 bg-cover bg-center scale-110 transition-transform duration-700 group-hover:scale-[1.18]" style={{ backgroundImage: `url(${artist.avatar_url.medium})` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_34%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute inset-0 p-6 flex flex-col justify-end">
                    <div className="space-y-4">
                      <h3 className="text-3xl md:text-4xl tracking-tight text-white transition-transform duration-500 group-hover:-translate-y-1">{artist.full_name || artist.username}</h3>
                      <p className="text-lg font-medium text-zinc-200 transition-colors duration-300 group-hover:text-white">{artist.username}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-200">
                        <span>{artist.tracks_count} {copy.tracks}</span>
                        <span className="w-1 h-1 rounded-full bg-white/40" />
                        <span>{artist.followers_count} {copy.followers}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
