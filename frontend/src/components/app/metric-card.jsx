import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MetricCard({ title, value, subtitle, icon: Icon, className }) {
  return (
    <Card className={cn("hover:shadow-[var(--shadow-md)] transition-shadow", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[var(--color-fg-muted)]">{title}</p>
            <p className="text-3xl font-bold text-[var(--color-fg)]">{value}</p>
            {subtitle && (
              <p className="text-xs text-[var(--color-fg-subtle)]">{subtitle}</p>
            )}
          </div>
          {Icon && (
            <div className="rounded-[var(--radius-button)] bg-[var(--color-surface-alt)] p-2.5">
              <Icon className="h-5 w-5 text-[var(--color-primary)]" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}