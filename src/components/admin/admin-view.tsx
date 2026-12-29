"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { usePayments } from "@/hooks/use-payments";
import { useSession } from "@/hooks/use-session";
import { currentRound } from "@/lib/mock-data";
import { updateMemberPayment } from "@/lib/payments";
import { isOwner, ROLE_LABELS } from "@/lib/roles";
import type { MemberPayment } from "@/lib/types";
import { AdminSummary } from "./admin-summary";
import { DiagnosticsPanel } from "./diagnostics-panel";
import { GameSettingsPanel } from "./game-settings-panel";
import { PaymentNoticePanel } from "./payment-notice-panel";
import { PaymentRoster } from "./payment-roster";
import { ResetPorraPanel } from "./reset-porra-panel";
import { ResultsPanel } from "./results-panel";
import { RolesPanel } from "./roles-panel";
import { RoundControlPanel } from "./round-control-panel";
import { ThirdMatchPicker } from "./third-match-picker";

export function AdminView() {
  useFixturesVersion();
  const { roster, notice } = usePayments();
  const { session } = useSession();
  const [toast, setToast] = useState<string | null>(null);

  const totals = useMemo(() => {
    const paid = roster.filter((member) => member.status === "paid");
    const pending = roster.filter((member) => member.status === "pending");
    const collectedCents = paid.reduce((sum, member) => sum + member.amountCents, 0);

    return {
      paidCount: paid.length,
      pendingCount: pending.length,
      collectedCents,
      totalCents: roster.reduce((sum, member) => sum + member.amountCents, 0),
    };
  }, [roster]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const handleConfirm = async (member: MemberPayment) => {
    try {
      await updateMemberPayment(member.id, "paid");
      showToast(`Pago de ${member.name} confirmado`);
    } catch {
      showToast("No se pudo confirmar el pago. Inténtalo de nuevo.");
    }
  };

  const handleRevert = async (member: MemberPayment) => {
    try {
      await updateMemberPayment(member.id, "pending");
      showToast(`Pago de ${member.name} revertido`);
    } catch {
      showToast("No se pudo revertir el pago. Inténtalo de nuevo.");
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-md text-headline-md text-text-primary">Panel del organizador</h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Jornada {currentRound.number} · cuotas no anuales
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1">
          <Icon className="text-[14px] text-primary" filled name="verified_user" />
          <span className="font-label-badge text-[9px] uppercase tracking-[0.08em] text-primary">
            {session ? ROLE_LABELS[session.role] : "Admin"}
          </span>
        </div>
      </div>

      <AdminSummary
        roundNumber={currentRound.number}
        collectedCents={totals.collectedCents}
        paidCount={totals.paidCount}
        participants={roster.length}
        pendingCount={totals.pendingCount}
        totalCents={totals.totalCents}
      />

      <div className="mt-6">
        <ResultsPanel />
      </div>

      <div className="mt-6">
        <PaymentNoticePanel notice={notice} onToast={showToast} />
      </div>

      <div className="mt-6">
        <RoundControlPanel />
      </div>

      <div className="mt-6">
        <GameSettingsPanel />
      </div>

      <div className="mt-6">
        <ThirdMatchPicker />
      </div>

      <div className="mt-6">
        <PaymentRoster members={roster} onConfirm={handleConfirm} onRevert={handleRevert} />
      </div>

      {isOwner(session) ? (
        <>
          <div className="mt-6">
            <ResetPorraPanel onToast={showToast} />
          </div>
          <div className="mt-6">
            <RolesPanel />
          </div>
        </>
      ) : null}

      <div className="mt-6">
        <DiagnosticsPanel />
      </div>

      <Toast message={toast} />
    </>
  );
}
