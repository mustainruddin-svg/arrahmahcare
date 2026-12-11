import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { createImpactAction } from "../actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function NewImpactPage() {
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
            Tambah Cerita & Dokumentasi Dampak
          </h1>
          <p className="text-xs text-text-muted">
            Pastikan dokumentasi penerima manfaat telah mendapatkan persetujuan (consent) yang layak.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft p-6 sm:p-8">
        <form action={createImpactAction} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Judul Cerita Dampak *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="Contoh: Beasiswa Santri Tahfizh Mengantar Ahmad Hafiz 30 Juz"
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Slug URL (opsional, otomatis dari judul)
              </label>
              <input
                type="text"
                name="slug"
                placeholder="beasiswa-santri-tahfizh-ahmad"
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky font-mono"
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
                placeholder="Contoh: Santri Yatim Makassar"
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Status Publikasi
              </label>
              <select
                name="status"
                defaultValue="PUBLISHED"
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
            defaultValue=""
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
              placeholder="Ringkasan 1-2 kalimat untuk pratinjau cerita..."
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
              placeholder="Tuliskan kisah nyata perubahan yang dirasakan penerima manfaat..."
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="consentVerified"
              defaultChecked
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
              <span>Simpan Cerita Dampak</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
