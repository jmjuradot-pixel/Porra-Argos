import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const baseUrl = (process.env.SMOKE_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

const chromePath = findChrome();
const checks = [];
const exceptions = [];
const consoleErrors = [];
const profile = mkdtempSync(join(tmpdir(), "porra-smoke-"));
const port = 9300 + Math.floor(Math.random() * 400);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function pass(name) {
  checks.push(name);
  console.log(`[ok] ${name}`);
}

async function waitFor(predicate, { timeout = 12000, interval = 150, label = "condición" } = {}) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeout) {
    if (await predicate()) {
      return;
    }

    await sleep(interval);
  }

  throw new Error(`Timeout esperando: ${label}`);
}

if (typeof WebSocket === "undefined") {
  console.error("Este smoke test necesita Node.js 22 o superior (WebSocket global).");
  process.exit(1);
}

if (!chromePath) {
  console.error("No encuentro Chrome ni Edge. Define CHROME_PATH con la ruta al ejecutable.");
  process.exit(1);
}

try {
  const response = await fetch(`${baseUrl}/auth`, { signal: AbortSignal.timeout(5000) });

  if (!response.ok) {
    throw new Error(`La app respondió ${response.status} en ${baseUrl}/auth`);
  }
} catch (error) {
  console.error(`No se puede conectar con ${baseUrl}. Arranca "npm run dev" antes del smoke test.`);
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" }
);

let ws;
let nextId = 0;
const pending = new Map();
const eventWaiters = new Map();

function waitEvent(method, timeout = 15000) {
  return new Promise((resolve) => {
    const waiters = eventWaiters.get(method) ?? [];
    let timer;

    const waiter = (params) => {
      clearTimeout(timer);
      resolve(params);
    };

    timer = setTimeout(() => {
      const current = eventWaiters.get(method) ?? [];
      eventWaiters.set(
        method,
        current.filter((item) => item !== waiter)
      );
      resolve(null);
    }, timeout);

    waiters.push(waiter);
    eventWaiters.set(method, waiters);
  });
}

function cleanupProcesses() {
  try {
    ws?.close();
  } catch {
    // Ignorar errores de cierre.
  }

  try {
    chrome.kill();
  } catch {
    // Ignorar errores de cierre.
  }
}

async function cleanup() {
  cleanupProcesses();
  await sleep(500);

  try {
    rmSync(profile, { force: true, recursive: true });
  } catch {
    // Windows puede tardar un momento en liberar el perfil.
  }
}

process.on("exit", cleanupProcesses);
process.on("SIGINT", () => {
  cleanupProcesses();
  process.exit(130);
});

