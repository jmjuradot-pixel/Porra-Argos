import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { PorraConfig } from "./types";

export const CONFIG_EVENT = "porra-argos:config-change";

const CONFIG_KEY = "porra-argos:config";

export const DEFAULT_CONFIG: PorraConfig = {
  feePerRoundCents: 200,
  roundsPerPayment: 5,
  scoringEnabled: true,
  potOffsetCents: 0,
};

type ConfigRow = {
  id: number;
  fee_per_round_cents: number;
  rounds_per_payment: number;
  scoring_enabled?: boolean | null;
  pot_offset_cents?: number | null;
};

let cache: PorraConfig | null = null;

function sanitize(value: unknown): PorraConfig {
  if (!value || typeof value !== "object") {
    return DEFAULT_CONFIG;
  }

  const config = value as Partial<PorraConfig>;
  const fee = Number(config.feePerRoundCents);
  const rounds = Number(config.roundsPerPayment);
  const offset = Number(config.potOffsetCents);

  return {
    feePerRoundCents:
      Number.isFinite(fee) && fee > 0 ? Math.round(fee) : DEFAULT_CONFIG.feePerRoundCents,
    roundsPerPayment:
      Number.isFinite(rounds) && rounds > 0 ? Math.round(rounds) : DEFAULT_CONFIG.roundsPerPayment,
    scoringEnabled:
      typeof config.scoringEnabled === "boolean" ? config.scoringEnabled : true,
    potOffsetCents: Number.isFinite(offset) ? Math.round(offset) : 0,
  };
}

function fromRow(row: ConfigRow): PorraConfig {
  return sanitize({
    feePerRoundCents: row.fee_per_round_cents,
    roundsPerPayment: row.rounds_per_payment,
    scoringEnabled: row.scoring_enabled ?? true,
    potOffsetCents: row.pot_offset_cents ?? 0,
  });
}

export async function hydrateConfig(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const { data, error } = await supabase
    .from("config")
    .select("id, fee_per_round_cents, rounds_per_payment, scoring_enabled, pot_offset_cents")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.warn("[supabase] No se pudo cargar la configuración:", error.message);
    return;
  }

  cache = data ? fromRow(data as ConfigRow) : DEFAULT_CONFIG;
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
      scoring_enabled: next.scoringEnabled,
      pot_offset_cents: next.potOffsetCents,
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

/**
 * Ejecuta la RPC de reset (solo owner en RLS): borra boletos, resultados,
 * pagos y avisos, fija el bote de arranque y la puntuación.
 * El llamador debe refrescar la store para recargar el estado limpio.
 */
export async function resetPorra(
  potOffsetCents: number,
  scoringEnabled: boolean
): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    throw new Error("El reset de la porra requiere Supabase");
  }

  const { error } = await supabase.rpc("reset_porra", {
    p_pot_offset_cents: potOffsetCents,
    p_scoring_enabled: scoringEnabled,
  });
  if (error) {
    throw new Error(error.message);
  }

  cache = {
    ...(cache ?? DEFAULT_CONFIG),
    scoringEnabled,
    potOffsetCents,
  };
  window.dispatchEvent(new Event(CONFIG_EVENT));
}
