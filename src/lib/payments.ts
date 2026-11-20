import { listUsers } from "./auth";
import { paymentBlockCents } from "./config";
import { members } from "./mock-data";
import { getSupabase, isSupabaseEnabled } from "./supabase";
import type {
  MemberPayment,
  PaymentNotice,
  PaymentStatus,
  SessionUser,
} from "./types";

export const PAYMENTS_EVENT = "porra-argos:payments-change";
export const PAYMENT_FEE_CENTS = 1000;

const ROSTER_KEY = "porra-argos:payments:roster";
const NOTICE_KEY = "porra-argos:payments:notice";

type ProfileRow = { id: string; name: string; initials: string };

type PaymentRow = {
  id: string;
  user_id: string;
  amount_cents: number;
  status: PaymentStatus;
  concept: string | null;
  requested_at: string | null;
  paid_at: string | null;
};

type NoticeRow = {
  id: string;
  amount_cents: number;
  message: string;
  requested_at: string;
  active: boolean;
};

let profilesCache: ProfileRow[] | null = null;
let paymentsCache: PaymentRow[] | null = null;
let noticeCache: PaymentNotice | null = null;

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

function rowToNotice(row: NoticeRow): PaymentNotice {
  return {
    id: row.id,
    amountCents: row.amount_cents,
    message: row.message,
    requestedAt: row.requested_at,
    active: row.active,
  };
}

export async function hydratePayments(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const [profilesResult, paymentsResult, noticesResult] = await Promise.all([
    supabase.from("profiles").select("id, name, initials"),
    supabase.from("payments").select("*"),
    supabase
      .from("payment_notices")
      .select("*")
      .eq("active", true)
      .order("requested_at", { ascending: false })
      .limit(1),
  ]);

  if (!profilesResult.error) {
    profilesCache = (profilesResult.data ?? []) as ProfileRow[];
  } else {
    console.warn("[supabase] No se pudo cargar la lista de jugadores:", profilesResult.error.message);
  }

  if (!paymentsResult.error) {
    paymentsCache = (paymentsResult.data ?? []) as PaymentRow[];
  } else {
    console.warn("[supabase] No se pudieron cargar los pagos:", paymentsResult.error.message);
  }

  if (!noticesResult.error) {
    const rows = (noticesResult.data ?? []) as NoticeRow[];
    noticeCache = rows.length ? rowToNotice(rows[0]) : null;
  } else {
    console.warn("[supabase] No se pudo cargar el aviso de pago:", noticesResult.error.message);
  }

  window.dispatchEvent(new Event(PAYMENTS_EVENT));
}

/* -------------------------------------------------------------------------- */
/*                           Modo Supabase (caché)                            */
/* -------------------------------------------------------------------------- */

function remoteNotice(): PaymentNotice | null {
  return noticeCache;
}

function remoteRoster(): MemberPayment[] {
  const notice = getPaymentNotice();
  const blockCents = paymentBlockCents();

  return (profilesCache ?? []).map((profile) => {
    const row = (paymentsCache ?? []).find((payment) => payment.user_id === profile.id);
    const status: PaymentStatus = row?.status ?? "pending";

    return {
      id: profile.id,
      name: profile.name,
      initials: profile.initials,
      status,
      amountCents: row?.amount_cents ?? blockCents,
      concept: row?.concept ?? paymentConcept(profile.name),
      requestedAt: row?.requested_at
        ? formatDay(row.requested_at)
        : notice?.active
          ? formatDay(notice.requestedAt)
          : undefined,
      paidAt: row?.paid_at ? formatDay(row.paid_at) : undefined,
    };
  });
}

/* -------------------------------------------------------------------------- */
/*                              Modo local (demo)                             */
/* -------------------------------------------------------------------------- */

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

