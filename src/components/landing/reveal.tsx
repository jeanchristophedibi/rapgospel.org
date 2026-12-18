"use client";

import { useState } from "react";

export function Reveal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open ? (
        <>
          <blockquote className="disp">« Faites éclater votre allégresse, et chantez ! »</blockquote>
          <cite className="mono">Psaumes 98:4</cite>
        </>
      ) : (
        <>
          <p className="ready">Prêt ?</p>
          <div className="btn-wrap"><button className="pill pill-lime" onClick={() => setOpen(true)}>Toucher pour révéler</button></div>
        </>
      )}
    </>
  );
}
