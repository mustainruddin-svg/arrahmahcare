import { Suspense } from "react";
import { db } from "@/lib/db";
import { getMultipleProgramsStats } from "@/server/donations/stats";
import { ProgramCatalogClient } from "@/components/program/ProgramCatalogClient";
import { Sparkles } from "lucide-react";

export const revalidate = 60;

export default async function ProgramListPage() {
  const [categories, programsRaw] = await Promise.all([
    db.category.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    db.program.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const statsMap = await getMultipleProgramsStats(programsRaw);

  const programs = programsRaw.map((p) => {
    const stats = statsMap.get(p.id) || {
      collectedAmount: 0,
      progressPercent: 0,
    };
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      coverImage: p.coverImage,
      targetAmount: p.targetAmount,
      collectedAmount: stats.collectedAmount,
      progressPercent: stats.progressPercent,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      locationLabel: p.locationLabel,
      isFeatured: p.isFeatured,
    };
  });

  return (
    <div className="py-12 sm:py-16 space-y-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1 text-xs font-bold text-brand-sky-dark uppercase tracking-wider bg-brand-sky-soft px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Katalog Program Kebaikan</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
            Daftar Program Penyaluran
          </h1>
          <p className="text-text-muted text-sm leading-relaxed">
            Pilih program yang ingin Anda dukung. Seluruh donasi dicatat secara transparan dan diverifikasi oleh sistem akuntansi lembaga.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          }
        >
          <ProgramCatalogClient programs={programs} categories={categories} />
        </Suspense>
      </div>
    </div>
  );
}
