import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/request-guard";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME, normalizeSessionUser } from "@/lib/auth-constants";
import { createSessionToken } from "@/lib/session";
import { fetchApi, getApiBaseUrl } from "@/lib/api-base-url";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return NextResponse.json({ error: "API not configured" }, { status: 500 });
  }

  const cookieStore = await cookies();
  const backendToken = cookieStore.get(BACKEND_AUTH_COOKIE_NAME)?.value;

  if (!backendToken) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const response = await fetchApi("/me", {
      headers: { Authorization: `Bearer ${backendToken}` },
    });

    if (!response.ok) {
      return NextResponse.json({ user: null }, { status: response.status });
    }

    const data = (await response.json()) as {
      user?: {
        id: string | number;
        email: string;
        name: string;
        role: string;
        username?: string | null;
        address?: string | null;
        country?: string | null;
        city?: string | null;
        can_manage_artist_panel?: boolean | null;
        artist_profile?: {
          status?: string;
          is_artist?: boolean;
          is_beatmaker?: boolean;
          is_event_organizer?: boolean;
          manages_panel?: boolean;
        } | null;
      };
    };
    const raw = data.user ?? null;
    const user = raw ? normalizeSessionUser(raw) : null;
    const nextResponse = NextResponse.json({ user });

    if (user) {
      nextResponse.cookies.set({
        name: AUTH_COOKIE_NAME,
        value: createSessionToken(user),
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return nextResponse;
  } catch {
    return NextResponse.json({ error: "Failed to refresh session" }, { status: 500 });
  }
}
