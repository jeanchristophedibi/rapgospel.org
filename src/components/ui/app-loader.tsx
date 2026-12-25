"use client";

import Image from "next/image";

// Brand loader: monogram, wordmark and an equalizer that bounces like a track playing.
export function AppLoader() {
  return (
    <div role="status" aria-live="polite" className="rg-loader [view-transition-name:rg-loader] fixed inset-0 z-[120] flex items-center justify-center bg-[#141414]/90 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6">
        <Image src="/brand/mark-light.png" alt="" width={72} height={72} priority className="rg-loader-mark h-[72px] w-[72px]" />
        <p className="text-2xl font-black uppercase italic tracking-tight text-white [font-family:var(--font-archivo)] [font-stretch:125%]">Rap Gospel</p>
        <div className="flex h-8 items-end gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="rg-loader-bar block w-1.5 rounded-full bg-[#A4EE22]" style={{ animationDelay: `${i * 110}ms` }} />
          ))}
        </div>
        <span className="sr-only">Chargement…</span>
      </div>
    </div>
  );
}
