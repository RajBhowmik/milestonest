import * as React from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, children, className }) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[var(--color-fg-muted)]">{description}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}