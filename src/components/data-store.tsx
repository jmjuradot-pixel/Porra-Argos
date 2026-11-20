"use client";

import { useEffect } from "react";
import { useSession } from "@/hooks/use-session";
import { initStore, resetStore } from "@/lib/store";

/**
 * Carga los datos compartidos de Supabase una vez hay sesión.
 * En modo local no hace nada.
 */
export function DataStore() {
  const { session, ready } = useSession();

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (session) {
      void initStore();
    } else {
      resetStore();
    }
  }, [ready, session]);

  return null;
}
