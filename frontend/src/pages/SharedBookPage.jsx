import * as React from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import * as api from "@/services/api";
import { BookOpen, FileText } from "lucide-react";

const CHAPTER_NAMES = {
  1: "NICU Journey",
  2: "Growth & Milestones",
  3: "Looking Forward",
};

export default function SharedBookPage() {
  const { token } = useParams();
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    async function load() {
      try {
        const result = await api.getSharedBook(token);
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] p-8">
        <div className="mx-auto max-w-4xl">
          <LoadingState count={3} />
        </div>
      </div>
    );
  }

  if (error || !data?.book) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] p-8">
        <div className="mx-auto max-w-4xl">
          <ErrorState
            title="Book not available"
            message={error || "This share link may have expired or been revoked."}
          />
          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-[var(--color-primary)] hover:underline cursor-pointer">
              Go to MilestoNest
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { book } = data;

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Header */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4">
          <BookOpen className="h-6 w-6 text-[var(--color-primary)]" />
          <div>
            <h1 className="text-lg font-bold text-[var(--color-fg)]">{book.title}</h1>
            <p className="text-xs text-[var(--color-fg-muted)]">{book.child?.name}&apos;s Story</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {[1, 2, 3].map((chapter) => {
          const chapterPages = (book.pages || []).filter((p) => p.chapter === chapter);
          if (chapterPages.length === 0) return null;

          return (
            <div key={chapter} className="mb-10">
              <h2 className="mb-4 text-xl font-bold text-[var(--color-fg)]" style={{ fontFamily: "var(--font-heading)" }}>
                Chapter {chapter}: {CHAPTER_NAMES[chapter]}
              </h2>
              <div className="space-y-4">
                {chapterPages.map((page) => (
                  <Card key={page.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-alt)]">
                          <FileText className="h-4 w-4 text-[var(--color-fg-muted)]" />
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-[var(--color-fg)]">
                            {page.title || `Page ${page.pageNumber}`}
                          </h3>
                          <p className="text-xs text-[var(--color-fg-subtle)]">
                            {page.layout} · {page.photoIds?.length || 0} photos
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </main>

      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-6 text-center">
        <p className="text-xs text-[var(--color-fg-subtle)]">
          Shared via MilestoNest — milestone-aware photo books for NICU families
        </p>
      </footer>
    </div>
  );
}