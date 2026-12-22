import { SectionTitle, TrackRows } from "@/components/lecteur/lecteur";
import type { Track } from "@/data/home-data";

/** Tracks of other artists this artist accepted a credit on (`credited_tracks` of the artist JSON). Nothing when there is none. */
export function CreditedTracks({ tracks, title, isDark, labels }: { tracks: Track[]; title: string; isDark: boolean; labels: { play: string; pause: string } }) {
  if (tracks.length === 0) return null;
  return (
    <>
      <SectionTitle className="mt-12">{title}</SectionTitle>
      <div className="mt-4">
        <TrackRows tracks={tracks} isDark={isDark} labels={labels} subtitle={(track) => track.user.full_name || track.user.name || ""} />
      </div>
    </>
  );
}
