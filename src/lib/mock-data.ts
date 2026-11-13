import { getActiveRound, getExtraMatches } from "./fixtures";
import type { LedgerEntry, Medal, MemberPayment, Standing } from "./types";

export const currentRound = getActiveRound();
export const extraMatches = getExtraMatches();

export const standings: Standing[] = [
  { position: 1, name: "Marta", initials: "MA", points: 24, exact: 5, sign: 9, movement: 0, jokerUsed: true, isMe: true },
  { position: 2, name: "Juanillo", initials: "JU", points: 22, exact: 4, sign: 10, movement: 1, jokerUsed: false },
  { position: 3, name: "Curro", initials: "CU", points: 20, exact: 4, sign: 8, movement: -1, jokerUsed: true },
  { position: 4, name: "Bea", initials: "BE", points: 18, exact: 3, sign: 9, movement: 2, jokerUsed: false },
  { position: 5, name: "Nano", initials: "NA", points: 16, exact: 3, sign: 7, movement: -1, jokerUsed: true },
  { position: 6, name: "Diego", initials: "DI", points: 14, exact: 2, sign: 8, movement: 0, jokerUsed: false },
  { position: 7, name: "Alba", initials: "AL", points: 12, exact: 2, sign: 6, movement: 1, jokerUsed: false },
  { position: 8, name: "Rafa", initials: "RA", points: 10, exact: 1, sign: 7, movement: -1, jokerUsed: true },
];

export const roundStandings: Standing[] = [
  { position: 1, name: "Bea", initials: "BE", points: 6, exact: 2, sign: 2, movement: 3, jokerUsed: false },
  { position: 2, name: "Marta", initials: "MA", points: 4, exact: 1, sign: 1, movement: 0, jokerUsed: false, isMe: true },
  { position: 3, name: "Diego", initials: "DI", points: 3, exact: 1, sign: 0, movement: 2, jokerUsed: false },
  { position: 4, name: "Juanillo", initials: "JU", points: 3, exact: 0, sign: 3, movement: -2, jokerUsed: false },
  { position: 5, name: "Curro", initials: "CU", points: 1, exact: 0, sign: 1, movement: -1, jokerUsed: false },
  { position: 6, name: "Nano", initials: "NA", points: 1, exact: 0, sign: 1, movement: 0, jokerUsed: false },
  { position: 7, name: "Alba", initials: "AL", points: 0, exact: 0, sign: 0, movement: -1, jokerUsed: false },
  { position: 8, name: "Rafa", initials: "RA", points: 0, exact: 0, sign: 0, movement: -1, jokerUsed: false },
];

export const roundKing = {
  name: "Bea",
  initials: "BE",
  points: 6,
  exact: 2,
  sign: 2,
  label: "Rey de la Jornada 10",
};

export const medals: Medal[] = [
  { label: "Oráculo", holder: "Marta", icon: "auto_awesome", tone: "text-golden-ball" },
  { label: "Racha", holder: "Juanillo", icon: "local_fire_department", tone: "text-sevilla-red" },
  { label: "Francotirador", holder: "Curro", icon: "my_location", tone: "text-primary" },
  { label: "Bola de Oro", holder: "Bea", icon: "stars", tone: "text-golden-ball" },
];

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

export const ledger: LedgerEntry[] = [
  {
    id: "tx-1",
    label: "Cuota temporada 26/27",
    detail: "Marta · Bizum",
    date: "12 oct",
    amountCents: 1000,
    direction: "credit",
    status: "confirmed",
  },
  {
    id: "tx-2",
    label: "Cuota temporada 26/27",
    detail: "Curro · Bizum",
    date: "13 oct",
    amountCents: 1000,
    direction: "credit",
    status: "confirmed",
  },
  {
    id: "tx-3",
    label: "Premio Jornada 9",
    detail: "Bea · transferencia",
    date: "19 oct",
    amountCents: 2000,
    direction: "debit",
    status: "confirmed",
  },
  {
    id: "tx-4",
    label: "Cuota temporada 26/27",
    detail: "Alba · Bizum",
    date: "16 oct",
    amountCents: 1000,
    direction: "credit",
    status: "confirmed",
  },
];

export const pot = {
  totalCents: 14000,
  collectedCents: 11000,
  pendingCents: 3000,
  feeCents: 1000,
  participants: 14,
  paidMembers: 11,
  ownerName: "Organizador",
  ownerPhone: "+34 600 123 456",
  concept: "PORRA-ARGOS-MARTA",
  prizeSplit: "60% / 30% / 10%",
};

export const currentUser = {
  name: "Marta",
  initials: "MA",
  role: "player" as const,
  pool: "Porra Argos",
  season: "26/27",
};
