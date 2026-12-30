export type MatchStatus = "open" | "closed" | "live" | "finished";

export type UserRole = "owner" | "admin" | "player";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: UserRole;
};

export type ThirdPick = "1" | "X" | "2";

export type PredictionTicket = {
  id: string;
  userId: string;
  userName: string;
  initials: string;
  scores: Record<string, { home: number; away: number }>;
  thirdMatchId: string;
  thirdPick: ThirdPick;
  joker: string | null;
  submittedAt: string;
};

export type RoundResult = {
  roundNumber: number;
  sevilla: { home: number; away: number } | null;
  betis: { home: number; away: number } | null;
  thirdMatchId: string;
  thirdPick: ThirdPick | null;
  updatedAt: string | null;
};

export type RoundWinner = {
  userId: string;
  name: string;
  initials: string;
  points: number;
  exact: number;
  sign: number;
  third: number;
  isMe?: boolean;
};

export type PorraConfig = {
  feePerRoundCents: number;
  roundsPerPayment: number;
  scoringEnabled: boolean;
  potOffsetCents: number;
};

export type ExtraMatch = {
  id: string;
  competition: string;
  home: Team;
  away: Team;
  kickoffLabel: string;
  stadium: string;
};

export type FixtureTeam = {
  id: number | null;
  name: string;
  shortName: string;
  tla: string;
  crest: string | null;
};

export type Fixture = {
  id: string;
  matchday: number;
  utcDate: string;
  status: string;
  home: FixtureTeam;
  away: FixtureTeam;
  score: {
    home: number | null;
    away: number | null;
  };
  venue: string | null;
  prediction?: {
    home: number;
    away: number;
  };
};

export type FixturesData = {
  source: string;
  competition: {
    code: string;
    name: string;
  };
  season: number;
  activeRound: number;
  updatedAt: string;
  matches: Fixture[];
};

export type Team = {
  name: string;
  short: string;
  badgeLabel: string;
  badgeClass: string;
  crest?: string | null;
};

export type Match = {
  id: string;
  fixtureId: string;
  home: Team;
  away: Team;
  kickoffAt: string;
  kickoffLabel: string;
  stadium: string;
  status: MatchStatus;
  prediction: { home: number; away: number };
};

export type Round = {
  number: number;
  competition: string;
  matches: Match[];
};

export type Standing = {
  position: number;
  userId?: string;
  name: string;
  initials: string;
  points: number;
  exact: number;
  sign: number;
  third?: number;
  movement: number;
  jokerUsed: boolean;
  isMe?: boolean;
};

export type Medal = {
  label: string;
  holder: string;
  icon: string;
  tone: string;
};

export type PaymentStatus = "paid" | "pending" | "waived";

export type PaymentNotice = {
  id: string;
  amountCents: number;
  requestedAt: string;
  message: string;
  active: boolean;
};

export type RoundManualState = "auto" | "open" | "closed";

export type MemberPayment = {
  id: string;
  name: string;
  initials: string;
  status: PaymentStatus;
  amountCents: number;
  concept: string;
  requestedAt?: string;
  paidAt?: string;
  isMe?: boolean;
};

export type LedgerEntry = {
  id: string;
  label: string;
  detail: string;
  date: string;
  amountCents: number;
  direction: "credit" | "debit";
  status: "confirmed" | "pending";
};
