import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { MetricCard } from "@/components/app/metric-card";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/services/api";
import {
  Baby,
  Camera,
  BookOpen,
  Plus,
  ArrowRight,
  Star,
  CalendarDays,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [children, setChildren] = React.useState([]);
  const [books, setBooks] = React.useState([]);
  const [photos, setPhotos] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    async function load() {
      try {
        const [c, b, p] = await Promise.all([
          api.getChildren(),
          api.getBooks(),
          api.getPhotos({}),
        ]);
        setChildren(c);
        setBooks(b);
        setPhotos(p);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalMilestones = children.reduce(
    (sum, c) => sum + (c._count?.milestones || 0),
    0
  );

  return (
    <AppShell>
      <PageHeader
        title={`Welcome back, ${user?.name || "friend"}`}
        description="Your family's milestone journey at a glance"
      >
        <Button onClick={() => navigate("/children/new")} className="gap-2">
          <Plus className="h-4 w-4" /> Add Child
        </Button>
      </PageHeader>

      {loading && <LoadingState count={4} />}
      {error && <ErrorState message={error} onRetry={() => window.location.reload()} />}

      {!loading && !error && (
        <>
          {/* Metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <MetricCard
              title="Children"
              value={children.length}
              icon={Baby}
              subtitle="Profiles created"
            />
            <MetricCard
              title="Photos"
              value={photos.length}
              icon={Camera}
              subtitle="Uploaded"
            />
            <MetricCard
              title="Books"
              value={books.length}
              icon={BookOpen}
              subtitle="In progress"
            />
            <MetricCard
              title="Milestones"
              value={totalMilestones}
              icon={Star}
              subtitle="Tracked"
            />
          </div>

          {/* Children list */}
          <div className="mb-8">
            <h2 className="mb-4 text-lg font-semibold text-[var(--color-fg)]">Your Children</h2>
            {children.length === 0 ? (
              <EmptyState
                icon={Baby}
                title="No children yet"
                description="Add your first child to start tracking milestones and building their photo book."
              >
                <Button onClick={() => navigate("/children/new")} className="gap-2">
                  <Plus className="h-4 w-4" /> Add Your Child
                </Button>
              </EmptyState>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {children.map((child) => (
                  <Link key={child.id} to={`/children/${child.id}`}>
                    <Card className="cursor-pointer hover:shadow-[var(--shadow-md)] transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-[var(--color-fg)]">
                              {child.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-1 text-sm text-[var(--color-fg-muted)]">
                              <CalendarDays className="h-3.5 w-3.5" />
                              Born {new Date(child.birthDate).toLocaleDateString()}
                            </div>
                            {child.nicuDays && (
                              <p className="mt-1 text-xs text-[var(--color-fg-subtle)]">
                                {child.nicuDays} days in NICU
                              </p>
                            )}
                          </div>
                          <div className="rounded-full bg-[var(--color-surface-alt)] p-2">
                            <Baby className="h-5 w-5 text-[var(--color-primary)]" />
                          </div>
                        </div>
                        <div className="mt-4 flex gap-4 text-xs text-[var(--color-fg-muted)]">
                          <span>{child._count?.milestones || 0} milestones</span>
                          <span>{child._count?.photos || 0} photos</span>
                          <span>{child._count?.books || 0} books</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent books */}
          {books.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[var(--color-fg)]">Recent Books</h2>
                <Link to="/books" className="text-sm text-[var(--color-primary)] hover:underline cursor-pointer flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {books.slice(0, 3).map((book) => (
                  <Link key={book.id} to={`/books/${book.id}`}>
                    <Card className="cursor-pointer hover:shadow-[var(--shadow-md)] transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="rounded-[var(--radius-button)] bg-[var(--color-surface-alt)] p-2.5">
                            <BookOpen className="h-5 w-5 text-[var(--color-primary)]" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-[var(--color-fg)]">{book.title}</h3>
                            <p className="text-xs text-[var(--color-fg-muted)]">
                              {book.child?.name} · {book._count?.pages || 0} pages · {book.status}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}