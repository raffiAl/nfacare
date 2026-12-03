"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Loader2, Newspaper, PlusCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime } from "@/lib/format";
import { createPost, deleteRow, uploadAdminImage } from "@/lib/data";
import type { Post } from "@/lib/types";

export function AdminPosts({
  posts,
  busy,
  onChanged,
}: {
  posts: Post[];
  busy?: boolean;
  onChanged: () => void;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !content.trim()) {
      setError("Judul dan isi laporan wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      let coverUrl: string | null = null;
      if (file) {
        coverUrl = await uploadAdminImage(file, "posts");
      }
      await createPost({ title: title.trim(), content: content.trim(), coverUrl });
      toast({ description: "Berita / laporan berhasil diterbitkan." });
      setTitle("");
      setContent("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus berita ini?")) return;
    try {
      await deleteRow("posts", id);
      toast({ description: "Berita dihapus." });
      onChanged();
    } catch (err) {
      toast({ variant: "destructive", description: (err as Error).message });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <form
        onSubmit={handleSubmit}
        className="h-fit rounded-3xl border border-border/80 bg-card p-5 shadow-sm"
      >
        <h3 className="flex items-center gap-2 text-sm font-extrabold">
          <PlusCircle className="h-4 w-4 text-primary" />
          Terbitkan Berita / Laporan
        </h3>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs font-medium text-destructive"
          >
            {error}
          </p>
        )}

        <div className="mt-4 space-y-3.5">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Judul *</Label>
            <Input
              placeholder="Penyaluran Tahap 3 Selesai"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Isi Laporan *</Label>
            <Textarea
              rows={6}
              placeholder="Ceritakan kegiatan, jumlah penerima manfaat, dan sumber dananya…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={4000}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Gambar Sampul</Label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-3 py-5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {file ? (
                <>
                  <Newspaper className="h-4 w-4 text-primary" />
                  <span className="max-w-[180px] truncate font-semibold">
                    {file.name}
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" />
                  Unggah gambar sampul (opsional)
                </>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Menerbitkan…
              </>
            ) : (
              "Terbitkan Berita"
            )}
          </Button>
        </div>
      </form>

      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm">
        {posts.length === 0 && busy ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Belum ada berita dipublikasikan.
          </p>
        ) : (
          <ul className="max-h-[560px] divide-y divide-border/70 overflow-y-auto scroll-slim">
            {posts.map((post) => (
              <motion.li
                key={post.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start justify-between gap-4 p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug">{post.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {post.content}
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Terbit {formatDateTime(post.published_at)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(post.id)}
                  aria-label={`Hapus ${post.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
