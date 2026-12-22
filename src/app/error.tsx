"use client";

import { useEffect } from "react";
import { ConstructionPage } from "@/components/system/construction-page";
import { StatusPage } from "@/components/system/status-page";
import { isDebugModeEnabled } from "@/lib/debug-mode";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const debugMode = isDebugModeEnabled();

  useEffect(() => {
    console.error(error);
  }, [error]);

  if (!debugMode) {
    return (
      <ConstructionPage
        secondaryLabel="Réessayer"
        onSecondaryClick={() => {
          reset();
          window.location.reload();
        }}
      />
    );
  }

  return (
    <StatusPage
      code="500"
      title={debugMode ? "Something broke" : "Page under maintenance"}
      description={debugMode
        ? (error.message || "An unexpected application error occurred while rendering this page. You can retry or continue browsing from another section.")
        : "This page is currently under maintenance or construction."}
      primaryLabel="Back home"
      secondaryLabel="Try again"
      onSecondaryClick={reset}
    />
  );
}
