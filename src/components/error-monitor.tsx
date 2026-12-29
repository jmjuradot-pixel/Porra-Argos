"use client";

import { useEffect } from "react";
import { installErrorMonitor } from "@/lib/error-monitor";

/** Instala los listeners globales de errores antes de que falle cualquier vista. */
export function ErrorMonitor() {
  useEffect(() => installErrorMonitor(), []);

  return null;
}
