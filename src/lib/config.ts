import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { PorraConfig } from "./types";

export const CONFIG_EVENT = "porra-argos:config-change";

const CONFIG_KEY = "porra-argos:config";

export const DEFAULT_CONFIG: PorraConfig = {
  feePerRoundCents: 200,
  roundsPerPayment: 5,
};

type ConfigRow = {
  id: number;
  fee_per_round_cents: number;
  rounds_per_payment: number;
};

let cache: PorraConfig | null = null;

function sanitize(value: unknown): PorraConfig {
  if (!value || typeof value !== "object") {
    return DEFAULT_CONFIG;
  }

  const config = value as Partial<PorraConfig>;
  const fee = Number(config.feePerRoundCents);
  const rounds = Number(config.roundsPerPayment);

  return {
    feePerRoundCents:
      Number.isFinite(fee) && fee > 0 ? Math.round(fee) : DEFAULT_CONFIG.feePerRoundCents,
    roundsPerPayment:
      Number.isFinite(rounds) && rounds > 0 ? Math.round(rounds) : DEFAULT_CONFIG.roundsPerPayment,
  };
}

export async function hydrateConfig(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const { data, error } = await supabase
    .from("config")
    .select("id, fee_per_round_cents, rounds_per_payment")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.warn("[supabase] No se pudo cargar la configuración:", error.message);
    return;
  }

  cache = data
    ? sanitize({
        feePerRoundCents: (data as ConfigRow).fee_per_round_cents,
        roundsPerPayment: (data as ConfigRow).rounds_per_payment,
      })
    : DEFAULT_CONFIG;
  window.dispatchEvent(new Event(CONFIG_EVENT));
}

export function getConfig(): PorraConfig {
  if (isSupabaseEnabled()) {
    return cache ?? DEFAULT_CONFIG;
  }

  if (typeof window === "undefined") {
    return DEFAULT_CONFIG;
  }

  try {
    return sanitize(JSON.parse(window.localStorage.getItem(CONFIG_KEY) ?? "null"));
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function setConfig(partial: Partial<PorraConfig>): Promise<PorraConfig> {
  const next = sanitize({ ...getConfig(), ...partial });
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("config").upsert({
      id: 1,
      fee_per_round_cents: next.feePerRoundCents,
      rounds_per_payment: next.roundsPerPayment,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw new Error(error.message);
    }

    cache = next;
    window.dispatchEvent(new Event(CONFIG_EVENT));
    return next;
  }

  window.localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CONFIG_EVENT));
  return next;
}

export function paymentBlockCents(config: PorraConfig = getConfig()) {
  return config.feePerRoundCents * config.roundsPerPayment;
}
