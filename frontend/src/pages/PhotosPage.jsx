import * as React from "react";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { ErrorState } from "@/components/app/error-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/app/form-field";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import * as api from "@/services/api";
import { Camera, Upload, Trash2, Sparkles, ImageIcon } from "lucide-react";

export default function PhotosPage() {
  const { addToast } = useToast();
  const [photos, setPhotos] = React.useState([]);
  const [children, setChildren] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [curating, setCurating] = React.useState(false);
  const [filterChild, setFilterChild] = React.useState("");
  const [uploadForm, setUploadForm] = React.useState({
    url: "",
    caption: "",
    childId: "",
    takenAt: "",
  });

  const loadData = React.useCallback(async () => {
    try {
      const params = {};
      if (filterChild) params.childId = filterChild;
      const [p, c] = await Promise.all([
        api.getPhotos(params),
        api.getChildren(),
      ]);
      setPhotos(p);
      setChildren(c);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterChild]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      await api.uploadPhoto({
        url: uploadForm.url,
        caption: uploadForm.caption || null,
        childId: uploadForm.childId || null,
        takenAt: uploadForm.takenAt || null,
      });
      addToast("Photo uploaded!", "success");
      setUploadOpen(false);
      setUploadForm({ url: "", caption: "", childId: "", takenAt: "" });
      loadData();
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deletePhoto(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      addToast("Photo deleted", "success");
    } catch (err) {
      addToast(err.message, "error");
    }
  };

  const handleCurate = async () => {
    if (!filterChild) {
      addToast("Select a child to curate photos for", "error");
      return;
    }
    setCurating(true);
    try {
      const result = await api.curatePhotos(filterChild);
      addToast(result.message || "Curation complete!", "success");
      loadData();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setCurating(false);
    }
  };

  return (
    <AppShell>
      <PageHeader title="Photos" description="Upload and manage your family photos">
        <Button variant="secondary" onClick={handleCurate} disabled={curating} className="gap-2">
          <Sparkles className="h-4 w-4" />
          {curating ? "Curating..." : "AI Curate"}
        </Button>
        <Button onClick={() => setUploadOpen(true)} className="gap-2">
          <Upload className="h-4 w-4" /> Upload Photo
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="mb-6 flex gap-3">
        <Select
          value={filterChild}
          onChange={(e) => setFilterChild(e.target.value)}
          className="max-w-xs"
        >
          <option value="">All children</option>
          {children.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </div>

      {loading && <LoadingState count={6} />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && photos.length === 0 && (
        <EmptyState
          icon={Camera}
          title="No photos yet"
          description="Upload your first photos to start building your photo book"
        >
          <Button onClick={() => setUploadOpen(true)} className="gap-2">
            <Upload className="h-4 w-4" /> Upload Photo
          </Button>
        </EmptyState>
      )}

      {!loading && !error && photos.length > 0 && (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <Card key={photo.id} className="group overflow-hidden">
              <div className="relative aspect-square bg-[var(--color-surface-alt)]">
                {photo.url.startsWith("data:") || photo.url.startsWith("http") ? (
                  <img
                    src={photo.url}
                    alt={photo.caption || "Photo"}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-[var(--color-fg-subtle)]" />
                  </div>
                )}
                {photo.selected && (
                  <div className="absolute top-2 end-2 rounded-full bg-[var(--color-primary)] p-1">
                    <Sparkles className="h-3 w-3 text-[var(--color-primary-fg)]" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex w-full items-center justify-between p-2">
                    <span className="text-xs text-white truncate">
                      {photo.caption || "No caption"}
                    </span>
                    <button
                      onClick={() => handleDelete(photo.id)}
                      className="rounded-full bg-black/50 p-1.5 text-white hover:bg-[var(--color-danger)] transition-colors cursor-pointer"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
              {photo.aiScore != null && (
                <CardContent className="p-2">
                  <div className="flex items-center gap-1 text-xs text-[var(--color-fg-muted)]">
                    <Sparkles className="h-3 w-3" />
                    AI Score: {Math.round(photo.aiScore * 100)}%
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Upload dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Photo</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            <FormField label="Photo URL" required helper="Enter a URL for the photo">
              <Input
                placeholder="https://example.com/photo.jpg"
                value={uploadForm.url}
                onChange={(e) => setUploadForm((p) => ({ ...p, url: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Caption">
              <Input
                placeholder="Describe this moment"
                value={uploadForm.caption}
                onChange={(e) => setUploadForm((p) => ({ ...p, caption: e.target.value }))}
              />
            </FormField>
            <FormField label="Child">
              <Select
                value={uploadForm.childId}
                onChange={(e) => setUploadForm((p) => ({ ...p, childId: e.target.value }))}
              >
                <option value="">Select a child</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Date Taken">
              <Input
                type="date"
                value={uploadForm.takenAt}
                onChange={(e) => setUploadForm((p) => ({ ...p, takenAt: e.target.value }))}
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setUploadOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Upload</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}