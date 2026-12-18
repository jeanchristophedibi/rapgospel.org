"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { getBackendAuthToken, handleUnauthenticated } from "@/lib/auth-token";
import type { SessionUser } from "@/lib/auth-constants";
import { listenerFetch } from "@/lib/api-base-url";

type InAppNotification = {
  id: string;
  internal_id: number;
  type: string;
  title: string;
  message: string | null;
  level: string;
  action_url: string | null;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string | null;
};

type NotificationsContextValue = {
  notifications: InAppNotification[];
  unreadCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/$/, "") ?? "";
}

export function InAppNotificationProvider({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const roleRefreshInFlight = useRef(false);

  const syncRoleSession = async () => {
    if (roleRefreshInFlight.current) {
      return;
    }

    roleRefreshInFlight.current = true;

    try {
      const response = await fetch("/api/auth/refresh-session", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as { user?: SessionUser | null };
      if (payload.user) {
        setUser(payload.user);
        router.refresh();
      }
    } finally {
      roleRefreshInFlight.current = false;
    }
  };

  const refresh = async () => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!user || !token || !apiBaseUrl) {
      setNotifications([]);
      setUnreadCount(0);
      setIsLoading(false);
      return;
    }

    try {
      const response = await listenerFetch(`${apiBaseUrl}/me/notifications?limit=8`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        await handleUnauthenticated();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const payload = (await response.json()) as {
        data?: InAppNotification[];
        meta?: { unread_count?: number };
      };

      const nextNotifications = Array.isArray(payload.data) ? payload.data : [];
      setNotifications(nextNotifications);
      setUnreadCount(typeof payload.meta?.unread_count === "number" ? payload.meta.unread_count : 0);

      const roleChange = nextNotifications.find((notification) => {
        const nextRole = typeof notification.data?.role === "string" ? notification.data.role : null;
        const refreshSession = notification.data?.refresh_session === true;
        return notification.type === "role_changed" && refreshSession && nextRole && nextRole !== user.role;
      });

      if (roleChange) {
        await syncRoleSession();
      }
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: number) => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!user || !token || !apiBaseUrl) {
      return;
    }

    setNotifications((current) => current.map((notification) => (
      notification.internal_id === notificationId
        ? { ...notification, read_at: notification.read_at ?? new Date().toISOString() }
        : notification
    )));
    setUnreadCount((current) => Math.max(0, current - 1));

    await listenerFetch(`${apiBaseUrl}/me/notifications/${notificationId}/read`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => undefined);
  };

  const markAllAsRead = async () => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!user || !token || !apiBaseUrl) {
      return;
    }

    setNotifications((current) => current.map((notification) => ({
      ...notification,
      read_at: notification.read_at ?? new Date().toISOString(),
    })));
    setUnreadCount(0);

    await listenerFetch(`${apiBaseUrl}/me/notifications/read-all`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => undefined);
  };

  useEffect(() => {
    void refresh();
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const interval = window.setInterval(() => {
      void refresh();
    }, 45000);

    const handleFocus = () => {
      void refresh();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user?.id, user?.role]);

  return (
    <NotificationsContext.Provider value={{ notifications, unreadCount, isLoading, refresh, markAsRead, markAllAsRead }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useInAppNotifications() {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error("useInAppNotifications must be used within InAppNotificationProvider");
  }

  return context;
}
