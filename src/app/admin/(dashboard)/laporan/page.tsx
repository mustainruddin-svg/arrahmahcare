import Link from "next/link";
import { db } from "@/lib/db";
import { formatRupiah, formatDateWita } from "@/lib/format";
import { Download, Plus, Edit3, Trash2, FileText, Eye } from "lucide-react";
import { deleteReportAction } from "./actions";

export const revalidate = 0;

export default async function AdminReportsPage() {
  const reports = await db.report.findMany({
    orderBy: { periodEnd: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Laporan Keuangan & Publikasi
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Publikasikan ikhtisar keuangan semesteran atau tahunan untuk transparansi donatur.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/reports/export?type=donations"
            className="py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Ekspor Donasi CSV</span>
          </a>
          <a
            href="/api/reports/export?type=disbursements"
            className="py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Ekspor Penyaluran CSV</span>
          </a>
          <Link
            href="/admin/laporan/new"
            className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Laporan</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-text-muted font-semibold">
              <tr>
                <th className="py-3 px-4">Judul Dokumen</th>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4 text-right">Dana Terkumpul</th>
                <th className="py-3 px-4 text-right">Dana Disalurkan</th>
                <th className="py-3 px-4 text-center">Lampiran</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 font-semibold text-text-primary max-w-sm">
                    <span className="block truncate">{r.title}</span>
                    <span className="text-[11px] text-text-muted font-normal block truncate">
                      {r.summary}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
                    {formatDateWita(r.periodStart)} – {formatDateWita(r.periodEnd)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-brand-sky-dark whitespace-nowrap">
                    {formatRupiah(r.totalCollected)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-text-primary whitespace-nowrap">
                    {formatRupiah(r.totalDisbursed)}
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    {r.documentUrl ? (
                      <a
                        href={r.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-sky-dark hover:underline bg-brand-sky-soft/60 px-2.5 py-1 rounded-lg"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Dokumen</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        r.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/laporan/${r.id}/edit`}
                        className="p-1.5 rounded-lg border border-slate-200 text-brand-sky-dark hover:bg-brand-sky-soft/50"
                        title="Edit Laporan"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href="/laporan"
                        target="_blank"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                        title="Lihat Halaman Publik"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <form action={deleteReportAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <button
                          type="submit"
                          className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          title="Hapus Laporan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-text-muted">
                    Belum ada laporan keuangan. Klik &ldquo;Tambah Laporan&rdquo; untuk membuat yang pertama.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
