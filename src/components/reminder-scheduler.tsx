"use client";

import { useEffect } from "react";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { usePayments } from "@/hooks/use-payments";
import { useSession } from "@/hooks/use-session";
import { FIXTURES_EVENT } from "@/lib/fixtures";
import { PAYMENTS_EVENT, currentMemberPayment } from "@/lib/payments";
import {
  dispatchReminder,
  getPaymentReminder,
  getPredictionReminder,
  getReminderSettings,
  REMINDERS_EVENT,
} from "@/lib/reminders";
import { getRoundControlStatus, ROUND_CONTROL_EVENT } from "@/lib/round-control";

/** Comprueba periódicamente los avisos debidos y lanza notificaciones del navegador. */
export function ReminderScheduler() {
  const { session } = useSession();
  const { roster, notice } = usePayments();
  useFixturesVersion();

  useEffect(() => {
    if (!session) {
      return;
    }

    const check = () => {
      const settings = getReminderSettings(session.id);
      if (!settings.enabled) {
        return;
      }

      const now = Date.now();
      const lockAt = getRoundControlStatus().lockAt;
      const prediction = getPredictionReminder(settings);
      if (
        prediction &&
        now < new Date(lockAt ?? 0).getTime() &&
        new Date(prediction.fireAt).getTime() <= now
      ) {
        void dispatchReminder(prediction);
      }

      const member = currentMemberPayment(roster, session);
      const payment = getPaymentReminder(notice, member);
      if (payment && new Date(payment.fireAt).getTime() <= now) {
        void dispatchReminder(payment);
      }
    };

    const events = [
      PAYMENTS_EVENT,
      ROUND_CONTROL_EVENT,
      FIXTURES_EVENT,
      REMINDERS_EVENT,
      "storage",
      "focus",
      "visibilitychange",
    ];

    check();
    const interval = window.setInterval(check, 60_000);
    for (const event of events) {
      window.addEventListener(event, check);
    }

    return () => {
      window.clearInterval(interval);
      for (const event of events) {
        window.removeEventListener(event, check);
      }
    };
  }, [notice, roster, session]);

  return null;
}
