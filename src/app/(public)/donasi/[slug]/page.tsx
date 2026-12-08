import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { DonationCheckoutForm } from "@/components/donation/DonationCheckoutForm";
import { ArrowLeft } from "lucide-react";

export const revalidate = 60;

export async function generateStaticParams() {
  const programs = await db.program.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return programs.map((p) => ({ slug: p.slug }));
}

interface DonationPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DonationCheckoutPage({ params }: DonationPageProps) {
  const { slug } = await params;

  const [program, setting] = await Promise.all([
    db.program.findUnique({
      where: { slug },
      include: { category: true },
    }),
    db.organizationSetting.findUnique({
      where: { id: "default" },
      select: { demoMode: true },
    }),
  ]);

  if (!program || program.status !== "PUBLISHED") {
    notFound();
  }

  return (
    <div className="py-6 sm:py-12 pb-16">
      <div className="max-w-lg mx-auto px-4 sm:px-6 space-y-5">
        {/* Screen 3 Style Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/program/${program.slug}`}
            aria-label="Kembali ke detail program"
            className="w-10 h-10 rounded-2xl bg-white border border-border shadow-xs flex items-center justify-center text-text-primary hover:text-brand-sky-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="text-center">
            <h1 className="text-base sm:text-lg font-extrabold text-text-primary">
              Pembayaran Donasi
            </h1>
            <p className="text-[11px] text-text-muted truncate max-w-[230px]">
              {program.title}
            </p>
          </div>
          <div className="w-10" aria-hidden="true" />
        </div>

        {/* Checkout Form */}
        <DonationCheckoutForm
          programId={program.id}
          programTitle={program.title}
          programSlug={program.slug}
          demoMode={setting?.demoMode ?? false}
        />
      </div>
    </div>
  );
}
