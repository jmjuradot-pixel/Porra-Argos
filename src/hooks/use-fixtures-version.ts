"use client";

import { useEffect, useState } from "react";
import { FIXTURES_EVENT } from "@/lib/fixtures";

/** Fuerza un re-render cuando /api/fixtures cambia la jornada o el calendario. */
export function useFixturesVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const sync = () => setVersion((value) => value + 1);
    window.addEventListener(FIXTURES_EVENT, sync);
    return () => window.removeEventListener(FIXTURES_EVENT, sync);
  }, []);

  return version;
}
