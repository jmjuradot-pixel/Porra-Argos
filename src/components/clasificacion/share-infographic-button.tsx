"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { getActiveRoundNumber } from "@/lib/fixtures";
import { renderStandingsInfographic } from "@/lib/infographic";
import type { Standing } from "@/lib/types";

export function ShareInfographicButton({
  potCents,
  standings,
}: {
  potCents: number;
  standings: Standing[];
}) {
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleShare = async () => {
    if (busy) {
      return;
    }

    setBusy(true);
    try {
      const blob = await renderStandingsInfographic({
        standings,
        potCents,
        activeRound: getActiveRoundNumber(),
      });
      const file = new File([blob], `porra-argos-jornada-${getActiveRoundNumber()}.png`, {
        type: "image/png",
      });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: "Porra Argos · Clasificación" });
        showToast("Infografía compartida");
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = file.name;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("Infografía descargada");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      showToast("No se pudo generar la infografía");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-primary transition-colors hover:border-primary/50 disabled:opacity-60"
        disabled={busy || standings.length === 0}
        onClick={handleShare}
        type="button"
      >
        <Icon className="text-[16px] text-primary" name={busy ? "progress_activity" : "share"} />
        {busy ? "Generando…" : "Compartir"}
      </button>
      <Toast message={toast} />
    </>
  );
}
