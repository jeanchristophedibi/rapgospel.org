import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME, createSessionToken, normalizeSessionUser, type SessionUser } from "@/lib/auth-constants";

function isSessionUserPayload(value: unknown): value is SessionUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasOptionalString = (field: string) => !(field in candidate) || typeof candidate[field] === "string";

  return "id" in candidate
    && "email" in candidate
    && "name" in candidate
    && "role" in candidate
    && typeof candidate.id === "string"
    && typeof candidate.email === "string"
    && typeof candidate.name === "string"
    && typeof candidate.role === "string"
    && hasOptionalString("username")
    && hasOptionalString("address")
    && hasOptionalString("country")
    && hasOptionalString("city")
    && (!("can_manage_artist_panel" in candidate) || typeof candidate.can_manage_artist_panel === "boolean")
    && (!("artist_profile" in candidate) || candidate.artist_profile === null || typeof candidate.artist_profile === "object");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const candidate = body && typeof body === "object" && "user" in body ? body.user : null;
  const backendToken = body && typeof body === "object" && "token" in body && typeof body.token === "string" ? body.token : null;

  if (!isSessionUserPayload(candidate)) {
    return NextResponse.json({ error: "Invalid session payload." }, { status: 422 });
  }

  const user = normalizeSessionUser(candidate);

  const response = NextResponse.json({ user });
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: createSessionToken(user),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  if (backendToken) {
    response.cookies.set({
      name: BACKEND_AUTH_COOKIE_NAME,
      value: backendToken,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return response;
}
