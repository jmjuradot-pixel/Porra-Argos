"use client";

import { useEffect, useState } from "react";
import { CONFIG_EVENT, DEFAULT_CONFIG, getConfig } from "@/lib/config";
import type { PorraConfig } from "@/lib/types";

export function useConfig() {
  const [config, setConfig] = useState<PorraConfig>(DEFAULT_CONFIG);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setConfig(getConfig());
      setReady(true);
    };

    sync();
    window.addEventListener(CONFIG_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CONFIG_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { config, ready };
}
