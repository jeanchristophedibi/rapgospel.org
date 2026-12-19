import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { SessionUser } from "@/lib/auth-constants";

// Without SESSION_SECRET the key lives only in this process: sessions end on restart, which is safe but annoying.
// It is kept on globalThis because route handlers and pages are separate bundles that each load this file:
// a key per bundle would sign the cookie with one key and check it with another.
const shared = globalThis as { __rgSessionSecret?: string };
const SECRET = process.env.SESSION_SECRET || (shared.__rgSessionSecret ??= randomBytes(32).toString("hex"));

const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("base64url");

export function createSessionToken(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string | undefined): SessionUser | null {
  const [payload, signature] = token?.split(".") ?? [];
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof parsed === "object" && parsed && "id" in parsed ? (parsed as SessionUser) : null;
  } catch {
    return null;
  }
}
