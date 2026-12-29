import { formatSeasonLabel } from "@/lib/fixtures";
import { RemindersPanel } from "@/components/reminders-panel";
import { BoteSummary } from "./bote-summary";
import { LedgerList } from "./ledger-list";
import { PaymentCard } from "./payment-card";
import { PaymentDetails } from "./payment-details";
import { PrizeSplit } from "./prize-split";

export function MiBoteView() {
  return (
    <>
      <div className="mb-4">
        <h2 className="font-headline-md text-headline-md text-text-primary">Mi Bote</h2>
        <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
          Todo lo que entra, sale y te toca
        </p>
      </div>

      <BoteSummary />

      <div className="mt-4">
        <PaymentCard />
      </div>

      <div className="mt-6">
        <PaymentDetails />
      </div>

      <div className="mt-6">
        <PrizeSplit />
      </div>

      <div className="mt-6">
        <LedgerList />
      </div>

      <div className="mt-6">
        <RemindersPanel />
      </div>

      <p className="mt-4 text-center font-body-sm text-[10px] text-text-tertiary">
        Datos sincronizados en tiempo real · Temporada {formatSeasonLabel()}
      </p>
    </>
  );
}
