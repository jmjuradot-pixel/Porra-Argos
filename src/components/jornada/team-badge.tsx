import { cn } from "@/lib/utils";

export function TeamBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 font-label-badge text-[9px] uppercase tracking-wide text-white shadow-inner",
        className
      )}
    >
      {label}
    </span>
  );
}
