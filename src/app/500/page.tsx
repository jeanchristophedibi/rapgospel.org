import { ConstructionPage } from "@/components/system/construction-page";
import { StatusPage } from "@/components/system/status-page";
import { isDebugModeEnabled } from "@/lib/debug-mode";

export const dynamic = "force-dynamic";

export default function Page() {
  const debugMode = isDebugModeEnabled();

  if (!debugMode) {
    return (
      <ConstructionPage
        secondaryHref="/tracks"
      />
    );
  }

  return (
    <StatusPage
      code="500"
      title={debugMode ? "Something broke" : "Page under maintenance"}
      description={debugMode
        ? "An unexpected application error occurred. You can go back to the homepage or try another route while the issue is being fixed."
        : "This page is currently under maintenance or construction."}
      primaryLabel="Back home"
      secondaryHref="/dashboard"
      secondaryLabel="Open dashboard"
    />
  );
}
