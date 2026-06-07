import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import { EmptyState } from "@/components/app/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import * as api from "@/services/api";
import {
  CheckCircle,
  Clock,
  Star,
  BookOpen,
  Camera,
  Plus,
  CalendarDays,
  Heart,
  Sparkles,
} from "lucide-react";

const CHAPTER_NAMES = {
  1: "NICU Journey",
  2: "Growth & Milestones",
  3: "Looking Forward",
};

const STATUS_ICONS = {
  achieved: CheckCircle,
  upcoming: Clock,
  overdue: Star,
};

export default function ChildProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [child, setChild] = React.useState(null);
  const [milestones, setMilestones] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const loadData = React.useCallback(async () => {
    try {
      const [childData, milestonesData] = await Promise.all([
        api.getChild(id),
        api.getMilestones(id),
      ]);
      setChild(childData);
      setMilestones(milestonesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkAchieved = async (milestoneId) => {
    try {
      await api.updateMilestone(milestoneId, {
        status: "achieved",
        achievedDate: new Date().toISOString(),
      });
      addToast("Milestone achieved! 🎉", "success");
      loadData();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleGenerateMilestones = async () => {
    try {
      const generated = await api.generateMilestones(id);
      setMilestones(generated);
      addToast("Milestones generated!", "success");
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleCreateBook = async () => {
    try {
      const book = await api.createBook({
        childId: id,
        title: `${child.name}'s Story ${new Date().getFullYear()}`,
      });
      navigate(`/books/${book.id}`);
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const getCorrectedAge = () => {
    if (!child?.dueDate) return null;
    const now = new Date();
    const dueDate = new Date(child.dueDate);
    const diffWeeks = Math.floor((now - dueDate) / (7 * 24 * 60 * 60 * 1000));
    if (diffWeeks < 0) return "Not yet due date";
    const months = Math.floor(diffWeeks / 4.33);
    const weeks = Math.round(diffWeeks % 4.33);
    return `${months}m ${weeks}w corrected`;
  };

  if (loading) {
    return (
      <AppShell>
        <LoadingState count={4} />
      </AppShell>
    );
  }

  if (error || !child) {
    return (
      <AppShell>
        <ErrorState message={error || "Child not found"} onRetry={loadData} />
      </AppShell>
    );
  }

  const achievedCount = milestones.filter((m) => m.status === "achieved").length;
  const correctedAge = getCorrectedAge();

  return (
    <AppShell>
      <PageHeader title={child.name} description={correctedAge || `Born ${new Date(child.birthDate).toLocaleDateString()}`}>
        <Button variant="secondary" onClick={handleCreateBook} className="gap-2">
          <BookOpen className="h-4 w-4" /> Create Book
        </Button>
      </PageHeader>

      {/* Child info cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" />
            <div>
              <p className="text-xs text-[var(--color-fg-muted)]">Born</p>
              <p className="text-sm font-medium text-[var(--color-fg)]">
                {new Date(child.birthDate).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
        {child.nicuDays && (
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Heart className="h-5 w-5 text-[var(--color-primary)]" />
              <div>
                <p className="text-xs text-[var(--color-fg-muted)]">NICU Stay</p>
                <p className="text-sm font-medium text-[var(--color-fg)]">{child.nicuDays} days</p>
              </div>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Star className="h-5 w-5 text-[var(--color-primary)]" />
            <div>
              <p className="text-xs text-[var(--color-fg-muted)]">Milestones</p>
              <p className="text-sm font-medium text-[var(--color-fg)]">
                {achievedCount} of {milestones.length} achieved
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conditions */}
      {child.conditions && child.conditions.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {child.conditions.map((condition) => (
            <span
              key={condition}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-1 text-xs text-[var(--color-fg-muted)]"
            >
              {condition}
            </span>
          ))}
        </div>
      )}

      {/* Milestones */}
      {milestones.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No milestones yet"
          description="Generate corrected-age milestones based on your child's profile"
        >
          <Button onClick={handleGenerateMilestones} className="gap-2">
            <Sparkles className="h-4 w-4" /> Generate Milestones
          </Button>
        </EmptyState>
      ) : (
        <Tabs defaultValue="1">
          <TabsList className="mb-4">
            <TabsTrigger value="1">NICU Journey</TabsTrigger>
            <TabsTrigger value="2">Growth &amp; Milestones</TabsTrigger>
            <TabsTrigger value="3">Looking Forward</TabsTrigger>
          </TabsList>

          {[1, 2, 3].map((chapter) => (
            <TabsContent key={chapter} value={String(chapter)}>
              <div className="space-y-3">
                {milestones
                  .filter((m) => m.chapter === chapter)
                  .map((milestone) => {
                    const StatusIcon = STATUS_ICONS[milestone.status] || Clock;
                    return (
                      <Card key={milestone.id}>
                        <CardContent className="flex items-center gap-4 p-4">
                          <div
                            className={`rounded-full p-2 ${
                              milestone.status === "achieved"
                                ? "bg-[var(--color-success)] text-[var(--color-success-fg)]"
                                : "bg-[var(--color-surface-alt)] text-[var(--color-fg-muted)]"
                            }`}
                          >
                            <StatusIcon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-[var(--color-fg)]">
                              {milestone.title}
                            </h4>
                            {milestone.description && (
                              <p className="text-xs text-[var(--color-fg-muted)] truncate">
                                {milestone.description}
                              </p>
                            )}
                            <div className="mt-1 flex gap-3 text-xs text-[var(--color-fg-subtle)]">
                              <span>{milestone.expectedAgeWeeks}w typical</span>
                              {milestone.correctedAgeWeeks != null && (
                                <span className="text-[var(--color-primary)]">
                                  {milestone.correctedAgeWeeks}w corrected
                                </span>
                              )}
                              {milestone.achievedDate && (
                                <span>
                                  Achieved {new Date(milestone.achievedDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                          {milestone.status !== "achieved" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAchieved(milestone.id)}
                              className="shrink-0"
                            >
                              <CheckCircle className="h-4 w-4 me-1" />
                              Done
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </AppShell>
  );
}