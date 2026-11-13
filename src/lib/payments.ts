import { listUsers } from "./auth";
import { paymentBlockCents } from "./config";
import { members } from "./mock-data";
import type { MemberPayment, PaymentNotice, SessionUser } from "./types";

export const PAYMENTS_EVENT = "porra-argos:payments-change";
export const PAYMENT_FEE_CENTS = 1000;

const ROSTER_KEY = "porra-argos:payments:roster";
const NOTICE_KEY = "porra-argos:payments:notice";

function formatDay(value: string | Date) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date(value))
    .replace(/\./g, "");
}

export function paymentConcept(name: string) {
  return `PORRA-ARGOS-${name.toUpperCase().replace(/[^A-Z0-9]/g, "")}`;
}

function seededRoster(): MemberPayment[] {
  const blockCents = paymentBlockCents();

  return members.map((member) => ({
    ...member,
    amountCents: blockCents,
  }));
}

function isMemberPayment(value: unknown): value is MemberPayment {
  if (!value || typeof value !== "object") {
    return false;
  }

  const member = value as MemberPayment;
  return Boolean(member.id && member.name && member.status && member.amountCents >= 0);
}

function readStoredRoster(): MemberPayment[] | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(ROSTER_KEY) ?? "null");
    return Array.isArray(parsed) ? parsed.filter(isMemberPayment) : null;
  } catch {
    return null;
  }
}

function writeRoster(roster: MemberPayment[]) {
  window.localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
}

function notifyPaymentsChange() {
  window.dispatchEvent(new Event(PAYMENTS_EVENT));
}

function memberFromUser(user: SessionUser, notice: PaymentNotice | null): MemberPayment {
  return {
    id: user.id,
    name: user.name,
    initials: user.initials,
    status: "pending",
    amountCents: paymentBlockCents(),
    concept: paymentConcept(user.name),
    requestedAt: notice?.active ? formatDay(notice.requestedAt) : undefined,
  };
}

export function getPaymentNotice(): PaymentNotice | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(NOTICE_KEY) ?? "null") as
      | PaymentNotice
      | null;

    if (!parsed || !parsed.id || !parsed.requestedAt) {
      return null;
    }

    return {
      ...parsed,
      amountCents: parsed.amountCents || PAYMENT_FEE_CENTS,
    };
  } catch {
    return null;
  }
}

export function getPaymentRoster(): MemberPayment[] {
  if (typeof window === "undefined") {
    return seededRoster();
  }

  const notice = getPaymentNotice();
  const stored = readStoredRoster();
  const roster = stored?.length ? [...stored] : seededRoster();
  let changed = !stored?.length;

  for (const user of listUsers()) {
    if (!roster.some((member) => member.id === user.id)) {
      roster.push(memberFromUser(user, notice));
      changed = true;
    }
  }

  if (changed) {
    writeRoster(roster);
  }

  return roster;
}

export function publishPaymentNotice() {
  const now = new Date().toISOString();
  const blockCents = paymentBlockCents();
  const notice: PaymentNotice = {
    id: `notice-${Date.now()}`,
    amountCents: blockCents,
    requestedAt: now,
    message: "El organizador ha solicitado una nueva cuota por Bizum.",
    active: true,
  };
  const roster = getPaymentRoster().map((member) => ({
    ...member,
    status: "pending" as const,
    amountCents: blockCents,
    paidAt: undefined,
    requestedAt: formatDay(now),
  }));

  writeRoster(roster);
  window.localStorage.setItem(NOTICE_KEY, JSON.stringify(notice));
  notifyPaymentsChange();
  return notice;
}

export function withdrawPaymentNotice() {
  const notice = getPaymentNotice();

  if (!notice) {
    return;
  }

  window.localStorage.setItem(NOTICE_KEY, JSON.stringify({ ...notice, active: false }));
  notifyPaymentsChange();
}

export function updateMemberPayment(memberId: string, status: "paid" | "pending") {
  const notice = getPaymentNotice();
  const roster = getPaymentRoster().map((member) => {
    if (member.id !== memberId) {
      return member;
    }

    if (status === "paid") {
      return {
        ...member,
        status,
        paidAt: formatDay(new Date()),
        requestedAt: undefined,
      };
    }

    return {
      ...member,
      status,
      paidAt: undefined,
      requestedAt: notice?.active ? formatDay(notice.requestedAt) : formatDay(new Date()),
    };
  });

  writeRoster(roster);
  notifyPaymentsChange();
  return roster;
}

export function currentMemberPayment(
  roster: MemberPayment[],
  session: SessionUser | null
) {
  if (!session) {
    return null;
  }

  return roster.find((member) => member.id === session.id) ?? null;
}
