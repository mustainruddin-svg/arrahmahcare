import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { db } from "@/lib/db";
import { updateArticleAction } from "../../actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const { id } = await params;
  const article = await db.article.findUnique({ where: { id } });

  if (!article) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/berita"
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Edit Artikel: {article.title}
          </h1>
          <p className="text-xs text-text-muted">
            Perbarui konten, foto cover, penulis, atau status publikasi artikel.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft p-6 sm:p-8">
        <form action={updateArticleAction} className="space-y-5">
          <input type="hidden" name="id" value={article.id} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Judul Artikel *
              </label>
              <input
                type="text"
                name="title"
                required
                defaultValue={article.title}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Slug URL (Read-only)
              </label>
              <input
                type="text"
                value={article.slug}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-slate-50 text-text-muted font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Nama Penulis
              </label>
              <input
                type="text"
                name="authorName"
                defaultValue={article.authorName || "Tim Ar-Rahmah Care"}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Status Publikasi
              </label>
              <select
                name="status"
                defaultValue={article.status}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky bg-white"
              >
                <option value="DRAFT">DRAFT (Konsep)</option>
                <option value="PUBLISHED">PUBLISHED (Terbit)</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Foto Cover Berita / Artikel"
            name="coverImage"
            defaultValue={article.coverImage || ""}
            folder="articles"
          />

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Ringkasan Singkat (Excerpt) *
            </label>
            <textarea
              name="excerpt"
              required
              rows={2}
              defaultValue={article.excerpt}
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Isi Artikel Lengkap *
            </label>
            <textarea
              name="body"
              required
              rows={8}
              defaultValue={article.body}
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Link
              href="/admin/berita"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white text-xs font-semibold shadow-xs transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
