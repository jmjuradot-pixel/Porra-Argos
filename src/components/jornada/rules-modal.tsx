"use client";

import { useEffect } from "react";
import { Icon } from "@/components/icon";

const rules = [
  "Pronostica el marcador exacto del Sevilla y del Betis antes del cierre.",
  "El tercer partido se pronostica solo con 1, X o 2.",
  "El boleto completo no puede repetirse: mismos marcadores y mismo 1X2.",
  "Si alguien acierta los dos marcadores y el 1X2, se lleva el premio.",
  "Marcador exacto: 3 puntos. Signo correcto: 1 punto. Fallo: 0 puntos.",
  "La Bola de Oro duplica los puntos de un solo partido de la jornada.",
  "Las apuestas cierran 1 hora antes del inicio de la jornada. El organizador puede cerrarlas o reabrirlas manualmente.",
  "Cada boleto se envía una sola vez: después ya no se puede editar.",
  "La cuota es de 10 € por Bizum y no es anual. El organizador avisa en la app cuándo hay que pagar.",
];

const examples = [
  { label: "Exacto", prediction: "2 - 1", result: "2 - 1", points: "+3", tone: "text-status-paid" },
  { label: "Signo", prediction: "2 - 0", result: "3 - 1", points: "+1", tone: "text-status-pending" },
  { label: "Fallo", prediction: "1 - 2", result: "2 - 1", points: "0", tone: "text-text-tertiary" },
];

export function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        aria-labelledby="rules-title"
        aria-modal="true"
        className="max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl border border-border-prominent bg-surface-card p-5 pb-8 shadow-2xl sm:rounded-2xl sm:pb-5"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-prominent sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Icon name="menu_book" />
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-text-primary" id="rules-title">
                Cómo puntúa la porra
              </h3>
              <p className="font-body-sm text-body-sm text-text-secondary">Reglas rápidas de la temporada</p>
            </div>
          </div>
          <button
            aria-label="Cerrar reglas"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-base text-text-secondary"
            onClick={onClose}
            type="button"
          >
            <Icon className="text-[18px]" name="close" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {rules.map((rule, index) => (
            <div className="flex gap-3" key={rule}>
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated font-label-badge text-[10px] text-primary">
                {index + 1}
              </span>
              <p className="font-body-md text-body-md text-on-surface-variant">{rule}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-border-subtle bg-surface-base p-3">
              <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                Ejemplo de puntuación por partido
              </p>
          <div className="mt-2 divide-y divide-border-subtle">
            {examples.map((example) => (
              <div className="flex items-center gap-3 py-2" key={example.label}>
                <span className="w-14 font-label-md text-label-md text-text-secondary">{example.label}</span>
                <span className="flex-1 font-body-sm text-body-sm tabular-nums text-text-primary">
                  Tú {example.prediction} · Final {example.result}
                </span>
                <span className={`font-label-lg text-label-lg tabular-nums ${example.tone}`}>
                  {example.points}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-container font-label-lg text-label-lg text-on-primary transition-transform active:scale-[0.99]"
          onClick={onClose}
          type="button"
        >
          <Icon className="text-[18px]" name="check_circle" />
          Entendido
        </button>
      </div>
    </div>
  );
}
