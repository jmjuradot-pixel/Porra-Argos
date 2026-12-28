"use client";

import { useEffect, useState } from "react";
import { CONFIG_EVENT } from "@/lib/config";
import { PROFILES_EVENT } from "@/lib/roles";
import {
  getPaymentNotice,
  getPaymentRoster,
  PAYMENTS_EVENT,
} from "@/lib/payments";
import type { MemberPayment, PaymentNotice } from "@/lib/types";

export function usePayments() {
  const [roster, setRoster] = useState<MemberPayment[]>([]);
  const [notice, setNotice] = useState<PaymentNotice | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setRoster(getPaymentRoster());
      setNotice(getPaymentNotice());
      setReady(true);
    };

    sync();
    window.addEventListener(PAYMENTS_EVENT, sync);
    window.addEventListener(CONFIG_EVENT, sync);
    window.addEventListener(PROFILES_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(PAYMENTS_EVENT, sync);
      window.removeEventListener(CONFIG_EVENT, sync);
      window.removeEventListener(PROFILES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { roster, notice, ready };
}
