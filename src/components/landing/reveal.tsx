"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

const VERSE = "« Faites éclater votre allégresse, et chantez ! »";

/** The number moves up and becomes the reference, the rings open, and the verse takes its place word by word. */
export function Reveal({ orbit }: { orbit: ReactNode }) {
  const [open, setOpen] = useState(false);
  const verse = useRef<HTMLQuoteElement>(null);
  useEffect(() => { if (open) verse.current?.focus({ preventScroll: true }); }, [open]); // the button is gone: read the verse next
  // Non-breaking after « and before ! and »: no mark alone on a line.
  const words = VERSE.replace("« ", "«\u00a0").replace(" ! »", "\u00a0!\u00a0»").split(" ");
  return (
    <div className={open ? "stage open" : "stage"}>
      <div className="orbit">
        {orbit}
        <div className="num disp"><span>98:4</span></div>
        {open ? (
          <figure>
            <blockquote ref={verse} tabIndex={-1} className="disp">
              {words.map((word, i) => <span key={word} style={{ "--i": i } as CSSProperties}>{word} </span>)}
            </blockquote>
            <figcaption className="mono">Psaumes 98:4</figcaption>
          </figure>
        ) : null}
      </div>
      <div className="ask" inert={open}>
        <div>
          <p className="ready">Prêt ?</p>
          <div className="btn-wrap"><button type="button" className="pill pill-lime" onClick={() => setOpen(true)}>Toucher pour révéler</button></div>
        </div>
      </div>
    </div>
  );
}
