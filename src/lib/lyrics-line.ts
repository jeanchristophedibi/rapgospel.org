export type LyricsLine = { t: number | null; text: string };

/** The line being sung: the last one whose start time has passed. -1 before the first. */
export function currentLine(lines: LyricsLine[], time: number): number {
  let found = -1;
  lines.forEach((line, i) => {
    if (line.t !== null && line.t <= time + 0.25) found = i;
  });
  return found;
}
