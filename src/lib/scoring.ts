import type { PredictionTicket, RoundResult, ThirdPick } from "./types";

export const SCORING = {
  exact: 3,
  sign: 1,
  third: 1,
} as const;

export type ScoreValue = { home: number; away: number };

export type MatchOutcome = "exact" | "sign" | "miss" | "pending";

export type MatchScore = {
  key: string;
  prediction: ScoreValue | null;
  result: ScoreValue | null;
  outcome: MatchOutcome;
  points: number;
  joker: boolean;
};

export type TicketScore = {
  ticket: PredictionTicket;
  matches: MatchScore[];
  exact: number;
  sign: number;
  third: "hit" | "miss" | "pending";
  thirdPoints: number;
  jokerPoints: number;
  points: number;
  perfect: boolean;
};

export function outcomeOf(value: ScoreValue): ThirdPick {
  if (value.home > value.away) {
    return "1";
  }

  if (value.home < value.away) {
    return "2";
  }

  return "X";
}

function scoreMatch(
  prediction: ScoreValue | null,
  result: ScoreValue | null,
  joker: boolean
): { outcome: MatchOutcome; points: number } {
  if (!prediction || !result) {
    return { outcome: "pending", points: 0 };
  }

  const multiplier = joker ? 2 : 1;

  if (prediction.home === result.home && prediction.away === result.away) {
    return { outcome: "exact", points: SCORING.exact * multiplier };
  }

  if (outcomeOf(prediction) === outcomeOf(result)) {
    return { outcome: "sign", points: SCORING.sign * multiplier };
  }

  return { outcome: "miss", points: 0 };
}

export function scoreTicket(ticket: PredictionTicket, result: RoundResult): TicketScore {
  const entries: Array<{ key: string; result: ScoreValue | null }> = [
    { key: "sevilla", result: result.sevilla },
    { key: "betis", result: result.betis },
  ];

  const matches: MatchScore[] = entries.map(({ key, result: value }) => {
    const prediction = ticket.scores[key] ?? null;
    const joker = ticket.joker === key;
    const scored = scoreMatch(prediction, value, joker);

    return {
      key,
      prediction,
      result: value,
      outcome: scored.outcome,
      points: scored.points,
      joker,
    };
  });

  const thirdHit = Boolean(
    result.thirdPick &&
      ticket.thirdMatchId === result.thirdMatchId &&
      ticket.thirdPick === result.thirdPick
  );
  const third: TicketScore["third"] = !result.thirdPick ? "pending" : thirdHit ? "hit" : "miss";
  const thirdPoints = thirdHit ? SCORING.third : 0;
  const exact = matches.filter((match) => match.outcome === "exact").length;
  const sign = matches.filter((match) => match.outcome === "sign").length;
  const jokerPoints = matches
    .filter((match) => match.joker)
    .reduce((sum, match) => sum + match.points, 0);
  const points = matches.reduce((sum, match) => sum + match.points, 0) + thirdPoints;
  const perfect =
    matches.length > 0 && matches.every((match) => match.outcome === "exact") && thirdHit;

  return { ticket, matches, exact, sign, third, thirdPoints, jokerPoints, points, perfect };
}

export function rankTickets(tickets: PredictionTicket[], result: RoundResult): TicketScore[] {
  return tickets
    .map((ticket) => scoreTicket(ticket, result))
    .sort((left, right) => {
      if (right.points !== left.points) {
        return right.points - left.points;
      }

      if (right.exact !== left.exact) {
        return right.exact - left.exact;
      }

      if (right.sign !== left.sign) {
        return right.sign - left.sign;
      }

      if (right.thirdPoints !== left.thirdPoints) {
        return right.thirdPoints - left.thirdPoints;
      }

      return new Date(left.ticket.submittedAt).getTime() - new Date(right.ticket.submittedAt).getTime();
    });
}

export function pickRoundWinner(scores: TicketScore[]): TicketScore | null {
  return scores.find((score) => score.perfect) ?? null;
}
