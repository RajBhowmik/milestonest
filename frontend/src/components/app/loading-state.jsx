import * as React from "react";
import { cn } from "@/lib/utils";

export function LoadingState({ className, count = 3 }) {
  return (
    <div className={cn("space-y-4", className)} role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div className="space-y-3">
            <div className="h-4 w-1/3 rounded bg-[var(--color-surface-alt)]" />
            <div className="h-3 w-2/3 rounded bg-[var(--color-surface-alt)]" />
            <div className="h-3 w-1/2 rounded bg-[var(--color-surface-alt)]" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}