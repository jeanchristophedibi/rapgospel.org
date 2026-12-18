import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAME, readSessionToken, type SessionUser } from "@/lib/auth-constants";

export async function requireSessionUser(): Promise<SessionUser> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const user = readSessionToken(token);

  if (!user) {
    redirect("/users/sign_in");
  }

  return user;
}
