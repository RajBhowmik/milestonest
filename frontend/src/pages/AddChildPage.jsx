import * as React from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { FormField } from "@/components/app/form-field";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import * as api from "@/services/api";

const CONDITION_OPTIONS = [
  "Prematurity",
  "Congenital Heart Defect",
  "Down Syndrome",
  "Cleft Lip/Palate",
  "Cerebral Palsy",
  "Spina Bifida",
  "Neonatal Abstinence Syndrome",
  "Respiratory Distress Syndrome",
  "Other",
];

export default function AddChildPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    birthDate: "",
    dueDate: "",
    nicuDays: "",
    conditions: [],
  });
  const [errors, setErrors] = React.useState({});

  const toggleCondition = (condition) => {
    setForm((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter((c) => c !== condition)
        : [...prev.conditions, condition],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.birthDate) errs.birthDate = "Birth date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const child = await api.createChild({
        name: form.name.trim(),
        birthDate: form.birthDate,
        dueDate: form.dueDate || null,
        nicuDays: form.nicuDays ? parseInt(form.nicuDays, 10) : null,
        conditions: form.conditions,
      });

      // Auto-generate milestones
      try {
        await api.generateMilestones(child.id);
      } catch {
        // Non-critical
      }

      addToast(`${child.name}'s profile created!`, "success");
      navigate(`/children/${child.id}`);
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Add Your Child"
        description="Create a profile to start tracking milestones with corrected age"
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Child Information</CardTitle>
          <CardDescription>
            We use this information to calculate corrected-age milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormField label="Child's Name" required error={errors.name}>
              <Input
                placeholder="Enter your child's name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Birth Date" required error={errors.birthDate}>
                <Input
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))}
                />
              </FormField>

              <FormField
                label="Original Due Date"
                helper="Leave blank if full term"
              >
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                />
              </FormField>
            </div>

            <FormField label="Days in NICU" helper="Optional">
              <Input
                type="number"
                min="0"
                placeholder="Number of days"
                value={form.nicuDays}
                onChange={(e) => setForm((p) => ({ ...p, nicuDays: e.target.value }))}
              />
            </FormField>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--color-fg)]">
                Medical Conditions
              </label>
              <p className="mb-3 text-xs text-[var(--color-fg-subtle)]">
                Select all that apply — this helps us customize milestone timelines
              </p>
              <div className="flex flex-wrap gap-2">
                {CONDITION_OPTIONS.map((condition) => (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => toggleCondition(condition)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors duration-[var(--motion-fast)] cursor-pointer ${
                      form.conditions.includes(condition)
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-fg)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-primary)]"
                    }`}
                  >
                    {condition}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Profile"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}