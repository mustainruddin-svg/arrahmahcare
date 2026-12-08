import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getProgramStats } from "@/server/donations/stats";
import { formatRupiah, formatDateWita, maskDonorName } from "@/lib/format";
import { ProgramProgress } from "@/components/program/ProgramProgress";
import { ProgramBodyRenderer } from "@/components/program/ProgramBodyRenderer";
import { ShareProgramButton } from "@/components/program/ShareProgramButton";
import {
  HeartHandshake,
  ShieldCheck,
  MapPin,
  Calendar,
  ArrowLeft,
  MessageCircle,
  CheckCircle2,
  Bookmark,
} from "lucide-react";

export const revalidate = 60;

export async function generateStaticParams() {
  const programs = await db.program.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return programs.map((p) => ({ slug: p.slug }));
}

interface ProgramDetailProps {
  params: Promise<{ slug: string }>;
}

function getProgramCta(slug: string): {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
} {
  switch (slug) {
    case "infaq-jumat-berkah-makanan-bergizi":
      return {
        primaryLabel: "Dukung Sekarang",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Gabung Relawan Penyaluran",
        secondaryHref: "/kontak",
      };
    case "infaq-beasiswa-yatim-duafa":
      return {
        primaryLabel: "Dukung Beasiswa",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Info & Usulan Penerima",
        secondaryHref: "/kontak",
      };
    case "bantuan-kelompok-usaha-kecil":
      return {
        primaryLabel: "Dukung Usaha Kecil",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Usulkan Kelompok Binaan",
        secondaryHref: "/kontak",
      };
    case "infaq-kemanusiaan-dunia-islam":
      return {
        primaryLabel: "Salurkan Infaq Kemanusiaan",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Info Penyaluran Mitra",
        secondaryHref: "/kontak",
      };
    case "program-kampus-relawan":
      return {
        primaryLabel: "Dukung Kampus Relawan",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Daftar Relawan SPARK",
        secondaryHref: "/kontak",
      };
    case "ramadhan-berbagi-buka-puasa":
    case "ramadhan-bingkisan-keluarga-dhuafa":
    case "ramadhan-kado-lebaran-anak-yatim":
      return {
        primaryLabel: "Dukung Program Ramadhan",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Lihat Program Ramadhan Lain",
        secondaryHref: "/program?kategori=ramadhan-rahmah",
      };
    case "ramadhan-program-itikaf":
      return {
        primaryLabel: "Dukung Layanan I'tikaf",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Info Lokasi Masjid Binaan",
        secondaryHref: "/kontak",
      };
    case "qurban-berkah":
      return {
        primaryLabel: "Pilih Paket Qurban",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Konsultasi Qurban & Tabungan",
        secondaryHref: "/kontak",
      };
    case "tanggap-bencana-penanggulangan-bencana":
      return {
        primaryLabel: "Salurkan Bantuan Bencana",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Lapor Kejadian / Relawan",
        secondaryHref: "/kontak",
      };
    case "bantuan-biaya-pengobatan-dhuafa":
      return {
        primaryLabel: "Dukung Pengobatan Duafa",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Ajukan Asesmen Pasien",
        secondaryHref: "/kontak",
      };
    default:
      return {
        primaryLabel: "Dukung Program",
        primaryHref: `/donasi/${slug}`,
        secondaryLabel: "Hubungi Pengelola",
        secondaryHref: "/kontak",
      };
  }
}

