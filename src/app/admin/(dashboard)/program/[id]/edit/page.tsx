import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { updateProgramAction } from "../../actions";
import { ArrowLeft, Save } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface EditProgramPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProgramPage({ params }: EditProgramPageProps) {
  const { id } = await params;

  const [program, categories] = await Promise.all([
    db.program.findUnique({ where: { id } }),
    db.category.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  if (!program) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/program"
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Edit Program: {program.title}
          </h1>
          <p className="text-xs text-text-muted">
            Perbarui konten, target nominal, lokasi, foto dokumentasi, atau status publikasi program.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft p-6 sm:p-8">
        <form action={updateProgramAction} className="space-y-5">
          <input type="hidden" name="id" value={program.id} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Judul Program *
              </label>
              <input
                type="text"
                name="title"
                required
                defaultValue={program.title}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Slug URL (Read-only)
              </label>
              <input
                type="text"
                value={program.slug}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-slate-50 text-text-muted font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Kategori *
              </label>
              <select
                name="categoryId"
                required
                defaultValue={program.categoryId}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Target Nominal (Rp)
              </label>
              <input
                type="number"
                name="targetAmount"
                min={0}
                defaultValue={program.targetAmount}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Status Publikasi
              </label>
              <select
                name="status"
                defaultValue={program.status}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky bg-white"
              >
                <option value="DRAFT">DRAFT (Konsep)</option>
                <option value="PUBLISHED">PUBLISHED (Terbit &amp; Aktif)</option>
                <option value="PAUSED">PAUSED (Dijeda)</option>
                <option value="COMPLETED">COMPLETED (Selesai)</option>
                <option value="ARCHIVED">ARCHIVED (Diarsipkan)</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Foto Banner / Cover Program"
            name="coverImage"
            defaultValue={program.coverImage || ""}
            folder="programs"
          />

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Ringkasan Singkat (Summary) *
            </label>
            <textarea
              name="summary"
              required
              rows={2}
              defaultValue={program.summary}
              className="w-full px-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Deskripsi Lengkap Program (gunakan ### untuk subjudul) *
            </label>
            <textarea
              name="body"
              required
              rows={10}
              defaultValue={program.body}
              className="w-full px-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Sasaran / Penerima Manfaat
              </label>
              <textarea
                name="beneficiaryDescription"
                rows={2}
                defaultValue={program.beneficiaryDescription || ""}
                className="w-full px-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Ruang Lingkup Penyaluran / Alokasi Dana
              </label>
              <textarea
                name="usageOfFunds"
                rows={2}
                defaultValue={program.usageOfFunds || ""}
                className="w-full px-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Wilayah / Lokasi Pelaksanaan
            </label>
            <input
              type="text"
              name="locationLabel"
              defaultValue={program.locationLabel || ""}
              placeholder="Kosongkan jika lokasi menyusul"
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isFeatured"
              name="isFeatured"
              defaultChecked={program.isFeatured}
              className="rounded text-brand-sky-dark focus:ring-brand-sky"
            />
            <label htmlFor="isFeatured" className="text-xs font-semibold text-text-primary cursor-pointer">
              Tampilkan sebagai Program Unggulan di Beranda
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Link
              href="/admin/program"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-text-muted hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white text-xs font-bold shadow-soft flex items-center gap-1.5 transition-all"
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
