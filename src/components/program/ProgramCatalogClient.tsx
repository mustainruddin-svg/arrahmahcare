"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProgramCard, ProgramCardData } from "./ProgramCard";
import { Search, Tag, X } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface ProgramItem extends ProgramCardData {
  categorySlug: string;
}

interface ProgramCatalogClientProps {
  programs: ProgramItem[];
  categories: CategoryItem[];
}

export function ProgramCatalogClient({
  programs,
  categories,
}: ProgramCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlCategory = searchParams.get("kategori") || "";
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setSelectedCategory(urlCategory);
  }, [urlCategory]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (slug) {
      router.replace(`/program?kategori=${slug}`, { scroll: false });
    } else {
      router.replace("/program", { scroll: false });
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPrograms = programs.filter((p) => {
    const matchesCategory = !selectedCategory || p.categorySlug === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.summary.toLowerCase().includes(normalizedQuery) ||
      (p.beneficiaryDescription || "").toLowerCase().includes(normalizedQuery) ||
      (p.categoryName || "").toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <>
      {/* Search & Category Filter */}
      <div className="space-y-4 mb-10">
        {/* Search Input */}
        <div id="cari" className="max-w-md mx-auto relative">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari program (mis. Beasiswa, Jumat Berkah, Qurban)..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full border border-border bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectCategory("")}
            className={`text-xs font-semibold px-4 py-2 rounded-full border transition-colors ${
              !selectedCategory
                ? "bg-brand-sky-dark text-white border-brand-sky-dark shadow-xs"
                : "bg-white text-text-primary border-border hover:bg-slate-50"
            }`}
          >
            Semua Program ({programs.length})
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                className={`text-xs font-semibold px-4 py-2 rounded-full border transition-colors ${
                  isSelected
                    ? "bg-brand-sky-dark text-white border-brand-sky-dark shadow-xs"
                    : "bg-white text-text-primary border-border hover:bg-slate-50"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Programs Grid */}
      {filteredPrograms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPrograms.map((p) => (
            <ProgramCard key={p.id} program={p} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-border p-12 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <Tag className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-base text-text-primary">
            Tidak ada program ditemukan
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            Belum ada program yang sesuai dengan kata kunci atau kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              handleSelectCategory("");
            }}
            className="inline-block text-xs font-semibold text-brand-sky-dark bg-brand-sky-soft hover:bg-brand-sky-soft/80 px-4 py-2 rounded-xl transition-colors"
          >
            Tampilkan Semua Program
          </button>
        </div>
      )}
    </>
  );
}