try {
  await waitFor(
    async () => {
      try {
        return (await fetch(`http://127.0.0.1:${port}/json/version`)).ok;
      } catch {
        return false;
      }
    },
    { timeout: 12000, label: "Chrome DevTools" }
  );

  const target = await fetch(
    `http://127.0.0.1:${port}/json/new?${encodeURIComponent(`${baseUrl}/auth`)}`,
    { method: "PUT" }
  ).then((result) => result.json());

  ws = new WebSocket(target.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);

    if (message.id) {
      const waiter = pending.get(message.id);

      if (!waiter) {
        return;
      }

      pending.delete(message.id);

      if (message.error) {
        waiter.reject(new Error(message.error.message));
      } else {
        waiter.resolve(message.result);
      }

      return;
    }

    if (message.method === "Runtime.exceptionThrown") {
      const details = message.params?.exceptionDetails;
      exceptions.push(
        details?.exception?.description ?? details?.text ?? "Excepción desconocida"
      );
    }

    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") {
      consoleErrors.push(
        (message.params.args ?? [])
          .map((argument) => argument.value ?? argument.description ?? "")
          .join(" ")
          .trim()
      );
    }

    const waiters = eventWaiters.get(message.method);

    if (waiters?.length) {
      const waiter = waiters.shift();
      waiter(message.params ?? {});
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });

    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description ??
          result.exceptionDetails.text ??
          "Error ejecutando JavaScript en la página"
      );
    }

    return result.result.value;
  };

  const navigate = async (path) => {
    const loaded = waitEvent("Page.loadEventFired");
    await send("Page.navigate", { url: `${baseUrl}${path}` });

    if (!(await loaded)) {
      throw new Error(`No se cargó ${path}`);
    }

    await sleep(350);
  };

  const waitForPath = (path) =>
    waitFor(async () => (await evaluate("location.pathname")) === path, {
      label: `ruta ${path}`,
    });

  const waitForText = (text) =>
    waitFor(
      async () => evaluate(`document.body.textContent.includes(${JSON.stringify(text)})`),
      { label: `texto "${text}"` }
    );

  const waitForExpression = (expression, label) =>
    waitFor(async () => evaluate(expression), { label });

  const clickButtonContains = async (text) => {
    const clicked = await evaluate(`(() => {
      const button = [...document.querySelectorAll("button")].find((candidate) =>
        candidate.textContent.includes(${JSON.stringify(text)})
      );
      if (!button) return false;
      button.click();
      return true;
    })()`);

    assert(clicked, `No encuentro el botón "${text}"`);
  };

  const clickThirdPick = async (text) => {
    const clicked = await evaluate(`(() => {
      const card = [...document.querySelectorAll("article")].find((node) =>
        node.textContent.includes("Partido desempate")
      );
      if (!card) return false;
      const button = [...card.querySelectorAll("button")].find((candidate) =>
        candidate.textContent.includes(${JSON.stringify(text)})
      );
      if (!button) return false;
      button.click();
      return true;
    })()`);

    assert(clicked, `No encuentro la opción "${text}" del tercer partido`);
  };

  const readTickets = () =>
    evaluate(
      `JSON.parse(localStorage.getItem("porra-argos:tickets:jornada-10") || "[]")`
    );

  const ticketCount = async () => (await readTickets()).length;

  await send("Page.enable");
  await send("Runtime.enable");

  await navigate("/auth");
  await evaluate(`(async () => {
    localStorage.clear();
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    } catch {}
    try {
      if (globalThis.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {}
    return true;
  })()`);

  await navigate("/");
  await waitForPath("/auth");
  pass("un usuario anónimo es redirigido a /auth");

  await navigate("/auth");
  await waitForText("Probar con cuenta demo");
  await clickButtonContains("Probar con cuenta demo");
  await waitForPath("/");
  await waitForText("Tus pron");

  const session = await evaluate(
    `JSON.parse(localStorage.getItem("porra-argos:session") || "null")`
  );
  assert(session?.id === "demo-marta", "La sesión demo no se creó correctamente");
  pass("login demo crea la sesión de Marta");

  await evaluate(
    `localStorage.setItem("porra-argos:round-control:jornada-10", "open"); true`
  );
  await navigate("/");
  await waitForText("Tus pron");

  const zeroGuard = await evaluate(`(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const card = [...document.querySelectorAll("article")].find((node) =>
      node.textContent.includes("Sevilla FC")
    );
    if (!card) return { error: "No encuentro la tarjeta del Sevilla" };

    const output = () => card.querySelector('output[aria-label^="Goles de"]');
    const minus = () => [...card.querySelectorAll("button")].find((button) =>
      (button.getAttribute("aria-label") ?? "").startsWith("Restar un gol")
    );
    const plus = () => [...card.querySelectorAll("button")].find((button) =>
      (button.getAttribute("aria-label") ?? "").startsWith("Sumar un gol")
    );

    const start = Number(output().textContent.trim());

    for (let index = 0; index < start + 2; index += 1) {
      if (!minus().disabled) minus().click();
      await sleep(120);
    }

    const value = Number(output().textContent.trim());
    const disabledAtZero = minus().disabled;

    for (let index = 0; index < start; index += 1) {
      plus().click();
      await sleep(120);
    }

    return { start, value, disabledAtZero, restored: Number(output().textContent.trim()) };
  })()`);

  assert(!zeroGuard.error, zeroGuard.error);
  assert(zeroGuard.value === 0, `El marcador debería parar en 0, pero vale ${zeroGuard.value}`);
  assert(zeroGuard.disabledAtZero, "El botón de restar debería estar desactivado en 0");
  assert(
    zeroGuard.restored === zeroGuard.start,
    `El marcador no se restauró: ${zeroGuard.restored} en vez de ${zeroGuard.start}`
  );
  pass("el marcador no baja de 0");

  await clickThirdPick("Local");
  await sleep(200);
  await clickButtonContains("Guardar");
  await waitForExpression(
    `Boolean(document.querySelector('[role="dialog"][aria-labelledby="duplicate-title"]'))`,
    "modal de boleto repetido"
  );

  const duplicateText = await evaluate(`document.body.textContent`);
  assert(duplicateText.includes("Boleto repetido"), "El modal de duplicado no es visible");
  assert(duplicateText.includes("Juanillo"), "El modal no identifica a Juanillo");
  assert((await ticketCount()) === 13, "Un boleto duplicado no debe guardarse");
  pass("un boleto repetido se rechaza con aviso");

  await clickButtonContains("Cambiar mi boleto");
  await waitForExpression(
    `!document.querySelector('[role="dialog"][aria-labelledby="duplicate-title"]')`,
    "cierre del modal de duplicado"
  );

  await clickThirdPick("Empate");
  await sleep(200);
  await clickButtonContains("Guardar");
  await waitForExpression(
    `JSON.parse(localStorage.getItem("porra-argos:tickets:jornada-10") || "[]").length === 14`,
    "guardado del boleto único"
  );

  const tickets = await readTickets();
  const ownTicket = tickets.find((ticket) => ticket.userId === "demo-marta");
  assert(ownTicket, "El boleto de Marta no aparece en los boletos compartidos");
  assert(ownTicket.thirdPick === "X", "El boleto no guardó el desempate X");
  pass("un boleto único se guarda y aparece en el listado");

  await navigate("/");
  await waitForText("Boleto enviado");
  const lockedBody = await evaluate(`document.body.textContent`);
  assert(lockedBody.includes("no se puede editar"), "No aparece el aviso de boleto bloqueado");

  const steppersDisabled = await evaluate(`(() => {
    const buttons = [...document.querySelectorAll('button[aria-label^="Sumar un gol"]')];
    return buttons.length > 0 && buttons.every((button) => button.disabled);
  })()`);
  assert(steppersDisabled, "Los marcadores siguen editables después de enviar");
  pass("el boleto queda bloqueado después de enviarlo");

  await navigate("/pronosticos");
  await waitForText("Boletos enviados");
  const summary = await evaluate(`document.body.textContent`);
  assert(summary.includes("14/14"), "El resumen no muestra 14/14 boletos");
  assert(summary.includes("Marta"), "El resumen no incluye el boleto de Marta");
  pass("el resumen muestra los 14 boletos");

  await navigate("/admin");
  await waitForText("Panel del organizador");
  const adminBody = await evaluate(`document.body.textContent`);
  assert(adminBody.includes("Admin"), "El panel no identifica el rol de administrador");
  assert(adminBody.includes("Jornada 10"), "El panel no muestra la jornada activa");
  pass("la administradora accede al panel de administración");

  const addResultGoals = async (cardLabel, stepperIndex, times) => {
    for (let index = 0; index < times; index += 1) {
      const clicked = await evaluate(`(() => {
        const card = [...document.querySelectorAll("article")].find((node) =>
          node.textContent.includes(${JSON.stringify(cardLabel)})
        );
        if (!card) return false;
        const buttons = [...card.querySelectorAll('button[aria-label^="Sumar un gol"]')];
        const button = buttons[${stepperIndex}];
        if (!button) return false;
        button.click();
        return true;
      })()`);

      assert(clicked, `No encuentro el marcador ${stepperIndex} de ${cardLabel}`);
      await sleep(120);
    }
  };

  await addResultGoals("Sevilla", 0, 2);
  await addResultGoals("Sevilla", 1, 1);
  await addResultGoals("Betis", 0, 1);
  await addResultGoals("Betis", 1, 1);
  await clickThirdPick("Local");
  await sleep(200);
  await clickButtonContains("Guardar resultado");
  await waitForExpression(
    `(JSON.parse(localStorage.getItem("porra-argos:results") || "{}")["10"]?.sevilla?.home ?? -1) === 2`,
    "guardado del resultado de la jornada"
  );
  pass("la administradora guarda el resultado oficial");

  const resultPreview = await evaluate(`document.body.textContent`);
  assert(
    resultPreview.includes("Ganador: Juanillo"),
    "El panel no identifica a Juanillo como boleto perfecto"
  );
  pass("el panel detecta el boleto perfecto al puntuar");

  await navigate("/clasificacion");
  await waitForText("Clasificación");
  await clickButtonContains("Jornada 10");
  await waitForText("Rey de la Jornada 10");
  const clasificacion = await evaluate(`document.body.textContent`);
  assert(clasificacion.includes("Juanillo"), "La clasificación no muestra al ganador Juanillo");
  pass("la clasificación muestra al ganador de la jornada");

  await navigate("/pronosticos");
  await waitForText("Resultado oficial");
  const pronosticos = await evaluate(`document.body.textContent`);
  assert(pronosticos.includes("Perfecto"), "Los boletos no muestran la insignia de perfecto");
  assert(pronosticos.includes("Ganador"), "El resultado oficial no marca al ganador");
  pass("los pronósticos muestran el resultado oficial y el boleto perfecto");

  assert(
    exceptions.length === 0,
    `La página lanzó excepciones:\n${exceptions.join("\n")}`
  );
  pass("no hay excepciones de JavaScript");

  if (consoleErrors.length) {
    console.warn(`\nAvisos de consola (${consoleErrors.length}):`);
    for (const message of consoleErrors) {
      console.warn(`- ${message}`);
    }
  }

  console.log(`\n${checks.length} comprobaciones superadas.`);
} catch (error) {
  console.error(`\n[fallo] ${error instanceof Error ? error.message : String(error)}`);

  if (ws?.readyState === WebSocket.OPEN) {
    try {
      const context = await evaluate(
        `({ url: location.href, text: document.body.textContent.slice(0, 1800) })`
      );
      console.error(`URL: ${context.url}`);
      console.error(`Texto visible: ${context.text}`);
    } catch {
      // Sin contexto adicional.
    }
  }

  if (exceptions.length) {
    console.error("\nExcepciones capturadas:");
    for (const exception of exceptions) {
      console.error(`- ${exception}`);
    }
  }

  process.exitCode = 1;
} finally {
  await cleanup();
}
