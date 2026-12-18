"use client";

import { usePathname } from "next/navigation";
import { AppleSidebarNav } from "@/components/ui/apple-switch";
import { type SessionUser } from "@/lib/auth-constants";

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" /><path d="M21 12H9" />
    </svg>
  );
}

type NavItem = { label: string; href: string; icon: React.ReactNode };

type Props = {
  user: SessionUser;
  isDark: boolean;
  initials: string;
  navItems: NavItem[];
  isSigningOut: boolean;
  onSignOut: () => void;
  labels: { signOut: string; signingOut: string };
  mutedSm: string;
};

export function DashboardSidebar({ user, isDark, initials, navItems, isSigningOut, onSignOut, labels, mutedSm }: Props) {
  const pathname = usePathname();

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6";

  const avatarClass = isDark
    ? "flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/8 text-xl font-black"
    : "flex h-16 w-16 items-center justify-center rounded-full border border-stone-300 bg-stone-100 text-xl font-black text-stone-950";

  const roleClass = isDark
    ? "rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300"
    : "rounded-full border border-stone-300 bg-stone-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600";

  const signOutClass = isDark
    ? "flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
    : "flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-100 px-4 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-200 disabled:cursor-not-allowed disabled:opacity-50";

  const dividerClass = isDark ? "mt-5 border-t border-white/10 pt-5" : "mt-5 border-t border-stone-200 pt-5";

  const content = (
    <>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className={avatarClass}>{initials}</div>
        <div>
          <p className="text-base font-bold">{user.name}</p>
          <p className={`text-xs ${mutedSm}`}>{user.email}</p>
        </div>
        <span className={roleClass}>{user.role}</span>
      </div>

      <AppleSidebarNav items={navItems} pathname={pathname} isDark={isDark} />

      <div className={dividerClass}>
        <button type="button" onClick={onSignOut} disabled={isSigningOut} className={signOutClass}>
          <LogoutIcon />
          {isSigningOut ? labels.signingOut : labels.signOut}
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className={`${card} flex flex-col lg:hidden`}>{content}</aside>
      <div className="hidden lg:block">
        <aside className={`${card} fixed top-24 z-20 flex w-64 flex-col`}>{content}</aside>
      </div>
    </>
  );
}
