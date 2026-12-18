import Link from "next/link";
import { redirect } from "next/navigation";

export default function BeatstoreGatewayPage() {
  const beatstoreUrl = process.env.NEXT_PUBLIC_BEATSTORE_URL?.trim();

  if (beatstoreUrl) {
    redirect(beatstoreUrl);
  }

  return (
    <main className="min-h-screen bg-black px-4 py-20 text-white sm:px-8">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-white/10 bg-white/5 p-8 sm:p-12">
        <p className="text-xs uppercase tracking-[0.24em] text-zinc-400">Beatstore gateway</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Beat licensing now belongs to a dedicated product.</h1>
        <p className="mt-6 max-w-3xl text-base leading-8 text-zinc-300">
          RapGospel Web remains the listening platform for tracks, playlists, artists, releases and events. Beat licensing, producer catalogs, kits and seller workflows are being moved into RapGospel Beatstore as a separate experience.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
            <p className="text-sm font-semibold text-white">RapGospel Web</p>
            <p className="mt-3 text-sm leading-7 text-zinc-400">Streaming, discovery, artists, playlists, releases and events.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
            <p className="text-sm font-semibold text-white">RapGospel Beatstore</p>
            <p className="mt-3 text-sm leading-7 text-zinc-400">Beats, licenses, producer products, seller dashboard and orders.</p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/artists" className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5">Back to artists</Link>
          <Link href="/tracks" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200">Continue listening</Link>
        </div>
      </div>
    </main>
  );
}
