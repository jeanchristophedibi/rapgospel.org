import Image from "next/image";
import Link from "next/link";
import type { Release } from "@/data/home-data";

export function AlbumReleasesSection({ releases }: { releases: Release[] }) {
  return (
    <section className="px-4 sm:px-8 py-16 md:py-24">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {releases.map((content) => (
            <div key={content.id} className="w-full aspect-[4/5] h-full group relative rounded-3xl overflow-hidden shadow-xl transition-all duration-300 hover:scale-[1.04]">
              <Link href={`/albums/${content.slug}`} className="block h-full w-full">
                <div className="absolute inset-0 bg-cover bg-center transition-all duration-300 rounded-3xl" style={{ backgroundImage: `url(${content.cover_url.medium})` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10 rounded-3xl" />
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6">
                  <div className="backdrop-blur-md bg-black/35 rounded-2xl p-4 shadow-lg border border-white/20">
                    <h3 className="font-bold tracking-tight text-2xl text-white mb-2">{content.title}</h3>
                    <div className="flex items-center gap-3">
                      <Image src={content.user.avatar_url.small} alt={content.user.username} width={32} height={32} className="w-8 h-8 rounded-full object-cover ring-2 ring-white/20" />
                      <p className="text-sm font-medium text-white">{content.user.username}</p>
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
