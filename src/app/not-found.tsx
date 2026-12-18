import { StatusPage } from "@/components/system/status-page";

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      description="The page you requested could not be found. Check the URL or continue browsing from the main sections."
      primaryLabel="Back home"
      secondaryLabel="Search the platform"
    />
  );
}
