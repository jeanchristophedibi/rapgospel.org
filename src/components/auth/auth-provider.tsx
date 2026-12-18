"use client";

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import type { SessionUser } from "@/lib/auth-constants";
import { AUTH_TOKEN_CHANGED_EVENT, getBackendAuthToken, setBackendAuthToken } from "@/lib/auth-token";

type AuthContextValue = {
  user: SessionUser | null;
  isLoading: boolean;
  setUser: (user: SessionUser | null) => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function restoreBackendToken() {
  try {
    const tokenResponse = await fetch("/api/auth/restore-token", { credentials: "include" });
    if (!tokenResponse.ok) {
      return;
    }

    const tokenData = (await tokenResponse.json()) as { token: string | null };
    if (tokenData.token) {
      setBackendAuthToken(tokenData.token);
    }
  } catch {
    // restore token is best-effort
  }
}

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

      const data = (await response.json()) as { user: SessionUser | null; hasBackendToken?: boolean };
      setUser(data.user);

      if (data.user && data.hasBackendToken && !getBackendAuthToken()) {
        await restoreBackendToken();
      }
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

      if (initialHasBackendToken && !getBackendAuthToken()) {
        void restoreBackendToken();
      }

      return;
    }

    if (!initialHasBackendToken) {
      setIsLoading(false);
      return;
    }

    void refreshUser();
  }, []);

  useEffect(() => {
    const handleTokenChange = () => {
      const token = getBackendAuthToken();

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      if (!user) {
        void refreshUser();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "rg_backend_token") {
        return;
      }

      handleTokenChange();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !user) {
        void refreshUser();
      }
    };

    window.addEventListener(AUTH_TOKEN_CHANGED_EVENT, handleTokenChange);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleTokenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener(AUTH_TOKEN_CHANGED_EVENT, handleTokenChange);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleTokenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser, refreshUser }}>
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
