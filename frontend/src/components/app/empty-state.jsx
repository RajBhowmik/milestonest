import * as React from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, children, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="mb-4 rounded-full bg-[var(--color-surface-alt)] p-4">
          <Icon className="h-8 w-8 text-[var(--color-fg-muted)]" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-[var(--color-fg)]">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-[var(--color-fg-muted)]">{description}</p>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}