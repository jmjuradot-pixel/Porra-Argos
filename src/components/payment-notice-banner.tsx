"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePayments } from "@/hooks/use-payments";
import { useSession } from "@/hooks/use-session";
import { currentMemberPayment } from "@/lib/payments";
import { formatEuro } from "@/lib/utils";
import { Icon } from "./icon";

export function PaymentNoticeBanner() {
  const pathname = usePathname();
  const { session } = useSession();
  const { roster, notice } = usePayments();
  const member = currentMemberPayment(roster, session);

  if (
    !session ||
    !notice?.active ||
    member?.status === "paid" ||
    pathname.startsWith("/admin") ||
    pathname === "/mi-bote"
  ) {
    return null;
  }

  return (
    <Link
      className="mb-4 flex items-start gap-3 rounded-xl border border-status-pending/25 bg-status-pending/5 px-3 py-2.5 transition-colors hover:border-status-pending/40"
      href="/mi-bote"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-pending/10 text-status-pending">
        <Icon className="text-[17px]" filled name="campaign" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-label-md text-label-md text-text-primary">
          Cuota pendiente · {formatEuro(notice.amountCents)}
        </p>
        <p className="mt-0.5 font-body-sm text-[11px] text-text-secondary">
          El organizador ha pedido un nuevo Bizum. Toca para ver cómo pagar.
        </p>
      </div>
      <Icon className="mt-1 text-[17px] text-text-tertiary" name="chevron_right" />
    </Link>
  );
}
