"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function TeamBadge({
  label,
  crest,
  name,
  className,
}: {
  label: string;
  crest?: string | null;
  name?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (crest && !imgFailed) {
    return (
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/95 p-0.5 shadow-sm"
      >
        <img
          alt={name ?? label}
          className="h-full w-full object-contain"
          loading="lazy"
          onError={() => setImgFailed(true)}
          src={crest}
        />
      </span>
    );
  }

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
