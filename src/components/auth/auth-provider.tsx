"use client";

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import type { SessionUser } from "@/lib/auth-constants";
import { authedFetch } from "@/lib/authed-fetch";

type AuthContextValue = {
  user: SessionUser | null;
  avatarUrl: string | null;
  isLoading: boolean;
  setUser: (user: SessionUser | null) => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser = null,
  initialHasBackendToken = false,
}: {
  children: ReactNode;
  initialUser?: SessionUser | null;
  initialHasBackendToken?: boolean;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [isLoading, setIsLoading] = useState(initialUser === null && initialHasBackendToken);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const isRefreshingRef = useRef(false);

  const refreshUser = async () => {
    if (isRefreshingRef.current) {
      return;
    }

    isRefreshingRef.current = true;

    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = (await response.json()) as { user: SessionUser | null };
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      isRefreshingRef.current = false;
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialUser) {
      setIsLoading(false);
      return;
    }

    if (!initialHasBackendToken) {
      setIsLoading(false);
      return;
    }

    void refreshUser();
  }, []);

  // Signed in from the other window (/users/signed-in): this page follows without reloading, the music goes on.
  useEffect(() => {
    const channel = new BroadcastChannel("rg-auth");
    channel.onmessage = () => void refreshUser();
    return () => channel.close();
  }, []);

  const userId = user?.id;
  useEffect(() => {
    // Read from the API, not the session cookie: the cookie would keep the old photo after a change.
    setAvatarUrl(null);
    if (!userId) return;
    const controller = new AbortController();
    authedFetch("/me/profile", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setAvatarUrl(data?.profile?.avatar_url ?? null))
      .catch(() => undefined); // the initials stay
    return () => controller.abort();
  }, [userId]);

  useEffect(() => {
    // Earlier versions kept the API token here, readable by page scripts.
    try { window.localStorage.removeItem("rg_backend_token"); } catch { /* storage closed: nothing there */ }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !user && initialHasBackendToken) {
        void refreshUser();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, avatarUrl, isLoading, setUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
