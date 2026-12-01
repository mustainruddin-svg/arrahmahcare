import Link from "next/link";
import Image from "next/image";
import { formatRupiah } from "@/lib/format";
import { ProgramProgress } from "./ProgramProgress";
import { HeartHandshake, ArrowRight, MapPin, Tag, Users } from "lucide-react";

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
  const isZakat = program.slug === "zakat-fitrah";

  return (
    <div className="group bg-white rounded-2xl border border-border/80 shadow-card hover:shadow-float transition-shadow duration-200 flex flex-col overflow-hidden">
      {/* Cover / Visual */}
      <div className="relative h-44 w-full bg-gradient-to-br from-brand-sky-soft/70 via-slate-50 to-brand-gold-soft/40 overflow-hidden flex items-center justify-center p-4">
        {program.coverImage ? (
          <Image
            src={program.coverImage}
            alt={program.title}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-1.5">
            <div className="w-14 h-14 rounded-2xl bg-white border border-border/80 shadow-xs flex items-center justify-center text-2xl">
              🤲
            </div>
            <span className="text-[11px] font-medium text-text-muted">
              Dokumentasi menyusul
            </span>
          </div>
        )}

        {/* Category Pill */}
        {program.categoryName && (
          <div className="absolute top-3 left-3 bg-white/95 border border-border/80 px-2.5 py-1 rounded-full text-[11px] font-semibold text-brand-sky-dark flex items-center gap-1 shadow-sm">
            <Tag className="w-3 h-3 text-brand-sky" />
            <span>{program.categoryName}</span>
          </div>
        )}

        {/* Location */}
        {program.locationLabel && (
          <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-600 flex items-center gap-1 shadow-sm">
            <MapPin className="w-3 h-3 text-amber-500" />
            <span>{program.locationLabel}</span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col">
        <Link href={`/program/${program.slug}`} className="group-hover:text-brand-sky-dark transition-colors">
          <h3 className="font-serif font-bold text-lg text-text-primary line-clamp-2 mb-2 leading-snug">
            {program.title}
          </h3>
        </Link>

        <p className="text-text-muted text-xs md:text-sm line-clamp-2 mb-3 leading-relaxed">
          {program.summary}
        </p>

        {program.beneficiaryDescription && (
          <div className="mb-4 flex items-start gap-1.5 text-[11px] text-slate-600 bg-surface-subtle px-3 py-2 rounded-xl border border-border/60 flex-1">
            <Users className="w-3.5 h-3.5 text-brand-sky-dark flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{program.beneficiaryDescription}</span>
          </div>
        )}

        {/* Progress Bar & Amounts */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100 mt-auto">
          {isTargetSet ? (
            <>
              <ProgramProgress percentage={program.progressPercent} />
              <div className="flex justify-between items-baseline text-xs">
                <div>
                  <span className="text-text-muted block text-[11px]">Terkumpul</span>
                  <span className="font-bold text-text-primary text-sm">
                    {formatRupiah(program.collectedAmount)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-text-muted block text-[11px]">Target</span>
                  <span className="font-medium text-text-muted">
                    {formatRupiah(program.targetAmount)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex justify-between items-center text-xs py-1">
              <span className="text-text-muted">Terkumpul</span>
              <span className="font-bold text-brand-sky-dark">
                {program.collectedAmount > 0 ? formatRupiah(program.collectedAmount) : "Informasi menyusul"}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 grid grid-cols-2 gap-2">
          <Link
            href={`/program/${program.slug}`}
            className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-text-primary bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2.5 px-3 rounded-xl transition-colors"
          >
            <span>Lihat Program</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={isZakat ? "/kontak" : `/donasi/${program.slug}`}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-brand-sky-dark hover:bg-brand-sky-deep py-2.5 px-3 rounded-xl shadow-sm transition-colors"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-brand-gold" />
            <span>{isZakat ? "Info Layanan" : "Dukung"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
