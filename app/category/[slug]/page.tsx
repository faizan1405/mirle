"use client";

import React, { Suspense, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ImagePlus, SlidersHorizontal, ArrowLeft } from "lucide-react";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import { WordReveal, TextReveal } from "@/components/MotionPrimitives";
import { PRODUCTS, CATEGORIES } from "@/lib/data";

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

        {/* DEDICATED CATEGORY BANNER PLACEHOLDER */}
        <section className="w-full h-56 sm:h-72 rounded-2xl border-2 border-dashed border-[#B5891B]/50 bg-gradient-to-r from-[#F5E9C9] via-[#FAF3E0] to-[#F5E9C9] flex flex-col items-center justify-center text-center px-6 mb-10">
          <div className="w-12 h-12 rounded-full bg-[#B5891B]/15 text-[#9A7314] flex items-center justify-center mb-3">
            <ImagePlus className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9A7314] mb-1">
            {matchedCategory} Collection
          </p>
          <h1 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#111111]">
            <WordReveal text={`${matchedCategory} Banner Coming Soon`} />
          </h1>
          <TextReveal delay={0.2}>
            <p className="text-xs sm:text-sm text-black/60 mt-2 max-w-md">
              Banner image will come here. Dedicated space reserved for{" "}
              {matchedCategory} campaign artwork.
            </p>
          </TextReveal>
        </section>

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
