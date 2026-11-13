import { getActiveRoundNumber, getRoundLockAt } from "./fixtures";
import type { RoundManualState } from "./types";

export const ROUND_CONTROL_EVENT = "porra-argos:round-control-change";

function storageKey() {
  return `porra-argos:round-control:jornada-${getActiveRoundNumber()}`;
}

export function getManualRoundState(): RoundManualState {
  if (typeof window === "undefined") {
    return "auto";
  }

  const value = window.localStorage.getItem(storageKey());

  if (value === "open" || value === "closed") {
    return value;
  }

  return "auto";
}

export function setManualRoundState(state: RoundManualState) {
  if (typeof window === "undefined") {
    return;
  }

  const key = storageKey();

  if (state === "auto") {
    window.localStorage.removeItem(key);
  } else {
    window.localStorage.setItem(key, state);
  }

  window.dispatchEvent(new Event(ROUND_CONTROL_EVENT));
}

export function getAutomaticRoundControlStatus(now = new Date()) {
  const lockAt = getRoundLockAt();
  const autoOpen = lockAt ? new Date(lockAt).getTime() > now.getTime() : false;

  return {
    isOpen: autoOpen,
    manual: "auto" as RoundManualState,
    lockAt,
    autoOpen,
  };
}

export function getRoundControlStatus(now = new Date()) {
  const automatic = getAutomaticRoundControlStatus(now);
  const manual = getManualRoundState();
  const isOpen = manual === "open" ? true : manual === "closed" ? false : automatic.autoOpen;

  return {
    ...automatic,
    isOpen,
    manual,
  };
}

export function formatRoundDeadline(value: string | null) {
  if (!value) {
    return "Pendiente de calendario";
  }

  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Madrid",
  })
    .format(new Date(value))
    .replace(/,/g, "")
    .replace(/\s+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}
