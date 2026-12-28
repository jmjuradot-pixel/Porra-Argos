"use client";

import { useEffect, useState } from "react";
import { FIXTURES_EVENT } from "@/lib/fixtures";
import {
  getAutomaticRoundControlStatus,
  getRoundControlStatus,
  ROUND_CONTROL_EVENT,
} from "@/lib/round-control";

export function useRoundControl() {
  const [status, setStatus] = useState(() => getAutomaticRoundControlStatus());

  useEffect(() => {
    const sync = () => setStatus(getRoundControlStatus());

    sync();
    window.addEventListener(ROUND_CONTROL_EVENT, sync);
    window.addEventListener(FIXTURES_EVENT, sync);
    window.addEventListener("storage", sync);
    const interval = window.setInterval(sync, 30000);

    return () => {
      window.removeEventListener(ROUND_CONTROL_EVENT, sync);
      window.removeEventListener(FIXTURES_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.clearInterval(interval);
    };
  }, []);

  return status;
}
