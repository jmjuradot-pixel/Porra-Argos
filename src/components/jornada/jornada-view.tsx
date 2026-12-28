"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Toast } from "@/components/toast";
import { Icon } from "@/components/icon";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { useRoundControl } from "@/hooks/use-round-control";
import { useSession } from "@/hooks/use-session";
import { useThirdMatch } from "@/hooks/use-third-match";
import { FIXTURES_EVENT } from "@/lib/fixtures";
import { currentRound, extraMatches } from "@/lib/mock-data";
import { formatRoundDeadline } from "@/lib/round-control";
import { findDuplicate, getTickets, saveTicket, TICKETS_EVENT } from "@/lib/shared-predictions";
import type { ThirdPick } from "@/lib/types";
import { clampScore, formatCountdown } from "@/lib/utils";
import { DuplicateTicketModal } from "./duplicate-ticket-modal";
import { MatchCard } from "./match-card";
import { RoundHero } from "./round-hero";
import { RulesModal } from "./rules-modal";
import { SaveBar } from "./save-bar";
import { ThirdMatchCard } from "./third-match-card";

type Scores = Record<string, { home: number; away: number }>;

function sanitizeScores(scores: Scores): Scores {
  return Object.fromEntries(
    currentRound.matches.map((match) => {
      const score = scores[match.id] ?? match.prediction;

      return [
        match.id,
        {
          home: clampScore(score.home),
          away: clampScore(score.away),
        },
      ];
    })
  );
}

function initialScores(): Scores {
  return sanitizeScores(
    Object.fromEntries(currentRound.matches.map((match) => [match.id, { ...match.prediction }]))
  );
}

function draftKey(round: number, userId: string) {
  return `porra-argos:jornada-${round}:${userId}`;
}

function readDraft(
  round: number,
  userId: string
): { scores: Scores; joker: string; thirdPick: ThirdPick | null } | null {
  try {
    const raw = window.localStorage.getItem(draftKey(round, userId));

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as {
      scores?: Scores;
      joker?: string;
      thirdPick?: ThirdPick | null;
    };

    if (!parsed.scores) {
      return null;
    }

    const thirdPick =
      parsed.thirdPick === "1" || parsed.thirdPick === "X" || parsed.thirdPick === "2"
        ? parsed.thirdPick
        : null;

    return { scores: sanitizeScores(parsed.scores), joker: parsed.joker ?? "", thirdPick };
  } catch {
    return null;
  }
}

