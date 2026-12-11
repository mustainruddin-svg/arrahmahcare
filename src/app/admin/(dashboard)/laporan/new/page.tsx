import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { createReportAction } from "../actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function NewReportPage() {
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/laporan"
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Tambah Laporan Keuangan Baru
          </h1>
          <p className="text-xs text-text-muted">
            Unggah dokumen PDF atau foto ikhtisar laporan untuk transparansi publik.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft p-6 sm:p-8">
        <form action={createReportAction} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Judul Laporan *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="Contoh: Laporan Keuangan Semester I 2026"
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
                placeholder="laporan-keuangan-semester-1-2026"
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Tanggal Mulai Periode *
              </label>
              <input
                type="date"
                name="periodStart"
                required
                defaultValue={today}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Tanggal Akhir Periode *
              </label>
              <input
                type="date"
                name="periodEnd"
                required
                defaultValue={today}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Total Dana Terkumpul (Rp)
              </label>
              <input
                type="number"
                name="totalCollected"
                min={0}
                defaultValue={0}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Total Dana Disalurkan (Rp)
              </label>
              <input
                type="number"
                name="totalDisbursed"
                min={0}
                defaultValue={0}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
          </div>

          <ImageUploadField
            label="Dokumen Laporan (PDF atau Gambar Bukti)"
            name="documentUrl"
            defaultValue=""
            folder="reports"
            allowDocument
          />

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Ringkasan Laporan *
            </label>
            <textarea
              name="summary"
              required
              rows={3}
              placeholder="Ringkasan realisasi penerimaan dan penyaluran pada periode ini..."
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Link
              href="/admin/laporan"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white text-xs font-semibold shadow-xs transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Laporan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
