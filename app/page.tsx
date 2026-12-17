"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import {
  TextReveal,
  WordReveal,
  FadeUp,
  EditorialMarquee,
} from "@/components/MotionPrimitives";
import { PRODUCTS, CATEGORIES } from "@/lib/data";

function MirleStorefront() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchesCat =
        activeCategory === "All" || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const jumpToCategory = (cat: string) => {
    setActiveCategory(cat);
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#111111]">
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {/* 1. LUXURY HERO BANNER (LIGHT & AIRY OVERLAY) */}
        <section className="relative w-full h-[76vh] min-h-[500px] max-h-[780px] overflow-hidden bg-[#1A1612]">
          <motion.img
            src="/images/mirle-banner.jpg"
            alt="Mirle Signature Collection"
            initial={{ scale: 1.07, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/15 to-transparent" />

          <div className="relative z-10 max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex flex-col justify-center">
            <TextReveal delay={0.1}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B5891B] text-white text-[11px] font-bold uppercase tracking-[0.2em] mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Mirle Luxe Edit 2026
              </span>
            </TextReveal>

            <h1 className="font-[family-name:var(--font-syne)] text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[1.02] max-w-3xl">
              <WordReveal text="RADIANCE, CRAFTED FOR YOU." delay={0.15} />
            </h1>

            <TextReveal delay={0.4}>
              <p className="mt-4 text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                Discover Mirle&apos;s curated world of tailored silk fashion,
                Swiss horology, and signature oud fragrances — delivered with
                express luxury care.
              </p>
            </TextReveal>

            <FadeUp delay={0.55} className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => jumpToCategory("All")}
                className="px-7 py-3.5 rounded-lg bg-[#B5891B] hover:bg-[#9A7314] text-white text-sm font-bold tracking-wide transition-all inline-flex items-center gap-2 cursor-pointer shadow-lg"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => jumpToCategory("Fragrances")}
                className="px-7 py-3.5 rounded-lg bg-white/15 backdrop-blur-md text-white border border-white/30 text-sm font-semibold tracking-wide hover:bg-white/25 transition-all cursor-pointer"
              >
                Explore Fragrances
              </button>
            </FadeUp>
          </div>
        </section>

        {/* 2. KINETIC MARQUEE TICKER */}
        <EditorialMarquee
          items={[
            "MIRLE LUXE",
            "OUD IMPERIAL EXTRAIT",
            "FREE EXPRESS DELIVERY ABOVE ₹15,000",
            "SWISS HOROLOGY",
            "ATELIER FASHION",
          ]}
        />

        {/* 3. NYKAA-STYLE CURATED LUXE EDITS */}
        <section
          id="featured"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <TextReveal>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B5891B] mb-1.5">
                  In The Spotlight
                </p>
              </TextReveal>
              <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
                <WordReveal text="Curated Luxe Edits" />
              </h2>
            </div>
            <TextReveal delay={0.15}>
              <p className="text-sm text-black/60 max-w-sm">
                Handpicked bestsellers across fashion, fine fragrances, and
                timeless accessories.
              </p>
            </TextReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Spotlight 1 */}
            <FadeUp className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#FAF5E8] cursor-pointer shadow-sm">
              <img
                src="/images/products/item-1.jpeg"
                alt="Mirle Atelier Fashion"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#B5891B] text-[10px] font-bold uppercase tracking-wider mb-2">
                  Atelier Fashion
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-bold mb-3">
                  Aurelia Silk &amp; Eveningwear
                </h3>
                <button
                  onClick={() => jumpToCategory("Fashion")}
                  className="px-5 py-2.5 rounded-lg bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF5E8] transition-colors cursor-pointer"
                >
                  Shop Fashion
                </button>
              </div>
            </FadeUp>

            {/* Spotlight 2 */}
            <FadeUp
              delay={0.12}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#FAF5E8] cursor-pointer shadow-sm"
            >
              <img
                src="/images/products/item-5.jpeg"
                alt="Mirle Parfums"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#B5891B] text-[10px] font-bold uppercase tracking-wider mb-2">
                  Haute Parfumerie
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-bold mb-3">
                  Oud Imperial &amp; Amber Elixir
                </h3>
                <button
                  onClick={() => jumpToCategory("Fragrances")}
                  className="px-5 py-2.5 rounded-lg bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF5E8] transition-colors cursor-pointer"
                >
                  Shop Fragrances
                </button>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* 4. PRODUCT CATALOG */}
        <section
          id="catalog"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-black/10">
            <div>
              <TextReveal>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B5891B] mb-1.5">
                  Bestsellers &amp; More
                </p>
              </TextReveal>
              <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
                <WordReveal text="Shop All Mirle" />
              </h2>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    onClick={() => setActiveCategory(cat.name)}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? "bg-[#111111] text-[#F3D778] shadow-sm"
                        : "bg-white border border-black/10 text-[#111111] hover:border-[#B5891B]/50 hover:text-[#B5891B]"
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg font-semibold mb-2">No products found</p>
              <p className="text-sm text-black/55 mb-5">
                Try clearing your search or selecting another category.
              </p>
              <button
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
                className="px-6 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* 5. FOOTER */}
      <footer className="bg-[#111111] text-white py-14 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight uppercase text-[#F3D778]">
              MIRLE
            </p>
            <p className="text-xs text-white/60 mt-1">
              Curated Luxury, Fashion, Horology &amp; Fragrances.
            </p>
          </div>
          <p className="text-xs text-white/45">
            © 2026 Mirle. All rights reserved.
          </p>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}

export default function HomePage() {
  return (
    <CartProvider>
      <MirleStorefront />
    </CartProvider>
  );
}
