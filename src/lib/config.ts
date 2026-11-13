import type { PorraConfig } from "./types";

export const CONFIG_EVENT = "porra-argos:config-change";

const CONFIG_KEY = "porra-argos:config";

export const DEFAULT_CONFIG: PorraConfig = {
  feePerRoundCents: 200,
  roundsPerPayment: 5,
};

function sanitize(value: unknown): PorraConfig {
  if (!value || typeof value !== "object") {
    return DEFAULT_CONFIG;
  }

  const config = value as Partial<PorraConfig>;
  const fee = Number(config.feePerRoundCents);
  const rounds = Number(config.roundsPerPayment);

  return {
    feePerRoundCents:
      Number.isFinite(fee) && fee > 0
        ? Math.round(fee)
        : DEFAULT_CONFIG.feePerRoundCents,
    roundsPerPayment:
      Number.isFinite(rounds) && rounds > 0
        ? Math.round(rounds)
        : DEFAULT_CONFIG.roundsPerPayment,
  };
}

export function getConfig(): PorraConfig {
  if (typeof window === "undefined") {
    return DEFAULT_CONFIG;
  }

  try {
    return sanitize(JSON.parse(window.localStorage.getItem(CONFIG_KEY) ?? "null"));
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function setConfig(partial: Partial<PorraConfig>): PorraConfig {
  const next = sanitize({ ...getConfig(), ...partial });
  window.localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CONFIG_EVENT));
  return next;
}

export function paymentBlockCents(config: PorraConfig = getConfig()) {
  return config.feePerRoundCents * config.roundsPerPayment;
}