function localNotice(): PaymentNotice | null {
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

/* -------------------------------------------------------------------------- */
/*                                 API común                                  */
/* -------------------------------------------------------------------------- */

export function getPaymentNotice(): PaymentNotice | null {
  if (isSupabaseEnabled()) {
    return remoteNotice();
  }

  return localNotice();
}

export function getPaymentRoster(): MemberPayment[] {
  if (isSupabaseEnabled()) {
    return remoteRoster();
  }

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

export async function publishPaymentNotice(): Promise<PaymentNotice> {
  const now = new Date().toISOString();
  const blockCents = paymentBlockCents();
  const roster = getPaymentRoster();
  const supabase = getSupabase();

  if (supabase) {
    await supabase.from("payment_notices").update({ active: false }).eq("active", true);

    const { data: noticeRow, error: noticeError } = await supabase
      .from("payment_notices")
      .insert({
        amount_cents: blockCents,
        message: "El organizador ha solicitado una nueva cuota por Bizum.",
        requested_at: now,
        active: true,
      })
      .select()
      .single();

    if (noticeError || !noticeRow) {
      throw new Error(noticeError?.message ?? "No se pudo publicar el aviso");
    }

    const rows: PaymentRow[] = roster.map((member) => ({
      id: "",
      user_id: member.id,
      amount_cents: blockCents,
      status: "pending",
      concept: paymentConcept(member.name),
      requested_at: now,
      paid_at: null,
    }));

    const { error: paymentsError } = await supabase
      .from("payments")
      .upsert(
        rows.map(({ user_id, amount_cents, status, concept, requested_at, paid_at }) => ({
          user_id,
          amount_cents,
          status,
          concept,
          requested_at,
          paid_at,
        })),
        { onConflict: "user_id" }
      );

    if (paymentsError) {
      throw new Error(paymentsError.message);
    }

    paymentsCache = rows;
    noticeCache = rowToNotice(noticeRow as NoticeRow);
    notifyPaymentsChange();
    return noticeCache;
  }

  const notice: PaymentNotice = {
    id: `notice-${Date.now()}`,
    amountCents: blockCents,
    requestedAt: now,
    message: "El organizador ha solicitado una nueva cuota por Bizum.",
    active: true,
  };
  const updatedRoster = roster.map((member) => ({
    ...member,
    status: "pending" as const,
    amountCents: blockCents,
    paidAt: undefined,
    requestedAt: formatDay(now),
  }));

  writeRoster(updatedRoster);
  window.localStorage.setItem(NOTICE_KEY, JSON.stringify(notice));
  notifyPaymentsChange();
  return notice;
}

export async function withdrawPaymentNotice(): Promise<void> {
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase
      .from("payment_notices")
      .update({ active: false })
      .eq("active", true);

    if (error) {
      throw new Error(error.message);
    }

    if (noticeCache) {
      noticeCache = { ...noticeCache, active: false };
    }
    notifyPaymentsChange();
    return;
  }

  const notice = getPaymentNotice();

  if (!notice) {
    return;
  }

  window.localStorage.setItem(NOTICE_KEY, JSON.stringify({ ...notice, active: false }));
  notifyPaymentsChange();
}

export async function updateMemberPayment(
  memberId: string,
  status: "paid" | "pending"
): Promise<MemberPayment[]> {
  const supabase = getSupabase();

  if (supabase) {
    const member = getPaymentRoster().find((item) => item.id === memberId);

    if (!member) {
      return getPaymentRoster();
    }

    const existing = (paymentsCache ?? []).find((payment) => payment.user_id === memberId);
    const now = new Date().toISOString();
    const row = {
      user_id: memberId,
      amount_cents: member.amountCents,
      status,
      concept: member.concept,
      requested_at: existing?.requested_at ?? now,
      paid_at: status === "paid" ? now : null,
    };

    const { error } = await supabase.from("payments").upsert(row, { onConflict: "user_id" });

    if (error) {
      throw new Error(error.message);
    }

    const stored: PaymentRow = { ...row, id: existing?.id ?? "" };
    paymentsCache = [
      ...(paymentsCache ?? []).filter((payment) => payment.user_id !== memberId),
      stored,
    ];
    notifyPaymentsChange();
    return getPaymentRoster();
  }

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
