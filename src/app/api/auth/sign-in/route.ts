import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME, createSessionToken, normalizeSessionUser, type SessionUser } from "@/lib/auth-constants";
import { fetchApi, getApiBaseUrl } from "@/lib/api-base-url";

const API_BASE_URL = getApiBaseUrl();

type SignInResponse = {
  token: string;
  user: {
    id: number | string;
    email: string;
    role: SessionUser["role"];
    name: string;
    username?: string;
    address?: string;
    country?: string;
    city?: string;
    can_manage_artist_panel?: boolean;
    artist_profile?: SessionUser["artist_profile"];
  };
};

function isSignInResponse(value: unknown): value is SignInResponse {
  return typeof value === "object"
    && value !== null
    && "user" in value
    && typeof value.user === "object"
    && value.user !== null;
}

export async function POST(request: Request) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";

  try {
    const upstreamResponse = await fetchApi("/auth/sign-in", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const upstreamBody = await upstreamResponse.json().catch(() => null);

    if (!upstreamResponse.ok) {
      const errorMessage = typeof upstreamBody === "object" && upstreamBody !== null && "errors" in upstreamBody
        ? Object.values((upstreamBody as { errors?: Record<string, string[]> }).errors ?? {}).flat()[0]
        : "Invalid email or password.";

      return NextResponse.json({ error: errorMessage }, { status: upstreamResponse.status || 401 });
    }

    if (!isSignInResponse(upstreamBody)) {
      return NextResponse.json({ error: "Invalid sign-in response." }, { status: 502 });
    }

    const user = normalizeSessionUser(upstreamBody.user);

    const response = NextResponse.json({ user, token: upstreamBody.token });
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: createSessionToken(user),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set({
      name: BACKEND_AUTH_COOKIE_NAME,
      value: upstreamBody.token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { error: `Unable to reach API endpoint: ${message}`, upstream: `${API_BASE_URL}/auth/sign-in` },
      { status: 502 },
    );
  }
}
