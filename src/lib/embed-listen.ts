/** When a play inside Spotify's or YouTube's own player counts as a listen on Rap Gospel.
 *
 * The embeds report where they are in the title every half second. Time heard is what moves forward at about that pace:
 * a seek is a jump, not listening, and a pause repeats the same position. A listen is 30 seconds heard, the length
 * after which Spotify itself counts a stream.
 */
export const EMBED_LISTEN_SECONDS = 30;
const MAX_STEP = 2; // seconds between two reports that still count as playing; the embeds report every 0.5 s

export type EmbedHeard = { id: string | number | null; last: number; seconds: number };

export const nothingHeard: EmbedHeard = { id: null, last: 0, seconds: 0 };

/** The state after a report of `position` (seconds) for title `id`. A new title starts again from zero. */
export function heardAfter(state: EmbedHeard, id: string | number, position: number): EmbedHeard {
  if (state.id !== id) return { id, last: position, seconds: 0 };
  const step = position - state.last;
  return { id, last: position, seconds: step > 0 && step <= MAX_STEP ? state.seconds + step : state.seconds };
}
