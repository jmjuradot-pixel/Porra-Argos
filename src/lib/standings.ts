import { getActiveRoundNumber } from "./fixtures";
import { getTicketsForRound } from "./shared-predictions";
import { pickRoundWinner, rankTickets, type TicketScore } from "./scoring";
import type { ResultsMap } from "./results";
import type { Medal, PredictionTicket, RoundResult, RoundWinner, Standing } from "./types";

export type RoundData = {
  round: number;
  tickets: PredictionTicket[];
  result: RoundResult;
  scores: TicketScore[];
  winner: TicketScore | null;
};

type Totals = {
  userId: string;
  name: string;
  initials: string;
  points: number;
  exact: number;
  sign: number;
  third: number;
  jokerUsed: boolean;
  jokerPoints: number;
};

function isComplete(result: RoundResult) {
  return Boolean(result.sevilla && result.betis && result.thirdPick);
}

export function collectRounds(results: ResultsMap): RoundData[] {
  return Object.values(results)
    .filter(isComplete)
    .map((result) => {
      const tickets = getTicketsForRound(result.roundNumber);
      const scores = rankTickets(tickets, result);

      return {
        round: result.roundNumber,
        tickets,
        result,
        scores,
        winner: pickRoundWinner(scores),
      };
    })
    .sort((left, right) => left.round - right.round);
}

function accumulate(rounds: RoundData[]) {
  const totals = new Map<string, Totals>();

  for (const round of rounds) {
    for (const score of round.scores) {
      const current = totals.get(score.ticket.userId) ?? {
        userId: score.ticket.userId,
        name: score.ticket.userName,
        initials: score.ticket.initials,
        points: 0,
        exact: 0,
        sign: 0,
        third: 0,
        jokerUsed: false,
        jokerPoints: 0,
      };

      current.points += score.points;
      current.exact += score.exact;
      current.sign += score.sign;
      current.third += score.thirdPoints;
      current.jokerPoints += score.jokerPoints;
      current.jokerUsed = current.jokerUsed || Boolean(score.ticket.joker);
      totals.set(score.ticket.userId, current);
    }
  }

  return totals;
}

function compareTotals(left: Totals, right: Totals) {
  if (right.points !== left.points) {
    return right.points - left.points;
  }

  if (right.exact !== left.exact) {
    return right.exact - left.exact;
  }

  if (right.sign !== left.sign) {
    return right.sign - left.sign;
  }

  return right.third - left.third;
}

export function buildRoundStandings(round: RoundData | null, sessionId?: string): Standing[] {
  if (!round) {
    return [];
  }

  return round.scores.map((score, index) => ({
    position: index + 1,
    userId: score.ticket.userId,
    name: score.ticket.userName,
    initials: score.ticket.initials,
    points: score.points,
    exact: score.exact,
    sign: score.sign,
    third: score.thirdPoints,
    movement: 0,
    jokerUsed: Boolean(score.ticket.joker),
    isMe: score.ticket.userId === sessionId,
  }));
}

export function buildGeneralStandings(rounds: RoundData[], sessionId?: string): Standing[] {
  const current = accumulate(rounds);
  const previous = accumulate(rounds.slice(0, -1));
  const ordered = [...current.values()].sort(compareTotals);
  const previousOrder = [...previous.values()].sort(compareTotals).map((entry) => entry.userId);

  return ordered.map((entry, index) => {
    const previousIndex = previousOrder.indexOf(entry.userId);

    return {
      position: index + 1,
      userId: entry.userId,
      name: entry.name,
      initials: entry.initials,
      points: entry.points,
      exact: entry.exact,
      sign: entry.sign,
      third: entry.third,
      movement: previousIndex === -1 ? 0 : previousIndex - index,
      jokerUsed: entry.jokerUsed,
      isMe: entry.userId === sessionId,
    };
  });
}

export function toRoundWinner(round: RoundData | null, sessionId?: string): RoundWinner | null {
  if (!round?.winner) {
    return null;
  }

  const { ticket, points, exact, sign, thirdPoints } = round.winner;

  return {
    userId: ticket.userId,
    name: ticket.userName,
    initials: ticket.initials,
    points,
    exact,
    sign,
    third: thirdPoints,
    isMe: ticket.userId === sessionId,
  };
}

function bestBy(
  entries: Totals[],
  metric: (entry: Totals) => number,
  fallback: (entry: Totals) => number
) {
  return entries.reduce<Totals | null>((best, entry) => {
    if (!best) {
      return entry;
    }

    if (metric(entry) > metric(best)) {
      return entry;
    }

    if (metric(entry) === metric(best) && fallback(entry) > fallback(best)) {
      return entry;
    }

    return best;
  }, null);
}

export function buildMedals(rounds: RoundData[]): Medal[] {
  const entries = [...accumulate(rounds).values()];

  if (!entries.length) {
    return [];
  }

  const oracle = bestBy(entries, (entry) => entry.exact, (entry) => entry.points);
  const streak = bestBy(entries, (entry) => entry.sign, (entry) => entry.points);
  const joker = bestBy(entries, (entry) => entry.jokerPoints, (entry) => entry.points);

  let sniper: { name: string; exact: number } | null = null;

  for (const round of rounds) {
    for (const score of round.scores) {
      if (!sniper || score.exact > sniper.exact) {
        sniper = { name: score.ticket.userName, exact: score.exact };
      }
    }
  }

  return [
    {
      label: "Oráculo",
      holder: oracle && oracle.exact > 0 ? oracle.name : "—",
      icon: "auto_awesome",
      tone: "text-golden-ball",
    },
    {
      label: "Racha",
      holder: streak && streak.sign > 0 ? streak.name : "—",
      icon: "local_fire_department",
      tone: "text-sevilla-red",
    },
    {
      label: "Francotirador",
      holder: sniper && sniper.exact > 0 ? sniper.name : "—",
      icon: "my_location",
      tone: "text-primary",
    },
    {
      label: "Bola de Oro",
      holder: joker && joker.jokerPoints > 0 ? joker.name : "—",
      icon: "stars",
      tone: "text-golden-ball",
    },
  ];
}

export function currentRoundData(rounds: RoundData[]): RoundData | null {
  const activeRound = getActiveRoundNumber();
  return rounds.find((round) => round.round === activeRound) ?? null;
}
