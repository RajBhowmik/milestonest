import * as React from "react";
import { cn } from "@/lib/utils";

export function FormField({ label, error, helper, children, className, required }) {
  const id = React.useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[var(--color-fg)]"
        >
          {label}
          {required && <span className="text-[var(--color-danger)] ms-0.5">*</span>}
        </label>
      )}
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, { id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : helper ? `${id}-helper` : undefined })
          : child
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      )}
      {helper && !error && (
        <p id={`${id}-helper`} className="text-xs text-[var(--color-fg-subtle)]">
          {helper}
        </p>
      )}
    </div>
  );
}