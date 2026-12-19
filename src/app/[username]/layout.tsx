import { notFound } from "next/navigation";
import { fetchApi } from "@/lib/api-base-url";

// Any unknown address would otherwise render an empty profile with a 200: answer 404 when the API knows no such artist.
export default async function ProfileLayout({ children, params }: { children: React.ReactNode; params: Promise<{ username: string }> }) {
  const { username } = await params;
  const response = await fetchApi(`/artists/${encodeURIComponent(username)}`, { headers: { Accept: "application/json" }, next: { revalidate: 300 } }).catch(() => null);
  if (response?.status === 404) notFound();
  return children;
}
