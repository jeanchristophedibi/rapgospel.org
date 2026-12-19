import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { readSessionToken } from "@/lib/session";

export async function GET() {
  const cookieStore = await cookies();
  const user = readSessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);

  if (!user) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  const token = cookieStore.get(BACKEND_AUTH_COOKIE_NAME)?.value ?? null;
  return NextResponse.json({ token });
}
