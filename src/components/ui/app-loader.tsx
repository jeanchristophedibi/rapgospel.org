"use client";

export function AppLoader() {
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-background/72 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute inset-y-0 left-[-18%] w-[38%] rotate-[10deg] bg-[linear-gradient(90deg,transparent,rgba(120, 241, 39,0.16),transparent)] animate-[rg-route-veil_760ms_cubic-bezier(0.22,1,0.36,1)_both]" />
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(120, 241, 39,0.10),transparent_52%)] animate-[rg-route-fade_520ms_ease-out_both]" />
      </div>
      <div className="rg-apple-popup flex min-w-[18rem] flex-col items-center gap-5 px-8 py-8 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute h-20 w-20 rounded-full bg-brand-600/10 blur-2xl" />
          <span className="absolute h-16 w-16 rounded-full border border-brand-600/20 dark:border-white/10" />
          <span className="absolute h-10 w-10 rounded-full border-2 border-brand-600/20" />
          <span className="absolute h-3.5 w-3.5 rounded-full bg-brand-600 animate-pulse" />
          <span className="absolute h-px w-20 overflow-hidden rounded-full bg-brand-600/15">
            <span className="block h-full w-1/2 animate-[rg-loader-scan_850ms_ease-in-out_infinite] rounded-full bg-brand-600" />
          </span>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">Transition en cours</p>
          <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">rapgospel.org</p>
        </div>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-brand-600/10">
          <span className="block h-full w-1/3 animate-[rg-loader-bar_900ms_ease-in-out_infinite] rounded-full bg-brand-600" />
        </div>
      </div>
    </div>
  );
}
