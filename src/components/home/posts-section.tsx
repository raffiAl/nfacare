"use client";

import { motion } from "framer-motion";
import { Newspaper } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/types";

export function PostsSection({ posts }: { posts: Post[] }) {
  return (
    <section id="berita" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-5">
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <Newspaper className="h-5 w-5 text-primary" />
            Berita &amp; Laporan Kegiatan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Dokumentasi penyaluran dana dan laporan berkala dari pengelola.
          </p>
        </div>

        {posts.length === 0 ? (
          <p className="rounded-3xl border border-border/80 bg-card p-8 text-center text-sm text-muted-foreground">
            Belum ada laporan kegiatan yang dipublikasikan.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                {post.cover_image_url && (
                  <img
                    src={post.cover_image_url}
                    alt={`Sampul: ${post.title}`}
                    className="h-44 w-full border-b border-border/70 object-cover"
                    loading="lazy"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {formatDate(post.published_at)}
                  </p>
                  <h3 className="mt-1.5 text-[15px] font-bold leading-snug">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-4 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
                    {post.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
