import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { db } from "@/lib/db";
import { updateImpactAction } from "../../actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface EditImpactPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditImpactPage({ params }: EditImpactPageProps) {
  const { id } = await params;
  const story = await db.impactStory.findUnique({ where: { id } });

  if (!story) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/dampak"
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Edit Cerita Dampak: {story.title}
          </h1>
          <p className="text-xs text-text-muted">
            Perbarui cerita, foto dokumentasi, status consent, atau publikasi.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft p-6 sm:p-8">
        <form action={updateImpactAction} className="space-y-5">
          <input type="hidden" name="id" value={story.id} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Judul Cerita Dampak *
              </label>
              <input
                type="text"
                name="title"
                required
                defaultValue={story.title}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Slug URL (Read-only)
              </label>
              <input
                type="text"
                value={story.slug}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-slate-50 text-text-muted font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Label Penerima Manfaat *
              </label>
              <input
                type="text"
                name="beneficiaryLabel"
                required
                defaultValue={story.beneficiaryLabel}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Status Publikasi
              </label>
              <select
                name="status"
                defaultValue={story.status}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky bg-white"
              >
                <option value="DRAFT">DRAFT (Konsep)</option>
                <option value="PUBLISHED">PUBLISHED (Terbit)</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Foto Dokumentasi Dampak"
            name="coverImage"
            defaultValue={story.coverImage || ""}
            folder="impact"
          />

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Ringkasan Singkat *
            </label>
            <textarea
              name="summary"
              required
              rows={2}
              defaultValue={story.summary}
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Isi Lengkap Cerita Dampak *
            </label>
            <textarea
              name="body"
              required
              rows={6}
              defaultValue={story.body}
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="consentVerified"
              defaultChecked={story.consentVerified}
              className="w-4 h-4 rounded border-slate-300 text-brand-sky-dark focus:ring-brand-sky"
            />
            <span className="text-xs font-medium text-text-primary">
              Persetujuan (consent) penerima manfaat atau wali telah diverifikasi
            </span>
          </label>

          <div className="pt-2 flex justify-end gap-3">
            <Link
              href="/admin/dampak"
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
