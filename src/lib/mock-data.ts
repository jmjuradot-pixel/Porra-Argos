import { FIXTURES_EVENT, getActiveRound, getExtraMatches } from "./fixtures";
import { getSelectedSecondMatchId, SECOND_MATCH_EVENT } from "./shared-predictions";
import type { MemberPayment } from "./types";

// Enlaces vivos: cuando /api/fixtures actualiza la jornada o cambia el 2º partido
// en jornada de Derbi, estas constantes se recalculan al instante.
export let currentRound = getActiveRound(getSelectedSecondMatchId());
export let extraMatches = getExtraMatches();

if (typeof window !== "undefined") {
  const refresh = () => {
    currentRound = getActiveRound(getSelectedSecondMatchId());
    extraMatches = getExtraMatches();
  };
  window.addEventListener(FIXTURES_EVENT, refresh);
  window.addEventListener(SECOND_MATCH_EVENT, refresh);
}

export const members: MemberPayment[] = [
  {
    id: "demo-marta",
    name: "Marta",
    initials: "MA",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-MARTA",
    paidAt: "12 oct",
    isMe: true,
  },
  {
    id: "juan",
    name: "Juanillo",
    initials: "JU",
    status: "pending",
    amountCents: 1000,
    concept: "PORRA-ARGOS-JUANILLO",
    requestedAt: "14 oct",
  },
  {
    id: "curro",
    name: "Curro",
    initials: "CU",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-CURRO",
    paidAt: "13 oct",
  },
  {
    id: "bea",
    name: "Bea",
    initials: "BE",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-BEA",
    paidAt: "14 oct",
  },
  {
    id: "nano",
    name: "Nano",
    initials: "NA",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-NANO",
    paidAt: "15 oct",
  },
  {
    id: "diego",
    name: "Diego",
    initials: "DI",
    status: "pending",
    amountCents: 1000,
    concept: "PORRA-ARGOS-DIEGO",
    requestedAt: "14 oct",
  },
  {
    id: "alba",
    name: "Alba",
    initials: "AL",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-ALBA",
    paidAt: "16 oct",
  },
  {
    id: "rafa",
    name: "Rafa",
    initials: "RA",
    status: "pending",
    amountCents: 1000,
    concept: "PORRA-ARGOS-RAFA",
    requestedAt: "14 oct",
  },
  {
    id: "paco",
    name: "Paco",
    initials: "PA",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-PACO",
    paidAt: "15 oct",
  },
  {
    id: "lucia",
    name: "Lucía",
    initials: "LU",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-LUCIA",
    paidAt: "15 oct",
  },
  {
    id: "manu",
    name: "Manu",
    initials: "MN",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-MANU",
    paidAt: "16 oct",
  },
  {
    id: "sofi",
    name: "Sofi",
    initials: "SO",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-SOFI",
    paidAt: "17 oct",
  },
  {
    id: "guille",
    name: "Guille",
    initials: "GU",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-GUILLE",
    paidAt: "18 oct",
  },
  {
    id: "tere",
    name: "Tere",
    initials: "TE",
    status: "paid",
    amountCents: 1000,
    concept: "PORRA-ARGOS-TERE",
    paidAt: "18 oct",
  },
];
