export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function clampScore(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, Math.min(9, Math.trunc(value)));
}

export function formatEuro(cents: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatCountdown(target: string, now = new Date()) {
  const diff = new Date(target).getTime() - now.getTime();

  if (diff <= 0) {
    return "Cerrado";
  }

  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `Quedan ${days}d ${String(hours).padStart(2, "0")}h`;
  }

  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m`;
}

export function movementMeta(movement: number) {
  if (movement > 0) {
    return { icon: "arrow_upward", label: `Sube ${movement}`, className: "text-status-paid" };
  }

  if (movement < 0) {
    return { icon: "arrow_downward", label: `Baja ${Math.abs(movement)}`, className: "text-sevilla-red" };
  }

  return { icon: "remove", label: "Sin cambios", className: "text-text-tertiary" };
}
