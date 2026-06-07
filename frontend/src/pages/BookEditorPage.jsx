import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import { EmptyState } from "@/components/app/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/app/form-field";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import * as api from "@/services/api";
import {
  Plus,
  Share2,
  RefreshCw,
  Sparkles,
  FileText,
  Trash2,
  Copy,
  Link as LinkIcon,
  ExternalLink,
} from "lucide-react";

const LAYOUTS = [
  { value: "single-photo", label: "Single Photo" },
  { value: "two-photo-grid", label: "Two Photo Grid" },
  { value: "photo-with-text", label: "Photo with Text" },
  { value: "three-photo-collage", label: "Three Photo Collage" },
  { value: "chapter-cover", label: "Chapter Cover" },
  { value: "full-bleed", label: "Full Bleed" },
];

const CHAPTER_NAMES = {
  1: "NICU Journey",
  2: "Growth & Milestones",
  3: "Looking Forward",
};

export default function BookEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [book, setBook] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [addPageOpen, setAddPageOpen] = React.useState(false);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shares, setShares] = React.useState([]);
  const [newPage, setNewPage] = React.useState({ chapter: "1", layout: "single-photo", title: "" });
  const [shareLabel, setShareLabel] = React.useState("");

  const loadBook = React.useCallback(async () => {
    try {
      const data = await api.getBook(id);
      setBook(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    loadBook();
  }, [loadBook]);

  const handleAddPage = async (e) => {
    e.preventDefault();
    try {
      await api.createPage(id, {
        chapter: parseInt(newPage.chapter, 10),
        layout: newPage.layout,
        title: newPage.title || null,
      });
      addToast("Page added!", "success");
      setAddPageOpen(false);
      setNewPage({ chapter: "1", layout: "single-photo", title: "" });
      loadBook();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleDeletePage = async (pageId) => {
    try {
      await api.deletePage(pageId);
      addToast("Page removed", "success");
      loadBook();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleReorder = async () => {
    try {
      const newBook = await api.reorderBook(id);
      addToast("New annual edition created!", "success");
      navigate(`/books/${newBook.id}`);
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleSuggestLayout = async () => {
    try {
      const result = await api.suggestLayout(id);
      addToast(result.message || "Layout suggestions ready!", "success");
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleShare = async () => {
    try {
      const link = await api.createShareLink(id, { label: shareLabel || "Shared link" });
      const url = `${window.location.origin}/shared/${link.token}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      addToast("Share link created and copied!", "success");
      setShareLabel("");
      loadShares();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const loadShares = async () => {
    try {
      const data = await api.getShareLinks(id);
      setShares(data);
    } catch {
      // Non-critical
    }
  };

  const handleOpenShareDialog = () => {
    setShareOpen(true);
    loadShares();
  };

  const handleRevokeShare = async (shareId) => {
    try {
      await api.revokeShareLink(shareId);
      addToast("Share link revoked", "success");
      loadShares();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  if (loading) {
    return (
      <AppShell>
        <LoadingState count={4} />
      </AppShell>
    );
  }

  if (error || !book) {
    return (
      <AppShell>
        <ErrorState message={error || "Book not found"} onRetry={loadBook} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        title={book.title}
        description={`${book.child?.name}'s photo book · ${book.pages?.length || 0} pages · v${book.version}`}
      >
        <Button variant="secondary" onClick={handleSuggestLayout} className="gap-2">
          <Sparkles className="h-4 w-4" /> AI Layout
        </Button>
        <Button variant="secondary" onClick={handleOpenShareDialog} className="gap-2">
          <Share2 className="h-4 w-4" /> Share
        </Button>
        <Button variant="secondary" onClick={handleReorder} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Annual Update
        </Button>
        <Button onClick={() => setAddPageOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Page
        </Button>
      </PageHeader>

      {/* Pages by chapter */}
      <Tabs defaultValue="1">
        <TabsList className="mb-4">
          {[1, 2, 3].map((ch) => (
            <TabsTrigger key={ch} value={String(ch)}>
              {CHAPTER_NAMES[ch]}
            </TabsTrigger>
          ))}
        </TabsList>

        {[1, 2, 3].map((chapter) => {
          const chapterPages = (book.pages || []).filter((p) => p.chapter === chapter);
          return (
            <TabsContent key={chapter} value={String(chapter)}>
              {chapterPages.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title={`No pages in ${CHAPTER_NAMES[chapter]}`}
                  description="Add pages to this chapter to build your story"
                >
                  <Button
                    onClick={() => {
                      setNewPage((p) => ({ ...p, chapter: String(chapter) }));
                      setAddPageOpen(true);
                    }}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" /> Add Page
                  </Button>
                </EmptyState>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {chapterPages.map((page) => (
                    <Card key={page.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-surface-alt)] text-xs font-medium text-[var(--color-fg-muted)]">
                                {page.pageNumber}
                              </span>
                              <h4 className="text-sm font-medium text-[var(--color-fg)]">
                                {page.title || `Page ${page.pageNumber}`}
                              </h4>
                            </div>
                            <p className="mt-1 text-xs text-[var(--color-fg-subtle)]">
                              Layout: {page.layout} · {page.photoIds?.length || 0} photos
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeletePage(page.id)}
                            className="rounded-[var(--radius-button)] p-1.5 text-[var(--color-fg-subtle)] hover:text-[var(--color-danger)] hover:bg-[var(--color-surface-alt)] transition-colors cursor-pointer"
                            aria-label={`Delete page ${page.pageNumber}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      {/* Add Page Dialog */}
      <Dialog open={addPageOpen} onOpenChange={setAddPageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Page</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddPage} className="space-y-4">
            <FormField label="Chapter">
              <Select
                value={newPage.chapter}
                onChange={(e) => setNewPage((p) => ({ ...p, chapter: e.target.value }))}
              >
                {[1, 2, 3].map((ch) => (
                  <option key={ch} value={ch}>{CHAPTER_NAMES[ch]}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Layout">
              <Select
                value={newPage.layout}
                onChange={(e) => setNewPage((p) => ({ ...p, layout: e.target.value }))}
              >
                {LAYOUTS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Page Title">
              <Input
                placeholder="Optional page title"
                value={newPage.title}
                onChange={(e) => setNewPage((p) => ({ ...p, title: e.target.value }))}
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setAddPageOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Page</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share This Book</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Label (e.g., Grandma, Dr. Smith)"
                value={shareLabel}
                onChange={(e) => setShareLabel(e.target.value)}
              />
              <Button onClick={handleShare} className="gap-2 shrink-0">
                <LinkIcon className="h-4 w-4" /> Create Link
              </Button>
            </div>

            {shares.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-[var(--color-fg)]">Active Links</h4>
                {shares.filter((s) => s.active).map((share) => (
                  <div
                    key={share.id}
                    className="flex items-center justify-between rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-2"
                  >
                    <div>
                      <p className="text-sm text-[var(--color-fg)]">{share.label || "Shared link"}</p>
                      <p className="text-xs text-[var(--color-fg-subtle)]">
                        Created {new Date(share.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/shared/${share.token}`;
                          navigator.clipboard.writeText(url);
                          addToast("Link copied!", "success");
                        }}
                        className="rounded-[var(--radius-button)] p-1.5 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors cursor-pointer"
                        aria-label="Copy link"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleRevokeShare(share.id)}
                        className="rounded-[var(--radius-button)] p-1.5 text-[var(--color-fg-muted)] hover:text-[var(--color-danger)] transition-colors cursor-pointer"
                        aria-label="Revoke link"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}