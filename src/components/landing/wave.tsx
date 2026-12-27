"use client";

const BARS = 96;

// shortcut: the bars are drawn, not measured from the sound; compute real peaks at upload if that starts to matter.
const heights = (() => {
  let s = 7;
  return Array.from({ length: BARS }, (_, i) => {
    s = (s * 9301 + 49297) % 233280;
    return 0.18 + ((0.82 * Math.pow(Math.abs(Math.sin(i / 7.3) * 0.6 + (s / 233280) * 0.7), 1.1)) % 1);
  });
})();

const seekBars = heights.slice(0, 64);

/** The same wave as a seek bar: the slider on top of the bars stays the real control, for keyboard and screen readers. */
export function WaveSeek({ progress, onSeek, label, isDark, disabled = false, className = "h-12" }: { progress: number; onSeek: (percent: number) => void; label: string; isDark: boolean; disabled?: boolean; className?: string }) {
  return (
    <div className={`relative rounded focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-brand-500 ${disabled ? "opacity-40" : ""} ${className}`}>
      <div aria-hidden="true" className="flex h-full items-center gap-[2px]">
        {seekBars.map((height, index) => (
          <span
            key={index}
            className={`min-w-0 flex-1 rounded-full transition-colors ${(index / seekBars.length) * 100 < progress ? "bg-brand-500" : isDark ? "bg-white/20" : "bg-black/15"}`}
            style={{ height: `${Math.round(height * 100)}%` }}
          />
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={progress}
        disabled={disabled}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label={label}
        className={`absolute inset-0 h-full w-full opacity-0 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
      />
    </div>
  );
}
