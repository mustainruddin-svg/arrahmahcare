import Link from "next/link";
import Image from "next/image";
import { formatRupiah } from "@/lib/format";
import { ProgramProgress } from "./ProgramProgress";
import { Bookmark, MapPin, HeartHandshake, ArrowRight } from "lucide-react";

export interface ProgramCardData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  coverImage?: string | null;
  targetAmount: number;
  collectedAmount: number;
  progressPercent: number;
  categoryName?: string;
  locationLabel?: string | null;
  beneficiaryDescription?: string | null;
  isFeatured?: boolean;
}

export function ProgramCard({ program }: { program: ProgramCardData }) {
  const isTargetSet = program.targetAmount > 0;

  return (
    <article className="group bg-white rounded-[24px] border border-border shadow-card hover:shadow-float transition-shadow duration-200 p-3 flex flex-col">
      {/* Cover Visual with Inner Rounded Frame */}
      <Link
        href={`/program/${program.slug}`}
        className="relative aspect-[16/10] w-full rounded-[18px] overflow-hidden bg-surface-subtle block"
      >
        {program.coverImage ? (
          <Image
            src={program.coverImage}
            alt={program.title}
            fill
            sizes="(max-width: 768px) 85vw, 380px"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">
            🤲
          </div>
        )}

        {/* Top-right Category Bookmark Pill */}
        {program.categoryName && (
          <div className="absolute top-2.5 right-2.5 bg-white/95 border border-border/80 px-2.5 py-1 rounded-xl text-[10px] font-bold text-brand-sky-dark flex items-center gap-1 shadow-xs">
            <Bookmark className="w-3 h-3 text-brand-sky-dark fill-brand-sky-soft" />
            <span className="truncate max-w-[140px]">{program.categoryName}</span>
          </div>
        )}

        {/* Bottom-right Location Badge */}
        {program.locationLabel && (
          <div className="absolute bottom-2.5 right-2.5 bg-slate-900/65 text-white px-2.5 py-1 rounded-full text-[10px] font-medium flex items-center gap-1">
            <MapPin className="w-3 h-3 text-brand-gold" />
            <span className="truncate max-w-[150px]">{program.locationLabel}</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="pt-3.5 px-1.5 pb-1 flex-1 flex flex-col">
        <Link href={`/program/${program.slug}`} className="block mb-1.5">
          <h3 className="font-bold text-[15px] sm:text-base text-text-primary group-hover:text-brand-sky-dark transition-colors line-clamp-2 leading-snug">
            {program.title}
          </h3>
        </Link>

        <p className="text-text-muted text-xs line-clamp-2 mb-3.5 leading-relaxed flex-1">
          {program.summary}
        </p>

        {/* Progress Bar */}
        <div className="space-y-2 pt-2.5 border-t border-border/70">
          <ProgramProgress
            showLabel={false}
            percentage={isTargetSet ? program.progressPercent : program.collectedAmount > 0 ? 100 : 12}
          />

          <div className="flex justify-between items-baseline text-xs">
            <div className="truncate pr-2">
              <span className="font-extrabold text-brand-sky-dark">
                {program.collectedAmount > 0 ? formatRupiah(program.collectedAmount) : "Rp 0"}
              </span>{" "}
              <span className="text-[11px] text-text-muted">
                {isTargetSet ? `dari ${formatRupiah(program.targetAmount)}` : "terkumpul"}
              </span>
            </div>
            <span className="font-bold text-[11px] text-text-primary flex-shrink-0">
              {isTargetSet ? `${program.progressPercent}%` : "Terbuka"}
            </span>
          </div>
        </div>

        {/* Clean Action Strip */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <Link
            href={`/program/${program.slug}`}
            className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-text-primary bg-surface hover:bg-brand-sky-soft/60 border border-border py-2.5 px-3 rounded-xl transition-colors"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={`/donasi/${program.slug}`}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-brand-sky-dark hover:bg-brand-sky-deep py-2.5 px-3 rounded-xl shadow-xs transition-colors"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-brand-gold" />
            <span>Dukung</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
