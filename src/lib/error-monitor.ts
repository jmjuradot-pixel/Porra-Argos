export const ERROR_MONITOR_EVENT = "porra-argos:error-log-change";

const STORAGE_KEY = "porra-argos:error-log";
const MAX_ENTRIES = 30;

export type LoggedError = {
  at: string;
  message: string;
  source: string;
  url: string;
};

function readLog(): LoggedError[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LoggedError[]).slice(0, MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

function writeLog(entries: LoggedError[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Sin almacenamiento disponible: el registro se pierde sin romper la app.
  }

  window.dispatchEvent(new Event(ERROR_MONITOR_EVENT));
}

export function recordError(message: string, source: string, url = "") {
  const entry: LoggedError = {
    at: new Date().toISOString(),
    message: message.slice(0, 400),
    source,
    url: url.slice(0, 200),
  };

  writeLog([entry, ...readLog()].slice(0, MAX_ENTRIES));
}

export function reportError(error: unknown, source = "app") {
  const message = error instanceof Error ? error.message : String(error ?? "Error desconocido");
  recordError(message, source);
}

export function getErrorLog(): LoggedError[] {
  return readLog();
}

export function clearErrorLog() {
  writeLog([]);
}

export function buildDiagnosticReport(extra: Record<string, string> = {}): string {
  const lines = [
    "Porra Argos · Informe de diagnóstico",
    `Fecha: ${new Date().toISOString()}`,
    `URL: ${typeof window !== "undefined" ? window.location.href : "-"}`,
    `Navegador: ${typeof navigator !== "undefined" ? navigator.userAgent : "-"}`,
    ...Object.entries(extra).map(([key, value]) => `${key}: ${value}`),
    "",
    `Errores registrados (${getErrorLog().length}):`,
  ];

  for (const entry of getErrorLog()) {
    lines.push(`- [${entry.at}] ${entry.source}: ${entry.message}`);
  }

  return lines.join("\n");
}

export function installErrorMonitor(): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const onError = (event: ErrorEvent) => {
    recordError(event.message || "Error de script", "window.error", event.filename);
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message =
      reason instanceof Error
        ? reason.message
        : typeof reason === "string"
          ? reason
          : "Promesa rechazada";
    recordError(message, "unhandledrejection");
  };

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
