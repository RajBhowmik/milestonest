import * as React from "react";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/app/form-field";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/toast";
import { UserIcon, Shield } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  return (
    <AppShell>
      <PageHeader title="Settings" description="Manage your account preferences" />

      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-[var(--color-primary)]" />
              <CardTitle>Profile</CardTitle>
            </div>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="Name">
              <Input value={user?.name || ""} disabled />
            </FormField>
            <FormField label="Email">
              <Input value={user?.email || ""} disabled />
            </FormField>
            <p className="text-xs text-[var(--color-fg-subtle)]">
              Account created {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-[var(--color-primary)]" />
              <CardTitle>Privacy</CardTitle>
            </div>
            <CardDescription>Your data and privacy settings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--color-fg-muted)]">
              Your photos and books are private by default. Only people you share links with can view your content.
              Share links can be revoked at any time from the book editor.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}