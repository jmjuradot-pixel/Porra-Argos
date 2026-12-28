"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { useSession } from "@/hooks/use-session";
import { demoCredentials, isDemoMode, loginUser, logoutUser, registerUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/roles";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

export function AuthView() {
  const router = useRouter();
  const { session, ready } = useSession();
  const demoMode = isDemoMode();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError(null);
    setInfo(null);
  };

  const handleLogin = async (loginEmail = email, loginPassword = password) => {
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      const result = await loginUser(loginEmail, loginPassword);
      const message = "error" in result ? result.error : null;

      if (message) {
        setError(message);
        return;
      }

      router.replace("/");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setInfo(null);

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!ageConfirmed) {
      setError("Debes confirmar que eres mayor de edad.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await registerUser(name, email, password);

      if ("error" in result) {
        setError(result.error);
        return;
      }

      if ("info" in result) {
        setInfo(result.info);
        setMode("login");
        return;
      }

      router.replace("/");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setEmail(demoCredentials.email);
    setPassword(demoCredentials.password);
    await handleLogin(demoCredentials.email, demoCredentials.password);
  };

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-base">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-prominent border-t-primary" />
      </main>
    );
  }

  if (session) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-golden-ball/10 blur-3xl" />
        <div className="relative w-full max-w-[420px]">
          <div className="mb-8 flex flex-col items-center">
            <Image alt="Porra Argos" className="h-14 w-14" height={56} priority src="/logo.svg" width={56} />
            <h1 className="mt-3 font-headline-md text-headline-md text-text-primary">Porra Argos</h1>
            <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">Sesión iniciada</p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/15 font-label-lg text-primary">
                {session.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-headline-sm text-headline-sm text-text-primary">{session.name}</p>
                <p className="truncate font-body-sm text-body-sm text-text-secondary">{session.email}</p>
              </div>
              <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-secondary">
                {ROLE_LABELS[session.role]}
              </span>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary"
                onClick={() => router.push("/")}
                type="button"
              >
                <Icon className="text-[17px]" name="arrow_forward" />
                Continuar
              </button>
              <button
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-base px-3 font-label-md text-label-md text-text-secondary"
                onClick={() => logoutUser()}
                type="button"
              >
                <Icon className="text-[17px]" name="logout" />
                Salir
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-golden-ball/10 blur-3xl" />

      <div className="relative w-full max-w-[420px]">
        <div className="mb-7 flex flex-col items-center">
          <Image alt="Porra Argos" className="h-14 w-14" height={56} priority src="/logo.svg" width={56} />
          <h1 className="mt-3 font-headline-md text-headline-md text-text-primary">Porra Argos</h1>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Sevilla, Betis y un desempate. Sin repetir boleto.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
          <div className="grid grid-cols-2 gap-1 border-b border-border-subtle p-1">
            {(["login", "register"] as const).map((item) => (
              <button
                aria-pressed={mode === item}
                className={cn(
                  "h-10 rounded-lg font-label-md text-label-md transition-colors",
                  mode === item
                    ? "bg-surface-interactive text-text-primary"
                    : "text-text-secondary hover:text-text-primary"
                )}
                key={item}
                onClick={() => switchMode(item)}
                type="button"
              >
                {item === "login" ? "Entrar" : "Crear cuenta"}
              </button>
            ))}
          </div>

          {mode === "login" ? (
            <form
              className="p-5"
              onSubmit={(event) => {
                event.preventDefault();
                handleLogin();
              }}
            >
              <label className="block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Email
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="mail" />
                  <input
                    autoComplete="email"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@email.com"
                    required
                    type="email"
                    value={email}
                  />
                </div>
              </label>

              <label className="mt-3 block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Contraseña
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="lock" />
                  <input
                    autoComplete="current-password"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Tu contraseña"
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                  />
                  <button
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-text-tertiary"
                    onClick={() => setShowPassword((value) => !value)}
                    type="button"
                  >
                    <Icon className="text-[17px]" name={showPassword ? "visibility_off" : "visibility"} />
                  </button>
                </div>
              </label>

              {error ? <AuthError message={error} /> : null}
              {info ? <AuthInfo message={info} /> : null}

              <button
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-container font-label-lg text-label-lg text-on-primary transition-opacity disabled:opacity-60"
                disabled={submitting}
                type="submit"
              >
                <Icon className="text-[18px]" name={submitting ? "sync" : "login"} />
                {submitting ? "Entrando" : "Entrar"}
              </button>

              {demoMode ? (
                <>
                  <button
                    className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-base font-label-md text-label-md text-text-secondary"
                    disabled={submitting}
                    onClick={handleDemo}
                    type="button"
                  >
                    <Icon className="text-[17px] text-golden-ball" filled name="stars" />
                    Probar con cuenta demo
                  </button>

                  <p className="mt-3 text-center font-body-sm text-[10px] text-text-tertiary">
                    Demo: {demoCredentials.email} · {demoCredentials.password}
                  </p>
                </>
              ) : null}
            </form>
          ) : (
            <form className="p-5" onSubmit={handleRegister}>
              <label className="block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Alias
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="person" />
                  <input
                    autoComplete="nickname"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    minLength={3}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Cómo te verá el grupo"
                    required
                    type="text"
                    value={name}
                  />
                </div>
              </label>

              <label className="mt-3 block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Email
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="mail" />
                  <input
                    autoComplete="email"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@email.com"
                    required
                    type="email"
                    value={email}
                  />
                </div>
              </label>

              <label className="mt-3 block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Contraseña
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="lock" />
                  <input
                    autoComplete="new-password"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    minLength={8}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                  />
                  <button
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-text-tertiary"
                    onClick={() => setShowPassword((value) => !value)}
                    type="button"
                  >
                    <Icon className="text-[17px]" name={showPassword ? "visibility_off" : "visibility"} />
                  </button>
                </div>
              </label>

              <label className="mt-3 block">
                <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
                  Repite la contraseña
                </span>
                <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-surface-base px-3 focus-within:border-primary/50">
                  <Icon className="text-[18px] text-text-tertiary" name="lock_reset" />
                  <input
                    autoComplete="new-password"
                    className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repite la contraseña"
                    required
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                  />
                </div>
              </label>

              <label className="mt-4 flex items-start gap-2.5">
                <input
                  checked={ageConfirmed}
                  className="mt-0.5 h-4 w-4 rounded border-border-prominent bg-surface-base accent-[#008744]"
                  onChange={(event) => setAgeConfirmed(event.target.checked)}
                  type="checkbox"
                />
                <span className="font-body-sm text-[11px] text-text-secondary">
                  Confirmo que soy mayor de edad y acepto las normas privadas de la porra.
                </span>
              </label>

              {error ? <AuthError message={error} /> : null}
              {info ? <AuthInfo message={info} /> : null}

              <button
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-container font-label-lg text-label-lg text-on-primary transition-opacity disabled:opacity-60"
                disabled={submitting}
                type="submit"
              >
                <Icon className="text-[18px]" name={submitting ? "sync" : "person_add"} />
                {submitting ? "Creando cuenta" : "Crear cuenta"}
              </button>

              <p className="mt-3 text-center font-body-sm text-[10px] text-text-tertiary">
                {demoMode
                  ? "De momento la cuenta se guarda solo en este navegador."
                  : "Tu cuenta se guarda de forma segura en Supabase."}
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <div
      className="mt-3 flex items-start gap-2 rounded-lg border border-sevilla-red/25 bg-sevilla-red/10 px-3 py-2"
      role="alert"
    >
      <Icon className="mt-0.5 text-[15px] text-sevilla-red" name="error" />
      <p className="font-body-sm text-body-sm text-sevilla-red">{message}</p>
    </div>
  );
}

function AuthInfo({ message }: { message: string }) {
  return (
    <div
      className="mt-3 flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2"
      role="status"
    >
      <Icon className="mt-0.5 text-[15px] text-primary" filled name="mark_email_read" />
      <p className="font-body-sm text-body-sm text-text-secondary">{message}</p>
    </div>
  );
}
