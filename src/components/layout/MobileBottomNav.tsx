"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, HeartHandshake, FileText, MessageCircle } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  // Hide bottom nav inside donation checkout/detail where dedicated CTA takes precedence
  if (pathname.startsWith("/donasi/")) {
    return null;
  }

  const isHome = pathname === "/";
  const isProgram = pathname.startsWith("/program");
  const isLaporan = pathname.startsWith("/laporan");
  const isKontak = pathname.startsWith("/kontak");

  return (
    <nav
      aria-label="Navigasi Cepat Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 border-t border-border rounded-t-[24px] shadow-[0_-8px_28px_rgba(8,118,174,0.10)] px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 max-w-md mx-auto">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors ${
            isHome ? "text-brand-sky-dark" : "text-text-muted"
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? "fill-brand-sky-soft" : ""}`} />
          <span>Beranda</span>
        </Link>

        <Link
          href="/program"
          aria-current={isProgram ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors ${
            isProgram ? "text-brand-sky-dark" : "text-text-muted"
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Program</span>
        </Link>

        {/* Center Floating Action Button */}
        <div className="flex flex-col items-center justify-center relative">
          <Link
            href="/program"
            aria-label="Donasi Sekarang"
            className="w-14 h-14 -mt-7 rounded-full bg-brand-sky-dark hover:bg-brand-sky-deep text-white shadow-float border-4 border-surface flex items-center justify-center transition-transform active:scale-95"
          >
            <HeartHandshake className="w-6 h-6 text-brand-gold" />
          </Link>
          <span className="text-[10px] font-bold text-brand-sky-dark mt-0.5">Donasi</span>
        </div>

        <Link
          href="/laporan"
          aria-current={isLaporan ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors ${
            isLaporan ? "text-brand-sky-dark" : "text-text-muted"
          }`}
        >
          <FileText className="w-5 h-5" />
          <span>Laporan</span>
        </Link>

        <Link
          href="/kontak"
          aria-current={isKontak ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors ${
            isKontak ? "text-brand-sky-dark" : "text-text-muted"
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          <span>Kontak</span>
        </Link>
      </div>
    </nav>
  );
}