function getInitials(name: string | null, isAnonymous: boolean): string {
  if (isAnonymous || !name) return "HA";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const AVATAR_TONES = [
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-700",
  "bg-brand-sky-soft text-brand-sky-dark",
];

export async function generateMetadata({ params }: ProgramDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await db.program.findUnique({
    where: { slug },
    select: { title: true, summary: true, coverImage: true },
  });

  if (!program) {
    return { title: "Program Tidak Ditemukan" };
  }

  const ogImage = program.coverImage || "/brand/og-thumbnail.jpg";

  return {
    title: `${program.title} — Ar Rahmah Care`,
    description: program.summary,
    openGraph: {
      title: `${program.title} — Ar Rahmah Care`,
      description: program.summary,
      images: [{ url: ogImage, width: 1200, height: 630, alt: program.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${program.title} — Ar Rahmah Care`,
      description: program.summary,
      images: [ogImage],
    },
  };
}

export default async function ProgramDetailPage({ params }: ProgramDetailProps) {
  const { slug } = await params;

  const program = await db.program.findUnique({
    where: { slug },
    include: {
      category: true,
      updates: {
        orderBy: { publishedAt: "desc" },
      },
      disbursements: {
        where: { status: "POSTED" },
        orderBy: { postedAt: "desc" },
      },
      donations: {
        where: { status: "PAID" },
        orderBy: { paidAt: "desc" },
        take: 10,
      },
    },
  });

  if (!program) {
    notFound();
  }

  const stats = await getProgramStats(program.id, program.targetAmount);
  const cta = getProgramCta(program.slug);
  const isTargetSet = program.targetAmount > 0;

  return (
    <div className="py-5 sm:py-10 pb-28 lg:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Main Mobile-App Card Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-[30px] border border-border shadow-card p-3 sm:p-5 space-y-5">
              {/* Hero Media with Top Floating Back & Share */}
              <div className="relative aspect-[16/10] sm:h-[360px] w-full rounded-[22px] overflow-hidden bg-surface-subtle">
                {program.coverImage ? (
                  <Image
                    src={program.coverImage}
                    alt={program.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">
                    🤲
                  </div>
                )}

                <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                  <Link
                    href="/program"
                    aria-label="Kembali ke katalog program"
                    className="w-10 h-10 rounded-2xl bg-white/95 border border-border shadow-xs flex items-center justify-center text-text-primary hover:text-brand-sky-dark transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                  <ShareProgramButton title={program.title} />
                </div>
              </div>

              {/* Title + Bookmark Icon + Verified Organizer */}
              <div className="px-1.5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span className="inline-block bg-brand-sky-soft text-brand-sky-dark text-[11px] font-bold px-3 py-1 rounded-full">
                      {program.category.name}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary leading-tight">
                      {program.title}
                    </h1>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-brand-sky-soft/70 text-brand-sky-dark flex items-center justify-center flex-shrink-0 mt-1">
                    <Bookmark className="w-4 h-4 fill-brand-sky-soft" />
                  </div>
                </div>

                {/* Organizer & Location/Schedule Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted pb-4 border-b border-border/70">
                  <div className="flex items-center gap-1.5">
                    <span>Dikelola oleh</span>
                    <strong className="text-brand-gold-dark font-bold">
                      Yayasan Ar-Rahmah Sulawesi
                    </strong>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 bg-surface px-2.5 py-1 rounded-full border border-border text-[11px] font-medium">
                      <MapPin className="w-3 h-3 text-amber-500" />
                      <span>{program.locationLabel || "Lokasi menyusul"}</span>
                    </span>
                    {program.startsAt && (
                      <span className="inline-flex items-center gap-1 bg-surface px-2.5 py-1 rounded-full border border-border text-[11px] font-medium">
                        <Calendar className="w-3 h-3 text-brand-sky-dark" />
                        <span>{formatDateWita(program.startsAt)}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar Row (Screen 2 Style) */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <span className="text-lg sm:text-xl font-extrabold text-brand-sky-dark">
                        {formatRupiah(stats.collectedAmount)}
                      </span>{" "}
                      <span className="text-xs text-text-muted">
                        {isTargetSet
                          ? `dari ${formatRupiah(program.targetAmount)} terkumpul`
                          : "terkumpul (kebutuhan terbuka)"}
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-text-primary">
                      {isTargetSet ? `${stats.progressPercent}%` : "Aktif"}
                    </span>
                  </div>
                  <ProgramProgress
                    showLabel={false}
                    percentage={isTargetSet ? stats.progressPercent : stats.collectedAmount > 0 ? 100 : 14}
                  />
                </div>

                {/* Participants Avatar Stack (Screen 2 Style) */}
                <div className="pt-2 flex items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-text-primary block">
                      Partisipan &amp; Donatur
                    </span>
                    <div className="flex items-center -space-x-2">
                      {program.donations.length > 0 ? (
                        <>
                          {program.donations.slice(0, 3).map((don, idx) => (
                            <span
                              key={don.id}
                              className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-extrabold ${
                                AVATAR_TONES[idx % AVATAR_TONES.length]
                              }`}
                            >
                              {getInitials(don.donorName, don.isAnonymous)}
                            </span>
                          ))}
                          <span className="w-8 h-8 rounded-full border-2 border-white bg-brand-sky text-white flex items-center justify-center text-[10px] font-extrabold">
                            {stats.donationsCount}+
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-text-muted">
                          Jadilah donatur pertama untuk program ini
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={cta.secondaryHref}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-sky-dark bg-brand-sky-soft/70 hover:bg-brand-sky-soft px-3.5 py-2 rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{cta.secondaryLabel}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Description & Scope Card */}
            <div className="bg-white rounded-[28px] border border-border shadow-card p-6 sm:p-8 space-y-6">
              <div className="space-y-2 pb-4 border-b border-border/70">
                <h2 className="text-lg font-extrabold text-text-primary">
                  Deskripsi Program
                </h2>
                <p className="text-sm text-text-muted leading-relaxed">
                  {program.summary}
                </p>
              </div>

              <ProgramBodyRenderer body={program.body} />

              {(program.beneficiaryDescription || program.usageOfFunds) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-border/70">
                  {program.beneficiaryDescription && (
                    <div className="bg-surface p-4 rounded-2xl border border-border">
                      <span className="text-[11px] font-bold text-brand-sky-dark uppercase tracking-wider block mb-1">
                        Sasaran Penerima Manfaat
                      </span>
                      <p className="text-xs text-text-primary leading-relaxed">
                        {program.beneficiaryDescription}
                      </p>
                    </div>
                  )}
                  {program.usageOfFunds && (
                    <div className="bg-surface p-4 rounded-2xl border border-border">
                      <span className="text-[11px] font-bold text-brand-sky-dark uppercase tracking-wider block mb-1">
                        Alokasi &amp; Ruang Lingkup
                      </span>
                      <p className="text-xs text-text-primary leading-relaxed">
                        {program.usageOfFunds}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Program Updates */}
            {program.updates.length > 0 && (
              <div className="bg-white rounded-[28px] border border-border shadow-card p-6 sm:p-8 space-y-5">
                <h2 className="text-lg font-extrabold text-text-primary pb-3 border-b border-border/70">
                  Kabar Terbaru &amp; Penyaluran
                </h2>
                <div className="space-y-5">
                  {program.updates.map((update) => (
                    <div key={update.id} className="relative pl-5 border-l-2 border-brand-sky space-y-1">
                      <div className="text-[11px] font-semibold text-brand-sky-dark">
                        {formatDateWita(update.publishedAt)}
                      </div>
                      <h3 className="font-bold text-sm sm:text-base text-text-primary">{update.title}</h3>
                      <p className="text-xs sm:text-sm text-text-muted leading-relaxed whitespace-pre-line">
                        {update.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Verified Donors */}
            {program.donations.length > 0 && (
              <div className="bg-white rounded-[28px] border border-border shadow-card p-6 sm:p-8 space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-border/70">
                  <h2 className="text-lg font-extrabold text-text-primary">
                    Donatur Terkini
                  </h2>
                  <span className="text-xs text-text-muted">
                    {stats.donationsCount} donasi sah
                  </span>
                </div>
                <div className="divide-y divide-border/60">
                  {program.donations.map((don) => (
                    <div key={don.id} className="py-3 flex justify-between items-start gap-4">
                      <div>
                        <span className="font-bold text-sm text-text-primary block">
                          {maskDonorName(don.donorName, don.isAnonymous)}
                        </span>
                        {don.message && (
                          <p className="text-xs text-text-muted italic mt-0.5">
                            &ldquo;{don.message}&rdquo;
                          </p>
                        )}
                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                          {formatDateWita(don.paidAt || don.createdAt)}
                        </span>
                      </div>
                      <span className="font-extrabold text-sm text-brand-sky-dark flex-shrink-0">
                        {formatRupiah(don.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Column (Desktop) */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-[28px] border border-border shadow-float p-6 space-y-5">
              <div className="space-y-1">
                <span className="text-xs font-medium text-text-muted block">Dana Terkumpul</span>
                <span className="text-3xl font-extrabold text-brand-sky-dark block">
                  {formatRupiah(stats.collectedAmount)}
                </span>
                <span className="text-xs text-text-muted block">
                  {isTargetSet
                    ? `dari target ${formatRupiah(program.targetAmount)}`
                    : "Target anggaran fleksibel / bertahap"}
                </span>
              </div>

              <ProgramProgress
                showLabel={false}
                percentage={isTargetSet ? stats.progressPercent : stats.collectedAmount > 0 ? 100 : 14}
              />

              <div className="pt-2 border-t border-border/70 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Donatur Terverifikasi</span>
                  <span className="font-bold text-text-primary">{stats.donationsCount} Orang</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Telah Disalurkan</span>
                  <span className="font-bold text-text-primary">{formatRupiah(stats.disbursedAmount)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Wilayah</span>
                  <span className="font-semibold text-text-primary">
                    {program.locationLabel || "Menyusul"}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Link
                  href={cta.primaryHref}
                  className="w-full py-4 rounded-2xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white font-bold text-sm shadow-float transition-colors flex items-center justify-center gap-2"
                >
                  <HeartHandshake className="w-5 h-5 text-brand-gold" />
                  <span>{cta.primaryLabel}</span>
                </Link>
                <Link
                  href={cta.secondaryHref}
                  className="w-full py-3 rounded-2xl border border-border bg-surface hover:bg-brand-sky-soft/50 text-text-primary font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 text-brand-sky-dark" />
                  <span>{cta.secondaryLabel}</span>
                </Link>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Amanah &amp; Terverifikasi Yayasan Ar-Rahmah</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA (Screen 2 Style) */}
      <div className="lg:hidden fixed bottom-16 inset-x-0 z-30 px-4 pb-3 pt-2 bg-gradient-to-t from-surface via-surface/95 to-transparent pointer-events-none">
        <div className="max-w-lg mx-auto pointer-events-auto">
          <Link
            href={cta.primaryHref}
            className="w-full py-4 rounded-2xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white font-bold text-sm shadow-float flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
          >
            <HeartHandshake className="w-5 h-5 text-brand-gold" />
            <span>{cta.primaryLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
