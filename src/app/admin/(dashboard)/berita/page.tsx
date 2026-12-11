import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateWita } from "@/lib/format";
import { Eye, Plus, Edit3, Trash2, ImageIcon } from "lucide-react";
import { deleteArticleAction } from "./actions";

export const revalidate = 0;

export default async function AdminNewsPage() {
  const articles = await db.article.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Manajemen Berita & Artikel
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Publikasikan artikel edukasi dan liputan kegiatan aksi sosial santri.
          </p>
        </div>
        <Link
          href="/admin/berita/new"
          className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white text-xs font-semibold shadow-xs transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Berita Baru</span>
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-text-muted font-semibold">
              <tr>
                <th className="py-3 px-4">Cover</th>
                <th className="py-3 px-4">Judul Artikel</th>
                <th className="py-3 px-4">Penulis</th>
                <th className="py-3 px-4">Tanggal Terbit</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {a.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.coverImage}
                        alt={a.title}
                        className="w-12 h-10 object-cover rounded-lg border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-text-primary max-w-md">
                    <span className="block truncate">{a.title}</span>
                    <span className="text-[11px] text-text-muted font-normal block truncate">
                      /{a.slug}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
                    {a.authorName}
                  </td>
                  <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
                    {formatDateWita(a.publishedAt || a.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        a.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/berita/${a.id}/edit`}
                        className="p-1.5 rounded-lg border border-slate-200 text-brand-sky-dark hover:bg-brand-sky-soft/50"
                        title="Edit Artikel"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/berita/${a.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                        title="Buka Artikel Publik"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <form action={deleteArticleAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <button
                          type="submit"
                          className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          title="Hapus Artikel"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {articles.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-text-muted">
                    Belum ada artikel berita. Klik &ldquo;Tulis Berita Baru&rdquo; untuk membuat yang pertama.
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
