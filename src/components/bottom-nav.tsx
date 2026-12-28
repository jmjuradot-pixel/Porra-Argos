"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/hooks/use-session";
import { canAccessAdmin } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

const items = [
  { href: "/", icon: "stadium", label: "Jornada" },
  { href: "/pronosticos", icon: "fact_check", label: "Pronós." },
  { href: "/clasificacion", icon: "leaderboard", label: "Clasif." },
  { href: "/mi-bote", icon: "account_balance_wallet", label: "Bote" },
  { href: "/admin", icon: "shield_person", label: "Admin", adminOnly: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { session } = useSession();
  const visibleItems = items.filter((item) => !item.adminOnly || canAccessAdmin(session));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border-subtle bg-surface-base/92 pb-safe backdrop-blur-xl">
      <div
        className={cn(
          "mx-auto grid h-16 w-full max-w-[480px]",
          visibleItems.length === 5 ? "grid-cols-5" : "grid-cols-4"
        )}
      >
        {visibleItems.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 px-1 transition-colors",
                active ? "text-primary" : "text-text-secondary hover:text-text-primary"
              )}
              href={item.href}
              key={item.href}
            >
              <span
                className={cn(
                  "absolute top-0 h-0.5 w-9 rounded-b-full transition-opacity",
                  active ? "bg-primary opacity-100" : "opacity-0"
                )}
              />
              <Icon className="text-[21px]" filled={active} name={item.icon} />
              <span className="max-w-full truncate font-label-badge text-[9px] uppercase tracking-[0.06em]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
