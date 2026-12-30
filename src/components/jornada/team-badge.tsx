"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function resolveCrestSrc(crest?: string | null): string | null {
  if (!crest) return null;
  if (crest.startsWith("https://crests.football-data.org/")) {
    return `/api/crest?url=${encodeURIComponent(crest)}`;
  }
  return crest;
}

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
  const src = resolveCrestSrc(crest);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  if (src && !imgFailed) {
    return (
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/95 p-0.5 shadow-sm"
      >
        <img
          alt={name ?? label}
          className="h-full w-full object-contain"
          decoding="async"
          key={src}
          onError={() => setImgFailed(true)}
          src={src}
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
