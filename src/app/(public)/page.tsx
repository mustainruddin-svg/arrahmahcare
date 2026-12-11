import Link from "next/link";
import { db } from "@/lib/db";
import { getGlobalImpactStats, getMultipleProgramsStats } from "@/server/donations/stats";
import { formatRupiah, formatNumber, formatDateWita } from "@/lib/format";
import { ProgramCard } from "@/components/program/ProgramCard";
import { HeroBackgroundSlider } from "@/components/home/HeroBackgroundSlider";
import {
  HeartHandshake,
  ShieldCheck,
  ArrowRight,
  MoonStar,
  Award,
  LifeBuoy,
  Calendar,
  Sparkles,
  Quote,
  ExternalLink,
} from "lucide-react";

export const revalidate = 60;

const CLUSTER_ICONS = [
  HeartHandshake,
  MoonStar,
  Award,
  LifeBuoy,
];

export default async function HomePage() {
  const [globalStats, featuredProgramsRaw, latestArticles, latestImpactStories, categories, orgSetting] =
    await Promise.all([
      getGlobalImpactStats(),
      db.program.findMany({
        where: { status: "PUBLISHED" },
        include: { category: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
        take: 6,
      }),
      db.article.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
      db.impactStory.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 2,
      }),
      db.category.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        take: 4,
      }),
      db.organizationSetting.findUnique({
        where: { id: "default" },
        select: {
          socialInstagram: true,
          socialYoutube: true,
          socialFacebook: true,
        },
      }),
    ]);

  const statsMap = await getMultipleProgramsStats(featuredProgramsRaw);

  const featuredPrograms = featuredProgramsRaw.map((p) => {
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
      locationLabel: p.locationLabel,
      beneficiaryDescription: p.beneficiaryDescription,
      isFeatured: p.isFeatured,
    };
  });

  return (
    <div className="space-y-12 sm:space-y-16 py-6 sm:py-10 pb-16">
      {/* ── 1. HERO DISCOVERY SECTION ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[32px] border border-border shadow-soft p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-brand-sky-soft px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-sky-dark">
                <Sparkles className="w-3.5 h-3.5 text-brand-gold-dark" />
                <span>Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-text-primary leading-[1.16]">
                Berbagi Kebaikan,{" "}
                <span className="text-brand-sky-dark">Nyata Dampaknya</span> Bagi Sesama.
              </h1>

              <p className="text-text-muted text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Platform kepedulian sosial, pendidikan, keagamaan, dan kemanusiaan Yayasan Ar-Rahmah Sulawesi. Dikelola tertib, transparan, dan terverifikasi.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/program"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-brand-sky-dark hover:bg-brand-sky-deep shadow-soft px-6 py-3.5 rounded-2xl transition-colors"
                >
                  <HeartHandshake className="w-4 h-4 text-brand-gold" />
                  <span>Pilih Program Donasi</span>
                </Link>
                <Link
                  href="/dampak"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-semibold text-text-primary bg-surface hover:bg-brand-sky-soft/60 border border-border px-6 py-3.5 rounded-2xl transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-brand-sky-dark" />
                  <span>Lihat Dampak Nyata</span>
                </Link>
              </div>
            </div>

            {/* Right Visual Card: 3s Photo Slider */}
            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-72 lg:h-80 w-full rounded-[24px] overflow-hidden border border-border bg-surface-subtle shadow-card">
                <HeroBackgroundSlider />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. 4 KLASTER PROGRAM (STYLE REFERENCE 4-TILE ROW) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat, idx) => {
            const Icon = CLUSTER_ICONS[idx % CLUSTER_ICONS.length];
            const isGold = idx === 2;
            return (
              <Link
                key={cat.id}
                href={`/program?kategori=${cat.slug}`}
                className="bg-white rounded-[22px] border border-border shadow-card hover:shadow-float hover:border-brand-sky/60 p-4 sm:p-5 flex flex-col items-center text-center gap-2.5 transition-all group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                    isGold
                      ? "bg-brand-gold-soft text-brand-gold-dark"
                      : "bg-brand-sky-soft text-brand-sky-dark"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-bold text-xs sm:text-sm text-text-primary group-hover:text-brand-sky-dark transition-colors leading-snug">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── 3. PROGRAM UNGGULAN (HORIZONTAL SNAP ON MOBILE, GRID ON DESKTOP) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary">
              Program Unggulan
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Pilih program kebaikan yang ingin Anda dukung hari ini
            </p>
          </div>
          <Link
            href="/program"
            className="text-xs sm:text-sm font-bold text-brand-sky-dark hover:underline flex items-center gap-1 flex-shrink-0"
          >
            <span>Lihat Semua ({globalStats.activeProgramsCount})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain no-scrollbar pb-2 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:overflow-visible">
          {featuredPrograms.map((p) => (
            <div key={p.id} className="w-[84%] sm:w-[62%] md:w-auto flex-shrink-0 snap-center">
              <ProgramCard program={p} />
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. TRANSPARANSI & CARA BERDONASI ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[28px] border border-border shadow-card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-border/70">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                3 Langkah Mudah Berbagi
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Cepat, transparan, dan terverifikasi pembukuan yayasan
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              <span>Pembukuan Terverifikasi</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6">
            <div className="bg-surface rounded-2xl p-5 border border-border/70 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-xl bg-brand-sky-soft text-brand-sky-dark font-extrabold text-sm items-center justify-center">
                1
              </span>
              <h3 className="font-bold text-sm text-text-primary">Pilih Program</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Pilih dari 12 program rutin, Ramadhan Rahmah, Qurban Berkah, atau respons bencana.
              </p>
            </div>

            <div className="bg-surface rounded-2xl p-5 border border-border/70 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-xl bg-brand-gold-soft text-brand-gold-dark font-extrabold text-sm items-center justify-center">
                2
              </span>
              <h3 className="font-bold text-sm text-text-primary">Pilih Paket &amp; Bayar</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Tentukan nominal paket atau infak fleksibel melalui QRIS resmi, BSI, atau Maybank Syariah.
              </p>
            </div>

            <div className="bg-surface rounded-2xl p-5 border border-border/70 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 font-extrabold text-sm items-center justify-center">
                3
              </span>
              <h3 className="font-bold text-sm text-text-primary">Pantau Penyaluran</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Dapatkan kuitansi digital resmi dan pantau laporan realisasi penyaluran publik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. CERITA DAMPAK & BERITA ── */}
      {(latestImpactStories.length > 0 || latestArticles.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {latestImpactStories.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                  Cerita Dampak
                </h2>
                <Link href="/dampak" className="text-xs font-bold text-brand-sky-dark hover:underline">
                  Semua Cerita &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {latestImpactStories.map((story) => (
                  <div
                    key={story.id}
                    className="bg-white p-5 rounded-[24px] border border-border shadow-card flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <span className="inline-block bg-brand-sky-soft text-brand-sky-dark text-[11px] font-bold px-2.5 py-1 rounded-full">
                        {story.beneficiaryLabel}
                      </span>
                      <h3 className="font-bold text-base text-text-primary">{story.title}</h3>
                      <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                        {story.summary}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-border/70 flex items-center justify-between text-[11px] text-text-muted">
                      <span>{formatDateWita(story.createdAt)}</span>
                      <Link href="/dampak" className="font-bold text-brand-sky-dark hover:underline">
                        Selengkapnya &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {latestArticles.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                  Kabar &amp; Berita Terkini
                </h2>
                <Link href="/berita" className="text-xs font-bold text-brand-sky-dark hover:underline">
                  Semua Berita &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {latestArticles.map((article) => (
                  <div
                    key={article.id}
                    className="bg-white rounded-[24px] border border-border shadow-card hover:shadow-float transition-shadow p-5 flex flex-col group"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted mb-2">
                      <Calendar className="w-3.5 h-3.5 text-brand-sky-dark" />
                      <span>{formatDateWita(article.publishedAt || article.createdAt)}</span>
                    </div>
                    <Link href={`/berita/${article.slug}`}>
                      <h3 className="font-bold text-sm sm:text-base text-text-primary group-hover:text-brand-sky-dark transition-colors line-clamp-2 mb-2">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-text-muted line-clamp-3 mb-4 flex-1">
                      {article.excerpt}
                    </p>
                    <Link
                      href={`/berita/${article.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-sky-dark hover:underline pt-3 border-t border-border/70"
                    >
                      <span>Baca Artikel</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── 6. KATA MEREKA (TESTIMONIALS) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary">
            Kata Mereka
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Cerita tulus dari para donatur, relawan, dan penerima manfaat program Ar-Rahmah Care
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote:
                "Alhamdulillah, penyaluran beasiswa dan paket pangan dari Ar-Rahmah Care selalu disertai dokumentasi nyata. Kami sebagai donatur merasa tenang dan percaya.",
              name: "Hamba Allah",
              role: "Donatur Rutin Makassar",
            },
            {
              quote:
                "Bantuan beasiswa yatim sangat membantu biaya sekolah adik-adik santri. Semoga para donatur diberi keberkahan rezeki dan kesehatan.",
              name: "Ustadz Pembina",
              role: "Pendamping Santri Yatim & Dhuafa",
            },
            {
              quote:
                "Program Jumat Berkah dan respon cepat kebencanaan bergerak sangat sigap di lapangan. InsyaAllah terus istiqamah menebar manfaat.",
              name: "Relawan Muda",
              role: "Komunitas Kampus Relawan",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[24px] border border-border shadow-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <Quote className="w-6 h-6 text-brand-sky/60" />
                <p className="text-xs sm:text-sm text-text-primary leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-border/70">
                <span className="font-bold text-xs text-text-primary block">{item.name}</span>
                <span className="text-[11px] text-text-muted">{item.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 7. SAKSIKAN PERJALANAN KAMI (OFFICIAL SOCIAL MEDIA) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-brand-sky-dark to-brand-sky-deep rounded-[32px] p-6 sm:p-10 text-white shadow-soft">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
                Akun Resmi Ar-Rahmah Care
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Saksikan Perjalanan Kami
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Ikuti dokumentasi harian penyaluran amanah, kabar santri, dan aksi kemanusiaan di kanal media sosial resmi kami.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={orgSetting?.socialInstagram || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-brand-sky-dark font-bold text-xs sm:text-sm hover:bg-brand-sky-soft transition-colors shadow-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Instagram</span>
              </a>
              <a
                href={orgSetting?.socialYoutube || "https://youtube.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/25 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>YouTube</span>
              </a>
              <a
                href={orgSetting?.socialFacebook || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/25 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
