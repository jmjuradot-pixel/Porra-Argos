import { getActiveRoundNumber } from "./fixtures";
import type { RoundData } from "./standings";
import type { LedgerEntry, MemberPayment } from "./types";

export type PayoutRecord = {
  round: number;
  winnerName: string;
  prizeCents: number;
  updatedAt: string | null;
};

export type PotState = {
  participants: number;
  paidMembers: number;
  pendingMembers: number;
  feePerRoundCents: number;
  blockCents: number;
  roundContributionCents: number;
  carryOverCents: number;
  potOffsetCents: number;
  prizeCents: number;
  collectedCents: number;
  pendingCents: number;
  totalCents: number;
  activeRound: number;
  activeRoundDecided: boolean;
  lastWinnerName: string | null;
  payouts: PayoutRecord[];
};

function formatShortDate(value: string | null) {
  if (!value) {
    return "—";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short" })
    .format(parsed)
    .replace(/\./g, "");
}

export function computePot({
  roster,
  rounds,
  feePerRoundCents,
  blockCents,
  potOffsetCents = 0,
  scoringEnabled = true,
}: {
  roster: MemberPayment[];
  rounds: RoundData[];
  feePerRoundCents: number;
  blockCents: number;
  potOffsetCents?: number;
  scoringEnabled?: boolean;
}): PotState {
  const participants = roster.length;
  const paid = roster.filter((member) => member.status === "paid");
  const collectedCents = paid.reduce((sum, member) => sum + member.amountCents, 0);
  const totalCents = roster.reduce((sum, member) => sum + member.amountCents, 0);
  const activeRound = getActiveRoundNumber();
  const roundContributionCents = participants * feePerRoundCents;

  let carryOverCents = Math.max(0, potOffsetCents);
  let lastWinnerName: string | null = null;
  const payouts: PayoutRecord[] = [];

  for (const round of rounds) {
    carryOverCents += roundContributionCents;

    if (scoringEnabled && round.winner) {
      payouts.push({
        round: round.round,
        winnerName: round.winner.ticket.userName,
        prizeCents: carryOverCents,
        updatedAt: round.result.updatedAt,
      });
      carryOverCents = 0;
      lastWinnerName = round.winner.ticket.userName;
    }
  }

  const activeRoundDecided = rounds.some((round) => round.round === activeRound);
  const prizeCents = activeRoundDecided ? carryOverCents : carryOverCents + roundContributionCents;

  return {
    participants,
    paidMembers: paid.length,
    pendingMembers: participants - paid.length,
    feePerRoundCents,
    blockCents,
    roundContributionCents,
    carryOverCents,
    potOffsetCents,
    prizeCents,
    collectedCents,
    pendingCents: totalCents - collectedCents,
    totalCents,
    activeRound,
    activeRoundDecided,
    lastWinnerName,
    payouts,
  };
}

export function buildLedger({
  roster,
  pot,
}: {
  roster: MemberPayment[];
  pot: PotState;
}): LedgerEntry[] {
  const credits: LedgerEntry[] = roster
    .filter((member) => member.status === "paid")
    .map((member) => ({
      id: `credit-${member.id}`,
      label: `Cuota ${pot.blockCents / 100}€ (${pot.feePerRoundCents / 100}€ × jornada)`,
      detail: `${member.name} · Bizum`,
      date: member.paidAt ?? "—",
      amountCents: member.amountCents,
      direction: "credit" as const,
      status: "confirmed" as const,
    }));

  const debits: LedgerEntry[] = pot.payouts.map((payout) => ({
    id: `prize-${payout.round}`,
    label: `Premio Jornada ${payout.round}`,
    detail: `${payout.winnerName} · boleto perfecto`,
    date: formatShortDate(payout.updatedAt),
    amountCents: payout.prizeCents,
    direction: "debit" as const,
    status: "confirmed" as const,
  }));

  return [...credits, ...debits];
}
