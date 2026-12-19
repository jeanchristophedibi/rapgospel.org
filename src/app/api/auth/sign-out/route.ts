import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { fetchApi } from "@/lib/api-base-url";
import { isSameOrigin } from "@/lib/request-guard";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Revoke the API token too, so a copied cookie stops working once the person signs out.
  const token = (await cookies()).get(BACKEND_AUTH_COOKIE_NAME)?.value;
  if (token) {
    await fetchApi("/auth/sign-out", { method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }).catch(() => undefined);
  }

  const response = NextResponse.json({ ok: true });
  const expired = { value: "", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 } as const;
  response.cookies.set({ name: AUTH_COOKIE_NAME, ...expired });
  response.cookies.set({ name: BACKEND_AUTH_COOKIE_NAME, ...expired });
  return response;
}
