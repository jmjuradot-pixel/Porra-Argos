"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { copyToClipboard } from "@/lib/clipboard";
import {
  buildDiagnosticReport,
  clearErrorLog,
  ERROR_MONITOR_EVENT,
  getErrorLog,
  type LoggedError,
} from "@/lib/error-monitor";
import { FIXTURES_EVENT, getFixturesData } from "@/lib/fixtures";
import { isSupabaseEnabled } from "@/lib/supabase";

export function DiagnosticsPanel() {
  const [errors, setErrors] = useState<LoggedError[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => setErrors(getErrorLog());
    sync();
    window.addEventListener(ERROR_MONITOR_EVENT, sync);
    window.addEventListener(FIXTURES_EVENT, sync);
    return () => {
      window.removeEventListener(ERROR_MONITOR_EVENT, sync);
      window.removeEventListener(FIXTURES_EVENT, sync);
    };
  }, []);

  const fixtures = getFixturesData();
  const supabase = isSupabaseEnabled();
  const report = buildDiagnosticReport({
    Modo: supabase ? "Supabase" : "Local (demo)",
    Calendario: `${fixtures.source} · temporada ${fixtures.season} · jornada ${fixtures.activeRound}`,
    Partidos: String(fixtures.matches.length),
  });

  const handleCopy = async () => {
    const ok = await copyToClipboard(report);
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Diagnóstico</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Estado del despliegue y registro de errores del navegador
          </p>
        </div>
        <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
          {errors.length} {errors.length === 1 ? "error" : "errores"}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-card p-3">
        <div className="grid grid-cols-2 gap-2 font-body-sm text-[11px]">
          <div className="rounded-lg bg-surface-base px-2.5 py-2">
            <p className="text-text-tertiary">Base de datos</p>
            <p className="mt-0.5 font-label-md text-label-md text-text-primary">
              {supabase ? "Supabase" : "Local"}
            </p>
          </div>
          <div className="rounded-lg bg-surface-base px-2.5 py-2">
            <p className="text-text-tertiary">Calendario</p>
            <p className="mt-0.5 truncate font-label-md text-label-md text-text-primary">
              {fixtures.source}
            </p>
          </div>
          <div className="rounded-lg bg-surface-base px-2.5 py-2">
            <p className="text-text-tertiary">Temporada</p>
            <p className="mt-0.5 font-label-md text-label-md text-text-primary">
              {fixtures.season} · J{fixtures.activeRound}
            </p>
          </div>
          <div className="rounded-lg bg-surface-base px-2.5 py-2">
            <p className="text-text-tertiary">Partidos</p>
            <p className="mt-0.5 font-label-md text-label-md text-text-primary">
              {fixtures.matches.length}
            </p>
          </div>
        </div>

        {errors.length ? (
          <ul className="mt-3 max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-status-pending/20 bg-status-pending/5 p-2">
            {errors.slice(0, 8).map((entry, index) => (
              <li className="font-body-sm text-[10px] leading-snug text-text-secondary" key={`${entry.at}-${index}`}>
                <span className="text-status-pending">{entry.source}</span> · {entry.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 font-body-sm text-[11px] text-status-paid">
            <Icon className="text-[15px]" name="check_circle" />
            Sin errores registrados en este dispositivo
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <button
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-container font-label-md text-label-md text-on-primary"
            onClick={handleCopy}
            type="button"
          >
            <Icon className="text-[16px]" name={copied ? "check" : "content_copy"} />
            {copied ? "Informe copiado" : "Copiar informe"}
          </button>
          {errors.length ? (
            <button
              className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary"
              onClick={() => {
                clearErrorLog();
                setErrors([]);
              }}
              type="button"
            >
              <Icon className="text-[16px]" name="delete_sweep" />
              Limpiar
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
