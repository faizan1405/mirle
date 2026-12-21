"use client";

import React, { Suspense, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal, Sparkles } from "lucide-react";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import { WordReveal, TextReveal } from "@/components/MotionPrimitives";
import { PRODUCTS, CATEGORIES } from "@/lib/data";

const CATEGORY_BANNERS: Record<
  string,
  { gradient: string; accent: string; tagline: string; subtitle: string; motif: string }
> = {
  All: {
    gradient: "from-[#1A140B] via-[#3A2B14] to-[#14100A]",
    accent: "#F3D778",
    tagline: "The Complete Mirle Edit",
    subtitle: "Explore tailored fashion, Swiss horology, oud fragrances, and curated luxury.",
    motif: "ATELIER • HOROLOGY • PARFUMERIE",
  },
  Fashion: {
    gradient: "from-[#2B1E16] via-[#593E2A] to-[#1D140E]",
    accent: "#F5DEB3",
    tagline: "Mirle Atelier Couture",
    subtitle: "Tailored champagne-ivory silk trench coats and hand-embroidered eveningwear.",
    motif: "SILK • VELVET • COUTURE",
  },
  Watches: {
    gradient: "from-[#111318] via-[#262A34] to-[#14110C]",
    accent: "#D4AF37",
    tagline: "Maison Valerius Horology",
    subtitle: "18k gold-plated bezels, sapphire crystal, and automatic Swiss precision.",
    motif: "CHRONOGRAPH • SWISS MADE • 18K GOLD",
  },
  Fragrances: {
    gradient: "from-[#24130D] via-[#4D2918] to-[#180E0A]",
    accent: "#F3C677",
    tagline: "Haute Parfumerie",
    subtitle: "Aged Cambodian oud, warm saffron, and Damask rose bottled in hand-cut crystal.",
    motif: "OUD IMPERIAL • SAFFRON • AMBERGRIS",
  },
  Accessories: {
    gradient: "from-[#231911] via-[#463120] to-[#16100B]",
    accent: "#E8C382",
    tagline: "Italian Leather Goods",
    subtitle: "Full-grain calfskin weekenders and bespoke travel essentials with brass hardware.",
    motif: "CALFSKIN • SUEDE • BRASS",
  },
  Lifestyle: {
    gradient: "from-[#181612] via-[#3D321C] to-[#12100C]",
    accent: "#F3D778",
    tagline: "Mirle VIP Concierge",
    subtitle: "Priority access to partner luxury hotels, private lounges, and chauffeur transfers.",
    motif: "CONCIERGE • PRIVATE LOUNGE • TRAVEL",
  },
};

