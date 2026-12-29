"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/hooks/use-session";
import { getPageMeta } from "@/lib/navigation";
import { canAccessAdmin } from "@/lib/roles";
import { BottomNav } from "./bottom-nav";
import { DataStore } from "./data-store";
import { Header } from "./header";
import { PaymentNoticeBanner } from "./payment-notice-banner";
import { ReminderScheduler } from "./reminder-scheduler";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, ready } = useSession();
  const meta = getPageMeta(pathname);
  const isAuthPage = pathname === "/auth";

  useEffect(() => {
    if (!ready || isAuthPage) {
      return;
    }

    if (!session) {
      router.replace("/auth");
      return;
    }

    if (pathname.startsWith("/admin") && !canAccessAdmin(session)) {
      router.replace("/");
    }
  }, [isAuthPage, pathname, ready, router, session]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (!ready || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-prominent border-t-primary" />
      </div>
    );
  }

  return (
    <>
      <DataStore />
      <ReminderScheduler />
      <Header subtitle={meta.subtitle} />
      <main className="mx-auto w-full max-w-[480px] flex-1 px-margin pb-[calc(10rem+env(safe-area-inset-bottom,0px))] pt-[calc(5rem+env(safe-area-inset-top,0px))]">
        <PaymentNoticeBanner />
        {children}
      </main>
      <BottomNav />
    </>
  );
}
