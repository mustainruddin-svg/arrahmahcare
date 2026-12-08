"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Search, HeartHandshake } from "lucide-react";

export function SiteHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 12;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: "Beranda", href: "/" },
    { label: "Program", href: "/program" },
    { label: "Laporan", href: "/laporan" },
    { label: "Dampak", href: "/dampak" },
    { label: "Berita", href: "/berita" },
    { label: "Tentang", href: "/tentang" },
    { label: "Kontak", href: "/kontak" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-shadow duration-200 bg-white/95 border-b ${
        isScrolled ? "shadow-xs border-border py-2.5" : "border-border/60 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Avatar / Logo & Greeting */}
          <Link href="/" className="flex items-center gap-3 group min-w-0">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shadow-xs border border-border bg-white p-0.5 flex-shrink-0">
              <Image
                src="/brand/ar-rahmah-care.jpg"
                alt="Logo Ar-Rahmah Care"
                fill
                sizes="44px"
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-text-muted leading-none mb-0.5">
                Assalamu&apos;alaikum, Sahabat
              </span>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-text-primary group-hover:text-brand-sky-dark transition-colors truncate">
                Ar-Rahmah Care
              </span>
            </div>
          </Link>

          {/* Center: Desktop Nav Pills */}
          <nav aria-label="Utama" className="hidden lg:flex items-center gap-1 bg-surface p-1 rounded-2xl border border-border">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-white text-brand-sky-dark shadow-xs"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search Icon Tile + CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <Link
              href="/program#cari"
              aria-label="Cari program donasi"
              className="w-10 h-10 rounded-2xl bg-surface hover:bg-brand-sky-soft border border-border flex items-center justify-center text-text-primary hover:text-brand-sky-dark transition-colors"
            >
              <Search className="w-4 h-4" />
            </Link>

            <Link
              href="/program"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-white bg-brand-sky-dark hover:bg-brand-sky-deep shadow-soft px-4 py-2.5 rounded-2xl transition-colors"
            >
              <HeartHandshake className="w-4 h-4 text-brand-gold" />
              <span>Donasi</span>
            </Link>

            <button
              type="button"
              className="lg:hidden w-10 h-10 rounded-2xl bg-surface hover:bg-brand-sky-soft border border-border flex items-center justify-center text-text-primary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden fixed inset-x-0 top-[65px] bg-white border-b border-border shadow-float px-5 py-5 max-h-[calc(100dvh-70px)] overflow-y-auto z-50"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-sm font-semibold px-4 py-3 rounded-2xl transition-colors ${
                    isActive
                      ? "bg-brand-sky-soft text-brand-sky-dark"
                      : "text-text-primary hover:bg-surface"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 mt-2 border-t border-border flex flex-col gap-2.5">
              <Link
                href="/program"
                className="w-full text-center py-3 rounded-2xl bg-brand-sky-dark text-white font-bold text-sm shadow-soft"
                onClick={() => setMobileMenuOpen(false)}
              >
                Donasi Sekarang
              </Link>
              <Link
                href="/konfirmasi-donasi"
                className="w-full text-center py-2.5 rounded-2xl border border-border text-text-primary font-semibold text-xs hover:bg-surface"
                onClick={() => setMobileMenuOpen(false)}
              >
                Konfirmasi Transfer Manual
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