function CategoryPageContent() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = typeof params?.slug === "string" ? params.slug : "all";

  const matchedCategory =
    CATEGORIES.find((c) => c.name.toLowerCase() === rawSlug.toLowerCase())
      ?.name || "All";

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popularity" | "price-asc" | "price-desc">("popularity");
  const [priceFilter, setPriceFilter] = useState<"all" | "under-25k" | "25k-75k" | "above-75k">("all");
  const [discountOnly, setDiscountOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      const matchesCat =
        matchedCategory === "All" || p.category === matchedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under-25k" && p.price < 25000) ||
        (priceFilter === "25k-75k" && p.price >= 25000 && p.price <= 75000) ||
        (priceFilter === "above-75k" && p.price > 75000);
      const matchesDiscount = !discountOnly || Boolean(p.originalPrice);
      return matchesCat && matchesSearch && matchesPrice && matchesDiscount;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.reviews - a.reviews);
  }, [matchedCategory, searchQuery, sortBy, priceFilter, discountOnly]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF3E0] text-[#111111]">
      <Navbar
        activeCategory={matchedCategory}
        onSelectCategory={(cat) =>
          router.push(`/category/${cat.toLowerCase()}`)
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 pb-24">
        {/* Breadcrumb */}
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold text-black/60">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#9A7314] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
          <span>/</span>
          <span className="text-[#9A7314] uppercase">{matchedCategory}</span>
        </div>

        {/* DEDICATED CATEGORY EDITORIAL BANNER (NO PRODUCT PHOTOS) */}
        {(() => {
          const banner = CATEGORY_BANNERS[matchedCategory] || CATEGORY_BANNERS.All;
          return (
            <section
              className={`relative w-full h-60 sm:h-80 rounded-2xl overflow-hidden bg-gradient-to-br ${banner.gradient} mb-10 shadow-md border border-[#D4AF37]/40`}
            >
              {/* Luxury Geometric Gold Foil Overlay */}
              <svg
                className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                viewBox="0 0 1200 400"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="goldLine" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={banner.accent} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={banner.accent} stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <circle cx="980" cy="200" r="240" fill="none" stroke="url(#goldLine)" strokeWidth="1.5" />
                <circle cx="980" cy="200" r="170" fill="none" stroke="url(#goldLine)" strokeWidth="1" />
                <circle cx="980" cy="200" r="100" fill="none" stroke="url(#goldLine)" strokeWidth="0.75" />
                <path d="M0 320 Q 400 220 800 300 T 1200 240" fill="none" stroke="url(#goldLine)" strokeWidth="1.2" />
              </svg>

              <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-12 text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B5891B] text-[10px] font-bold uppercase tracking-[0.2em] w-fit mb-3">
                  <Sparkles className="w-3 h-3" />
                  {banner.tagline}
                </span>
                <h1 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
                  <WordReveal text={`${matchedCategory} Collection`} />
                </h1>
                <TextReveal delay={0.2}>
                  <p className="text-xs sm:text-sm text-white/85 mt-2 max-w-lg leading-relaxed">
                    {banner.subtitle}
                  </p>
                </TextReveal>
                <p
                  className="mt-4 text-[10px] font-bold tracking-[0.3em] uppercase opacity-75"
                  style={{ color: banner.accent }}
                >
                  {banner.motif}
                </p>
              </div>
            </section>
          );
        })()}

        {/* FILTER SIDEBAR + PRODUCT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-6 bg-[#F5E9C9]/70 border border-[#D4AF37]/30 rounded-2xl p-5 h-fit">
            <div className="flex items-center gap-2 pb-3 border-b border-[#D4AF37]/25">
              <SlidersHorizontal className="w-4 h-4 text-[#9A7314]" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider">
                Filters &amp; Sort
              </h2>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-black/70 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full bg-[#FAF3E0] border border-[#D4AF37]/40 rounded-lg px-3 py-2 text-sm font-medium outline-none"
              >
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-black/70 mb-2">
                Switch Category
              </p>
              <div className="flex flex-col gap-1.5">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.name}
                    href={`/category/${cat.name.toLowerCase()}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      matchedCategory === cat.name
                        ? "bg-[#111111] text-[#F3D778]"
                        : "hover:bg-[#EFE0B5] text-[#111111]/80"
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-black/70 mb-2">
                Price Range
              </p>
              <div className="flex flex-col gap-1.5 text-xs font-medium">
                {[
                  { id: "all", label: "All Prices" },
                  { id: "under-25k", label: "Under ₹25,000" },
                  { id: "25k-75k", label: "₹25,000 – ₹75,000" },
                  { id: "above-75k", label: "Above ₹75,000" },
                ].map((r) => (
                  <label key={r.id} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="catPriceRange"
                      checked={priceFilter === r.id}
                      onChange={() => setPriceFilter(r.id as typeof priceFilter)}
                      className="accent-[#B5891B]"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer pt-2 border-t border-[#D4AF37]/25">
              <input
                type="checkbox"
                checked={discountOnly}
                onChange={(e) => setDiscountOnly(e.target.checked)}
                className="accent-[#B5891B]"
              />
              <span>Special Offers Only</span>
            </label>
          </aside>

          <div className="lg:col-span-9">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-bold text-[#111111]">
                {matchedCategory} ({filteredProducts.length} Products)
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-[#F5E9C9]/50 rounded-2xl border border-[#D4AF37]/25">
                <p className="text-base font-semibold mb-2">No products found</p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setPriceFilter("all");
                    setDiscountOnly(false);
                  }}
                  className="px-5 py-2 rounded-lg bg-[#111111] text-white text-xs font-bold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-[#111111] text-white py-12 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase text-[#F3D778]">
            MIRLE
          </p>
          <p className="text-xs text-white/45">© 2026 Mirle. All rights reserved.</p>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}

export default function CategoryPage() {
  return (
    <CartProvider>
      <Suspense fallback={null}>
        <CategoryPageContent />
      </Suspense>
    </CartProvider>
  );
}
