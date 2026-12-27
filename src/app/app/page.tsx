import type { Metadata } from "next";
import { headers } from "next/headers";
import { AppPage } from "@/components/app/app-page";

export const metadata: Metadata = {
  title: { absolute: "L’app Rap Gospel" },
  description: "Installe l’app Rap Gospel sur ton téléphone, Android ou iPhone, et écoute tes rappeurs gospel partout.",
  alternates: { canonical: "/app" },
};

export default async function Page() {
  const agent = (await headers()).get("user-agent") ?? "";
  return <AppPage appleFirst={/iPhone|iPad|iPod/.test(agent)} />;
}
