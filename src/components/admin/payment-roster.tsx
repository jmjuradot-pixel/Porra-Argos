"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import type { MemberPayment } from "@/lib/types";
import { cn, formatEuro } from "@/lib/utils";

type Filter = "all" | "pending" | "paid";

export function PaymentRoster({
  members,
  onConfirm,
  onRevert,
}: {
  members: MemberPayment[];
  onConfirm: (member: MemberPayment) => void;
  onRevert: (member: MemberPayment) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: members.length,
      pending: members.filter((member) => member.status === "pending").length,
      paid: members.filter((member) => member.status === "paid").length,
    }),
    [members]
  );

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return members.filter((member) => {
      const matchesFilter = filter === "all" || member.status === filter;
      const matchesQuery =
        normalized.length === 0 ||
        member.name.toLowerCase().includes(normalized) ||
        member.concept.toLowerCase().includes(normalized);

      return matchesFilter && matchesQuery;
    });
  }, [filter, members, query]);

  const filters: Array<{ id: Filter; label: string }> = [
    { id: "all", label: `Todos ${counts.all}` },
    { id: "pending", label: `Pendientes ${counts.pending}` },
    { id: "paid", label: `Pagados ${counts.paid}` },
  ];

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Control de cuotas</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Confirma los pagos recibidos o revierte un error
          </p>
        </div>
        <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
          Bizum
        </span>
      </div>

      <div className="mt-3 flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-3">
        <Icon className="text-[18px] text-text-tertiary" name="search" />
        <input
          aria-label="Buscar jugador"
          className="h-full min-w-0 flex-1 bg-transparent font-body-md text-body-md text-text-primary outline-none placeholder:text-text-tertiary"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar jugador o concepto"
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="Limpiar búsqueda"
            className="flex h-7 w-7 items-center justify-center rounded-full text-text-tertiary"
            onClick={() => setQuery("")}
            type="button"
          >
            <Icon className="text-[16px]" name="close" />
          </button>
        ) : null}
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-border-subtle bg-surface-card p-1">
        {filters.map((item) => {
          const active = filter === item.id;

          return (
            <button
              aria-pressed={active}
              className={cn(
                "h-8 rounded-lg font-label-badge text-[9px] uppercase tracking-[0.06em] transition-colors",
                active
                  ? "bg-surface-interactive text-text-primary"
                  : "text-text-tertiary hover:text-text-primary"
              )}
              key={item.id}
              onClick={() => setFilter(item.id)}
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <ul className="mt-3 space-y-2">
        {visible.map((member) => {
          const isPaid = member.status === "paid";
          const isPending = member.status === "pending";

          return (
            <li
              className={cn(
                "rounded-xl border p-3",
                isPending ? "border-status-pending/20 bg-surface-card" : "border-border-subtle bg-surface-card"
              )}
              key={member.id}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-label-badge text-[10px]",
                    isPaid
                      ? "border-status-paid/25 bg-status-paid/10 text-status-paid"
                      : "border-status-pending/25 bg-status-pending/10 text-status-pending"
                  )}
                >
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-label-lg text-label-lg text-text-primary">{member.name}</p>
                    {member.isMe ? (
                      <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-primary">
                        Tú
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                    {isPaid ? `Pagado el ${member.paidAt}` : `Solicitado el ${member.requestedAt}`} ·{" "}
                    {formatEuro(member.amountCents)}
                  </p>
                </div>

                {isPaid ? (
                  <div className="flex shrink-0 items-center gap-1 text-status-paid">
                    <Icon className="text-[15px]" filled name="check_circle" />
                    <span className="font-label-badge text-[9px] uppercase tracking-[0.06em]">Pagado</span>
                  </div>
                ) : (
                  <button
                    className="flex h-9 shrink-0 items-center gap-1 rounded-lg bg-primary-container px-3 font-label-md text-label-md text-on-primary transition-transform active:scale-[0.98]"
                    onClick={() => onConfirm(member)}
                    type="button"
                  >
                    <Icon className="text-[16px]" name="task_alt" />
                    Confirmar
                  </button>
                )}
              </div>

              {isPending ? (
                <div className="mt-2 flex items-center gap-1.5 border-t border-border-subtle pt-2">
                  <Icon className="text-[13px] text-text-tertiary" name="tag" />
                  <p className="truncate font-body-sm text-[10px] text-text-tertiary">{member.concept}</p>
                </div>
              ) : null}

              {isPaid ? (
                <div className="mt-2 flex justify-end border-t border-border-subtle pt-2">
                  <button
                    className="flex h-8 items-center gap-1 rounded-lg border border-border-subtle bg-surface-base px-2.5 font-label-badge text-[9px] uppercase tracking-[0.06em] text-text-secondary transition-colors hover:text-sevilla-red"
                    onClick={() => onRevert(member)}
                    type="button"
                  >
                    <Icon className="text-[14px]" name="undo" />
                    Revertir pago
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {visible.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-border-subtle bg-surface-card px-4 py-8 text-center">
          <Icon className="text-[24px] text-text-tertiary" name="search_off" />
          <p className="mt-2 font-label-md text-label-md text-text-secondary">Sin jugadores que mostrar</p>
          <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">Prueba con otro filtro o búsqueda.</p>
        </div>
      ) : null}

      <p className="mt-3 flex items-start gap-1.5 font-body-sm text-[10px] text-text-tertiary">
        <Icon className="mt-0.5 text-[13px]" name="info" />
        Al confirmar un pago, la cuota entra en el bote. Si te equivocas, puedes revertirlo.
      </p>
    </section>
  );
}
