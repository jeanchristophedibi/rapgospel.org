import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME, createSessionToken, normalizeSessionUser, type SessionUser } from "@/lib/auth-constants";
import { fetchApi, getApiBaseUrl } from "@/lib/api-base-url";

const API_BASE_URL = getApiBaseUrl();

type SignUpResponse = {
  token: string;
  user: {
    id: number | string;
    name: string;
    email: string;
    role: SessionUser["role"];
    username?: string;
    address?: string;
    country?: string;
    city?: string;
    can_manage_artist_panel?: boolean;
    artist_profile?: SessionUser["artist_profile"];
  };
};

function isSignUpResponse(value: unknown): value is SignUpResponse {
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

  const payload = {
    first_name: typeof body?.first_name === "string" ? body.first_name.trim() : "",
    last_name: typeof body?.last_name === "string" ? body.last_name.trim() : "",
    email: typeof body?.email === "string" ? body.email.trim().toLowerCase() : "",
    password: typeof body?.password === "string" ? body.password : "",
    password_confirmation: typeof body?.password_confirmation === "string" ? body.password_confirmation : "",
  };

  try {
    const upstreamResponse = await fetchApi("/auth/sign-up", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const upstreamBody = (await upstreamResponse.json().catch(() => null)) as
      | SignUpResponse
      | { message?: string; errors?: Record<string, string[]> }
      | null;

    if (!upstreamResponse.ok) {
      const errorMessage = upstreamBody && "errors" in upstreamBody
        ? Object.values(upstreamBody.errors ?? {}).flat()[0]
        : upstreamBody && "message" in upstreamBody
          ? upstreamBody.message
          : "Unable to create account.";

      return NextResponse.json({ error: errorMessage }, { status: upstreamResponse.status || 422 });
    }

    if (!isSignUpResponse(upstreamBody)) {
      return NextResponse.json({ error: "Invalid registration response." }, { status: 502 });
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
      { error: `Unable to reach API endpoint: ${message}`, upstream: `${API_BASE_URL}/auth/sign-up` },
      { status: 502 },
    );
  }
}
