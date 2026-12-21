import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_AUTH_COOKIE_NAME, normalizeSessionUser } from "@/lib/auth-constants";
import { fetchApi, getApiBaseUrl } from "@/lib/api-base-url";

export async function GET() {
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
      cache: "no-store",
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
      } | null;
    };

    return NextResponse.json({
      ...data,
      user: data.user ? normalizeSessionUser(data.user) : null,
      hasBackendToken: true,
    });
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