export function JornadaView() {
  useFixturesVersion();
  const { session } = useSession();
  const thirdMatch = useThirdMatch();
  const roundControl = useRoundControl();
  const roundNumber = currentRound.number;
  const [scores, setScores] = useState<Scores>(initialScores);
  const [savedScores, setSavedScores] = useState<Scores>(initialScores);
  const [joker, setJoker] = useState(currentRound.matches[0]?.id ?? "");
  const [savedJoker, setSavedJoker] = useState(currentRound.matches[0]?.id ?? "");
  const [thirdPick, setThirdPick] = useState<ThirdPick | null>(null);
  const [savedThirdPick, setSavedThirdPick] = useState<ThirdPick | null>(null);
  const [savedThirdMatchId, setSavedThirdMatchId] = useState("");
  const [hasSaved, setHasSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [duplicateHolder, setDuplicateHolder] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState("hace 2 min");
  const [countdown, setCountdown] = useState("Calculando");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scoresKey = useMemo(() => JSON.stringify(scores), [scores]);
  const savedKey = useMemo(() => JSON.stringify(savedScores), [savedScores]);
  const editLocked = hasSaved || !roundControl.isOpen;
  const displayThirdMatch = hasSaved
    ? extraMatches.find((match) => match.id === savedThirdMatchId) ?? thirdMatch
    : thirdMatch;
  const dirty =
    !hasSaved &&
    (scoresKey !== savedKey ||
      joker !== savedJoker ||
      thirdPick !== savedThirdPick ||
      thirdMatch.id !== savedThirdMatchId);

  useEffect(() => {
    if (!session) {
      return;
    }

    const load = () => {
      const ownTicket = getTickets().find((ticket) => ticket.userId === session.id);
      const stored = readDraft(roundNumber, session.id);

      if (ownTicket) {
        setSavedScores(ownTicket.scores);
        setSavedJoker(ownTicket.joker ?? "");
        setSavedThirdPick(ownTicket.thirdPick);
        setSavedThirdMatchId(ownTicket.thirdMatchId);
        setScores(ownTicket.scores);
        setJoker(ownTicket.joker ?? "");
        setThirdPick(ownTicket.thirdPick);
        setHasSaved(true);
        setLastSavedAt("enviado");
      } else if (stored) {
        setScores(stored.scores);
        setJoker(stored.joker);
        setThirdPick(stored.thirdPick);
        setLastSavedAt("recuperado");
      } else {
        const fresh = initialScores();
        setScores(fresh);
        setSavedScores(fresh);
        setJoker(currentRound.matches[0]?.id ?? "");
        setSavedJoker(currentRound.matches[0]?.id ?? "");
        setThirdPick(null);
        setSavedThirdPick(null);
        setSavedThirdMatchId("");
        setHasSaved(false);
        setLastSavedAt("—");
      }

      setReady(true);
    };

    load();
    // En modo Supabase los boletos llegan de forma asíncrona.
    window.addEventListener(TICKETS_EVENT, load);
    window.addEventListener(FIXTURES_EVENT, load);

    return () => {
      window.removeEventListener(TICKETS_EVENT, load);
      window.removeEventListener(FIXTURES_EVENT, load);
    };
  }, [roundNumber, session]);

  useEffect(() => {
    const update = () => {
      if (!roundControl.lockAt) {
        setCountdown("Pendiente");
        return;
      }

      if (!roundControl.isOpen) {
        setCountdown("Cerrado");
        return;
      }

      if (roundControl.manual === "open" && !roundControl.autoOpen) {
        setCountdown("Ampliado");
        return;
      }

      setCountdown(formatCountdown(roundControl.lockAt));
    };

    update();
    const interval = setInterval(update, 30000);

    return () => clearInterval(interval);
  }, [
    roundControl.autoOpen,
    roundControl.isOpen,
    roundControl.lockAt,
    roundControl.manual,
  ]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!ready || !session) {
      return;
    }

    window.localStorage.setItem(
      draftKey(roundNumber, session.id),
      JSON.stringify({ scores, joker, thirdPick })
    );
  }, [joker, ready, roundNumber, scores, session, thirdPick]);

  useEffect(() => {
    setFormError(null);
  }, [scoresKey, joker, thirdPick]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  const handleScoreChange = useCallback(
    (matchId: string, side: "home" | "away", value: number) => {
      if (editLocked) {
        return;
      }

      setScores((previous) => ({
        ...previous,
        [matchId]: { ...previous[matchId], [side]: clampScore(value) },
      }));
    },
    [editLocked]
  );

  const handleToggleJoker = useCallback(
    (matchId: string) => {
      if (editLocked) {
        return;
      }

      setJoker((previous) => (previous === matchId ? "" : matchId));
    },
    [editLocked]
  );

  const handleSave = useCallback(() => {
    if (saving || !session || hasSaved) {
      return;
    }

    if (!roundControl.isOpen) {
      setFormError("Las apuestas están cerradas. El organizador puede reabrirlas.");
      return;
    }

    if (!thirdPick) {
      setFormError("Elige 1, X o 2 en el partido desempate para enviar tu boleto.");
      return;
    }

    const duplicate = findDuplicate(scores, thirdPick, session.id);

    if (duplicate) {
      setFormError(
        `Ese boleto completo ya lo tiene ${duplicate.userName}. Cambia un marcador o el 1X2.`
      );
      setDuplicateHolder(duplicate.userName);
      return;
    }

    setSaving(true);
    setFormError(null);

    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }

    saveTimer.current = setTimeout(async () => {
      try {
        const result = await saveTicket({
          id: `ticket-${session.id}`,
          userId: session.id,
          userName: session.name,
          initials: session.initials,
          scores,
          thirdMatchId: thirdMatch.id,
          thirdPick,
          joker: joker || null,
          submittedAt: new Date().toISOString(),
        });

        const message = "error" in result ? result.error : null;

        if (message) {
          setFormError(message);
          if ("duplicate" in result && result.duplicate) {
            setDuplicateHolder(result.duplicate.userName);
          }
          setToast("No se pudo enviar el boleto");
          setSaving(false);
          return;
        }

        setSavedScores(scores);
        setSavedJoker(joker);
        setSavedThirdPick(thirdPick);
        setSavedThirdMatchId(thirdMatch.id);
        setHasSaved(true);
        setLastSavedAt("ahora mismo");
        setSaving(false);
        setToast("Boleto enviado y añadido al resumen");
      } catch {
        setFormError("No se pudo enviar el boleto. Inténtalo de nuevo.");
        setSaving(false);
      }
    }, 650);
  }, [
    hasSaved,
    joker,
    roundControl.isOpen,
    saving,
    scores,
    session,
    thirdMatch.id,
    thirdPick,
  ]);

  return (
    <>
      <RoundHero
        countdown={countdown}
        lockLabel={formatRoundDeadline(roundControl.lockAt)}
        open={roundControl.isOpen}
      />

      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Tus pronósticos</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Dos marcadores y un desempate
          </p>
        </div>
        <button
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary transition-colors hover:text-primary"
          onClick={() => setRulesOpen(true)}
          type="button"
        >
          <Icon className="text-[16px]" name="info" />
          Reglas
        </button>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-golden-ball/15 bg-golden-ball-subtle px-3 py-2.5">
        <Icon className="mt-0.5 text-[16px] text-golden-ball" filled name="stars" />
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Elige un partido como <span className="text-golden-ball">Bola de Oro</span> y duplica sus puntos.
          El boleto completo no puede repetirse.
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {currentRound.matches.map((match) => (
          <MatchCard
            disabled={editLocked}
            isJoker={joker === match.id}
            key={match.id}
            match={match}
            onScoreChange={(side, value) => handleScoreChange(match.id, side, value)}
            onToggleJoker={() => handleToggleJoker(match.id)}
            score={scores[match.id] ?? { home: 0, away: 0 }}
          />
        ))}

        <ThirdMatchCard
          disabled={editLocked}
          match={displayThirdMatch}
          onChange={(value) => {
            if (!editLocked) {
              setThirdPick(value);
            }
          }}
          value={thirdPick}
        />
      </div>

      {formError ? (
        <div
          className="mt-3 flex items-start gap-2 rounded-xl border border-sevilla-red/25 bg-sevilla-red/10 px-3 py-2.5"
          role="alert"
        >
          <Icon className="mt-0.5 text-[16px] text-sevilla-red" name="error" />
          <p className="font-body-sm text-body-sm text-sevilla-red">{formError}</p>
        </div>
      ) : null}

      {hasSaved ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-status-paid/20 bg-status-paid/5 px-3 py-2.5">
          <Icon className="mt-0.5 text-[16px] text-status-paid" filled name="lock" />
          <p className="font-body-sm text-body-sm text-text-secondary">
            Tu boleto ya está enviado. La apuesta no se puede editar.
          </p>
        </div>
      ) : !roundControl.isOpen ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-sevilla-red/20 bg-sevilla-red/5 px-3 py-2.5">
          <Icon className="mt-0.5 text-[16px] text-sevilla-red" filled name="lock" />
          <p className="font-body-sm text-body-sm text-text-secondary">
            Las apuestas están cerradas. Si necesitas tiempo extra, contacta con el organizador.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-center gap-1.5 text-text-tertiary">
          <Icon className="text-[14px]" name="lock_clock" />
          <p className="font-body-sm text-[11px]">
            Envía tu boleto antes de 1 h del inicio. Una vez enviado no se puede editar.
          </p>
        </div>
      )}

      <SaveBar
        closed={!roundControl.isOpen}
        dirty={dirty}
        lastSavedAt={lastSavedAt}
        onSave={handleSave}
        saved={hasSaved}
        saving={saving}
      />
      <RulesModal onClose={() => setRulesOpen(false)} open={rulesOpen} />
      <DuplicateTicketModal
        holder={duplicateHolder}
        onClose={() => setDuplicateHolder(null)}
      />
      <Toast message={toast} />
    </>
  );
}
