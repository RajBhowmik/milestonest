import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorState({ title = "Something went wrong", message, onRetry, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--color-danger)] bg-[var(--color-surface)] px-6 py-12 text-center", className)}>
      <div className="mb-4 rounded-full bg-[var(--color-surface-alt)] p-4">
        <AlertTriangle className="h-8 w-8 text-[var(--color-danger)]" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-fg)]">{title}</h3>
      {message && (
        <p className="mt-2 max-w-sm text-sm text-[var(--color-fg-muted)]">{message}</p>
      )}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          Try Again
        </Button>
      )}
    </div>
  );
}