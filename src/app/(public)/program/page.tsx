import { Suspense } from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getMultipleProgramsStats } from "@/server/donations/stats";
import { ProgramCatalogClient } from "@/components/program/ProgramCatalogClient";
import { Sparkles, HeartHandshake, BookOpen, MoonStar, LifeBuoy, ShieldCheck } from "lucide-react";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Program Sosial dan Kemanusiaan",
  description:
    "Kenali program sosial, pendidikan, keagamaan, dan kemanusiaan Ar Rahmah Care. Mari bergerak bersama menghadirkan manfaat bagi masyarakat.",
};

const PROGRAM_PILLARS = [
  {
    title: "Rutin & Pemberdayaan",
    desc: "Jumat Berkah, Beasiswa Yatim & Duafa, Bantuan Kelompok Usaha Kecil, Dunia Islam, dan Kampus Relawan.",
    icon: HeartHandshake,
  },
  {
    title: "Ramadhan Rahmah",
    desc: "Berbagi Buka Puasa, Bingkisan Keluarga Dhuafa, Kado Lebaran Anak Yatim, dan Layanan I'tikaf.",
    icon: MoonStar,
  },
  {
    title: "Qurban Berkah",
    desc: "Qurban syar'i standar ASUH (Sapi Utuh, Kambing, Patungan 1/7 Sapi, dan Tabungan Qurban).",
    icon: BookOpen,
  },
  {
    title: "Insidental & Respons Cepat",
    desc: "Tanggap Bencana maksimal 24 jam pasca-kejadian dan Bantuan Biaya Pengobatan Dhuafa.",
    icon: LifeBuoy,
  },
];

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
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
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
      beneficiaryDescription: p.beneficiaryDescription,
      isFeatured: p.isFeatured,
    };
  });

  return (
    <div className="py-12 sm:py-16 space-y-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Narasi Utama */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-sky-dark uppercase tracking-wider bg-brand-sky-soft px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
            Program Ar Rahmah Care
          </h1>
          <p className="text-text-muted text-sm sm:text-base leading-relaxed">
            Ar Rahmah Care merupakan gerakan sosial dan kemanusiaan Yayasan Ar-Rahmah yang menghubungkan donatur, relawan, mitra, dan penerima manfaat melalui kegiatan kepedulian sosial, pendidikan, keagamaan, dan kemanusiaan yang terencana, amanah, dan dapat dipertanggungjawabkan.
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

        {/* 4 Pilar & Prinsip Pelaksanaan */}
        <section className="mt-16 pt-12 border-t border-border/70 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-serif text-2xl font-bold text-text-primary">
              Empat Pilar &amp; Prinsip Pelaksanaan
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Setiap program diarahkan agar tepat sasaran berdasarkan verifikasi kebutuhan, transparan dalam pencatatan, serta menjaga martabat penerima manfaat.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROGRAM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white rounded-2xl border border-border/80 p-5 space-y-2.5 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-sky-soft text-brand-sky-dark flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-text-primary">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-text-muted leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-surface-subtle rounded-2xl border border-border/80 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-xs sm:text-sm text-text-muted leading-relaxed">
              <strong className="text-text-primary">Prinsip Pelaksanaan:</strong> Amanah dan bertanggung jawab · Tepat sasaran berdasarkan verifikasi kebutuhan · Transparan dalam pencatatan dana dan penyaluran · Memperhatikan ketentuan syariah dan peraturan yang berlaku · Menjaga martabat, privasi, dan keselamatan penerima manfaat.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
