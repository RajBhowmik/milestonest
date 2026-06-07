import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/app/form-field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import * as api from "@/services/api";
import { BookOpen, Plus, FileText, Trash2 } from "lucide-react";

export default function BooksListPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [books, setBooks] = React.useState([]);
  const [children, setChildren] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newBook, setNewBook] = React.useState({ title: "", childId: "" });

  const loadData = React.useCallback(async () => {
    try {
      const [b, c] = await Promise.all([api.getBooks(), api.getChildren()]);
      setBooks(b);
      setChildren(c);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBook.childId || !newBook.title) {
      addToast("Title and child are required", "error");
      return;
    }
    try {
      const book = await api.createBook({
        childId: newBook.childId,
        title: newBook.title,
      });
      addToast("Book created!", "success");
      setCreateOpen(false);
      navigate(`/books/${book.id}`);
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      addToast("Book deleted", "success");
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  return (
    <AppShell>
      <PageHeader title="Photo Books" description="Your family's milestone photo books">
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New Book
        </Button>
      </PageHeader>

      {loading && <LoadingState count={3} />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && books.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No books yet"
          description="Create your first milestone photo book"
        >
          <Button onClick={() => setCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Create Book
          </Button>
        </EmptyState>
      )}

      {!loading && !error && books.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Card key={book.id} className="hover:shadow-[var(--shadow-md)] transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <Link to={`/books/${book.id}`} className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="rounded-[var(--radius-button)] bg-[var(--color-surface-alt)] p-2.5">
                        <BookOpen className="h-5 w-5 text-[var(--color-primary)]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[var(--color-fg)]">{book.title}</h3>
                        <p className="text-xs text-[var(--color-fg-muted)]">
                          {book.child?.name} · {book.year}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-4 text-xs text-[var(--color-fg-muted)]">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {book._count?.pages || 0} pages
                      </span>
                      <span className={`rounded-full px-2 py-0.5 ${
                        book.status === "published"
                          ? "bg-[var(--color-success)] text-[var(--color-success-fg)]"
                          : "bg-[var(--color-surface-alt)] text-[var(--color-fg-muted)]"
                      }`}>
                        {book.status}
                      </span>
                    </div>
                  </Link>
                  <button
                    onClick={() => handleDelete(book.id)}
                    className="rounded-[var(--radius-button)] p-2 text-[var(--color-fg-subtle)] hover:text-[var(--color-danger)] hover:bg-[var(--color-surface-alt)] transition-colors cursor-pointer"
                    aria-label={`Delete ${book.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Book</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <FormField label="Book Title" required>
              <Input
                placeholder="My Baby's First Year"
                value={newBook.title}
                onChange={(e) => setNewBook((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Child" required>
              <Select
                value={newBook.childId}
                onChange={(e) => setNewBook((p) => ({ ...p, childId: e.target.value }))}
                required
              >
                <option value="">Select a child</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </FormField>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Book</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}