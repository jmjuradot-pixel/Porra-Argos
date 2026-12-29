import { getActiveRoundNumber, getFixturesData } from "./fixtures";
import { getRoundControlStatus } from "./round-control";
import type { MemberPayment, PaymentNotice } from "./types";

export const REMINDERS_EVENT = "porra-argos:reminders-change";

export type ReminderSettings = {
  enabled: boolean;
  hoursBefore: number;
};

export type ScheduledReminder = {
  key: string;
  title: string;
  body: string;
  fireAt: string;
  url: string;
};

const DEFAULT_SETTINGS: ReminderSettings = { enabled: false, hoursBefore: 24 };
const SENT_KEY = "porra-argos:reminders-sent";
const MAX_SENT = 40;

function settingsKey(userId: string) {
  return `porra-argos:reminders:${userId}`;
}

export function getReminderSettings(userId: string | undefined): ReminderSettings {
  if (!userId || typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }

  try {
    const raw = window.localStorage.getItem(settingsKey(userId));
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    return {
      enabled: parsed.enabled === true,
      hoursBefore: parsed.hoursBefore === 2 ? 2 : 24,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveReminderSettings(userId: string, settings: ReminderSettings) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(settingsKey(userId), JSON.stringify(settings));
  window.dispatchEvent(new Event(REMINDERS_EVENT));
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return Notification.permission;
}

export async function requestReminderPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return Notification.requestPermission();
}

function readSentKeys(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function markSent(key: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(SENT_KEY, JSON.stringify([key, ...readSentKeys()].slice(0, MAX_SENT)));
  } catch {
    // Sin almacenamiento, la notificación se muestra igualmente.
  }
}

export function getPredictionReminder(settings: ReminderSettings): ScheduledReminder | null {
  const lockAt = getRoundControlStatus().lockAt;
  if (!lockAt) {
    return null;
  }

  const round = getActiveRoundNumber();
  const fireAt = new Date(
    new Date(lockAt).getTime() - settings.hoursBefore * 60 * 60 * 1000
  ).toISOString();

  return {
    key: `prediction:${round}:${lockAt}:${settings.hoursBefore}`,
    title: `Jornada ${round}: cierra en ${settings.hoursBefore} h`,
    body: "Envía tu pronóstico del Sevilla, el Betis y el tercer partido antes del cierre.",
    fireAt,
    url: "/",
  };
}

export function getPaymentReminder(
  notice: PaymentNotice | null,
  member: MemberPayment | null
): ScheduledReminder | null {
  if (!notice?.active || !member || member.status === "paid") {
    return null;
  }

  return {
    key: `payment:${notice.id}:${notice.requestedAt}`,
    title: "Aviso de cuota de Porra Argos",
    body: `Hay un nuevo aviso de pago. Recuerda hacer tu Bizum y confirmarlo en Mi Bote.`,
    fireAt: notice.requestedAt,
    url: "/mi-bote",
  };
}

async function showNotification(reminder: ScheduledReminder) {
  const options: NotificationOptions = {
    body: reminder.body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: reminder.key,
    data: { url: reminder.url },
  };

  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.showNotification(reminder.title, options);
      return;
    }
  }

  new Notification(reminder.title, options);
}

export async function dispatchReminder(reminder: ScheduledReminder, force = false) {
  if (!force && readSentKeys().includes(reminder.key)) {
    return false;
  }

  if (!force) {
    markSent(reminder.key);
  }

  if (getNotificationPermission() !== "granted") {
    return false;
  }

  try {
    await showNotification(reminder);
    return true;
  } catch {
    return false;
  }
}

export function formatReminderWhen(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Madrid",
  }).format(new Date(value));
}

export function getFixturesUpdatedLabel() {
  const updatedAt = getFixturesData().updatedAt;
  return updatedAt ? formatReminderWhen(updatedAt) : null;
}
