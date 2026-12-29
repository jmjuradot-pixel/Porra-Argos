"use client";

import { useEffect, useMemo, useState } from "react";
import { useConfig } from "./use-config";
import { usePayments } from "./use-payments";
import { useSession } from "./use-session";
import { FIXTURES_EVENT, getActiveRoundNumber } from "@/lib/fixtures";
import { buildLedger, computePot } from "@/lib/pot";
import { getResults, RESULTS_EVENT, type ResultsMap } from "@/lib/results";
import { TICKETS_EVENT } from "@/lib/shared-predictions";
import {
  buildGeneralStandings,
  buildMedals,
  buildRoundStandings,
  collectRounds,
  currentRoundData,
  toRoundWinner,
} from "@/lib/standings";

export function useStandings() {
  const { session } = useSession();
  const { roster } = usePayments();
  const { config } = useConfig();
  const [results, setResults] = useState<ResultsMap>({});
  const [revision, setRevision] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setResults(getResults());
      setRevision((value) => value + 1);
      setReady(true);
    };

    sync();
    window.addEventListener(RESULTS_EVENT, sync);
    window.addEventListener(TICKETS_EVENT, sync);
    window.addEventListener(FIXTURES_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(RESULTS_EVENT, sync);
      window.removeEventListener(TICKETS_EVENT, sync);
      window.removeEventListener(FIXTURES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const activeRound = getActiveRoundNumber();
  const sessionId = session?.id;

  const model = useMemo(() => {
    const rounds = collectRounds(results);
    const roundData = currentRoundData(rounds);
    const generalStandings = config.scoringEnabled
      ? buildGeneralStandings(rounds, sessionId)
      : [];
    const roundStandings = config.scoringEnabled
      ? buildRoundStandings(roundData, sessionId)
      : [];
    const winner = config.scoringEnabled ? toRoundWinner(roundData, sessionId) : null;
    const medals = config.scoringEnabled ? buildMedals(rounds) : [];
    const pot = computePot({
      roster,
      rounds,
      feePerRoundCents: config.feePerRoundCents,
      blockCents: config.feePerRoundCents * config.roundsPerPayment,
      potOffsetCents: config.potOffsetCents,
      scoringEnabled: config.scoringEnabled,
    });
    const ledger = buildLedger({ roster, pot });

    return { rounds, roundData, generalStandings, roundStandings, winner, medals, pot, ledger };
    // revision invalida el cálculo cuando cambian boletos o resultados en localStorage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    config.feePerRoundCents,
    config.roundsPerPayment,
    config.scoringEnabled,
    config.potOffsetCents,
    results,
    revision,
    roster,
    sessionId,
  ]);

  return { ...model, results, ready, activeRound, sessionId, scoringEnabled: config.scoringEnabled };
}
