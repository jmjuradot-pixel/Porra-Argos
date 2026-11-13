"use client";

import { useEffect, useState } from "react";
import { getSession, initAuth, SESSION_EVENT } from "@/lib/auth";
import type { SessionUser } from "@/lib/types";

export function useSession() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const sync = () => {
      if (!active) {
        return;
      }

      setSession(getSession());
      setReady(true);
    };

    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", sync);

    // En modo Supabase la sesión llega de forma asíncrona.
    void initAuth().then(sync).catch(sync);

    return () => {
      active = false;
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { session, ready };
}
