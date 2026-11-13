"use client";

import { Icon } from "@/components/icon";
import { clampScore } from "@/lib/utils";

type ScoreStepperProps = {
  team: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function ScoreStepper({ team, value, disabled = false, onChange }: ScoreStepperProps) {
  const safeValue = clampScore(value);

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        aria-label={`Restar un gol a ${team}`}
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-surface-base text-text-secondary transition-colors active:bg-surface-interactive disabled:opacity-40"
        disabled={disabled || safeValue <= 0}
        onClick={() => onChange(clampScore(safeValue - 1))}
        type="button"
      >
        <Icon className="text-[18px]" name="remove" />
      </button>
      <output
        aria-label={`Goles de ${team}`}
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-prominent bg-surface-elevated font-score-display text-score-display tabular-nums text-text-primary"
      >
        {safeValue}
      </output>
      <button
        aria-label={`Sumar un gol a ${team}`}
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-surface-base text-text-secondary transition-colors active:bg-surface-interactive disabled:opacity-40"
        disabled={disabled || safeValue >= 9}
        onClick={() => onChange(clampScore(safeValue + 1))}
        type="button"
      >
        <Icon className="text-[18px]" name="add" />
      </button>
    </div>
  );
}

