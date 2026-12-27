import type { Metadata } from "next";
import { headers } from "next/headers";
import { AppPage } from "@/components/app/app-page";

export const metadata: Metadata = { title: "L’app", description: "Installe Rap Gospel sur ton téléphone, Android ou iPhone.", alternates: { canonical: "/app" } };

export default async function Page() {
  const agent = (await headers()).get("user-agent") ?? "";
  return <AppPage appleFirst={/iPhone|iPad|iPod/.test(agent)} />;
}
