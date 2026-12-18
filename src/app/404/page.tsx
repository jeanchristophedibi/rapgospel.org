import { StatusPage } from "@/components/system/status-page";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      description="The page you are looking for does not exist, has moved, or was never published in this frontend yet."
      primaryLabel="Back home"
      secondaryLabel="Search the platform"
    />
  );
}