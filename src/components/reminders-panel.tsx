"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useSession } from "@/hooks/use-session";
import { REMINDERS_EVENT, requestReminderPermission } from "@/lib/reminders";
import {
  dispatchReminder,
  formatReminderWhen,
  getNotificationPermission,
  getPredictionReminder,
  getReminderSettings,
  saveReminderSettings,
  type ReminderSettings,
} from "@/lib/reminders";
import { formatRoundDeadline, getRoundControlStatus } from "@/lib/round-control";

export function RemindersPanel() {
  const { session } = useSession();
  const [settings, setSettings] = useState<ReminderSettings>({ enabled: false, hoursBefore: 24 });
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      return;
    }

    const sync = () => {
      setSettings(getReminderSettings(session.id));
      setPermission(getNotificationPermission());
    };

    sync();
    window.addEventListener(REMINDERS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(REMINDERS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [session]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleToggle = async () => {
    if (!session) {
      return;
    }

    if (settings.enabled) {
      const next = { ...settings, enabled: false };
      saveReminderSettings(session.id, next);
      setSettings(next);
      notify("Recordatorios desactivados");
      return;
    }

    const result = await requestReminderPermission();
    setPermission(result);

    if (result !== "granted") {
      notify(
        result === "unsupported"
          ? "Este navegador no admite notificaciones"
          : "Permiso denegado: actívalo en los ajustes del navegador"
      );
      return;
    }

    const next = { ...settings, enabled: true };
    saveReminderSettings(session.id, next);
    setSettings(next);
    notify("Recordatorios activados");
  };

  const handleHours = (hoursBefore: number) => {
    if (!session) {
      return;
    }

    const next = { ...settings, hoursBefore };
    saveReminderSettings(session.id, next);
    setSettings(next);
  };

  const handleTest = async () => {
    const result = await requestReminderPermission();
    setPermission(result);
    if (result !== "granted") {
      notify("Necesitas permitir las notificaciones para probarlas");
      return;
    }

    const sent = await dispatchReminder(
      {
        key: `test:${Date.now()}`,
        title: "Porra Argos · Notificaciones listas",
        body: "Te avisaremos antes del cierre de pronósticos y cuando haya aviso de cuota.",
        fireAt: new Date().toISOString(),
        url: "/",
      },
      true
    );
    notify(sent ? "Notificación de prueba enviada" : "No se pudo mostrar la notificación");
  };

  const prediction = getPredictionReminder(settings);
  const lockAt = getRoundControlStatus().lockAt;

  return (
    <section id="recordatorios">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Recordatorios</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Avisos antes del cierre y cuando se publique una cuota
          </p>
        </div>
        <span
          className={
            settings.enabled && permission === "granted"
              ? "rounded-full border border-status-paid/25 bg-status-paid/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-paid"
              : "rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-tertiary"
          }
        >
          {settings.enabled && permission === "granted" ? "Activos" : "Inactivos"}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-card p-3">
        <p className="font-body-sm text-[11px] leading-relaxed text-text-secondary">
          Recibirás un aviso del navegador antes de que cierren los pronósticos y otro cuando el
          organizador publique un nuevo aviso de pago. En iPhone, instala la app en la pantalla de
          inicio para poder recibir notificaciones.
        </p>

        {settings.enabled ? (
          <>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-surface-base px-3 py-2">
              <span className="font-label-md text-label-md text-text-secondary">Avisar antes del cierre</span>
              <div className="flex gap-1" role="group" aria-label="Antelación del recordatorio">
                {[2, 24].map((hours) => (
                  <button
                    aria-pressed={settings.hoursBefore === hours}
                    className={
                      settings.hoursBefore === hours
                        ? "rounded-md bg-primary-container px-2.5 py-1 font-label-md text-label-md text-on-primary"
                        : "rounded-md border border-border-subtle px-2.5 py-1 font-label-md text-label-md text-text-secondary"
                    }
                    key={hours}
                    onClick={() => handleHours(hours)}
                    type="button"
                  >
                    {hours} h
                  </button>
                ))}
              </div>
            </div>

            {prediction ? (
              <p className="mt-2 flex items-center gap-1.5 font-body-sm text-[11px] text-text-tertiary">
                <Icon className="text-[14px] text-primary" name="schedule" />
                Próximo aviso: {formatReminderWhen(prediction.fireAt)} · cierre {formatRoundDeadline(lockAt)}
              </p>
            ) : null}
          </>
        ) : null}

        <div className="mt-3 flex gap-2">
          <button
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-container font-label-md text-label-md text-on-primary"
            onClick={handleToggle}
            type="button"
          >
            <Icon className="text-[17px]" name={settings.enabled ? "notifications_off" : "notifications_active"} />
            {settings.enabled ? "Desactivar recordatorios" : "Activar recordatorios"}
          </button>
          {settings.enabled && permission === "granted" ? (
            <button
              className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary"
              onClick={handleTest}
              type="button"
            >
              <Icon className="text-[16px]" name="campaign" />
              Probar
            </button>
          ) : null}
        </div>
      </div>

      <Toast message={toast} />
    </section>
  );
}
