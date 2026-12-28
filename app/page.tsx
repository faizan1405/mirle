"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Play,
  SlidersHorizontal,
  Clock,
  CreditCard,
  Gift,
  ShieldCheck,
} from "lucide-react";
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
import { DEFAULT_SITE_CONFIG, SiteConfig, loadSiteConfig, fetchLiveSiteConfig } from "@/lib/siteConfig";
import { fetchLiveStore, LiveProduct, StoreCategory } from "@/lib/storeClient";

const HERO_CARDS = [
  {
    tag: "Season 2026",
    title: "Mirlé Atelier Couture",
    subtitle: "Up to 15% Off Signature Silk",
    img: "/images/products/item-1.jpeg",
    hoverImg: "/images/products/item-2.jpeg",
    cat: "Fashion",
  },
  {
    tag: "Haute Parfumerie",
    title: "Oud Imperial Extrait",
    subtitle: "Complimentary Travel Atomizer",
    img: "/images/products/item-5.jpeg",
    hoverImg: "/images/products/item-6.jpeg",
    cat: "Fragrances",
  },
  {
    tag: "Swiss Horology",
    title: "Sovereign Chronograph",
    subtitle: "Limited Edition 41mm",
    img: "/images/products/item-3.jpeg",
    hoverImg: "/images/products/item-4.jpeg",
    cat: "Watches",
  },
];

const SHOP_BY_CATEGORY = [
  {
    name: "Fashion",
    label: "Silk & Couture",
    img: "/images/products/item-1.jpeg",
    hoverImg: "/images/products/item-2.jpeg",
  },
  {
    name: "Watches",
    label: "Swiss Horology",
    img: "/images/products/item-3.jpeg",
    hoverImg: "/images/products/item-4.jpeg",
  },
  {
    name: "Fragrances",
    label: "Oud & Elixirs",
    img: "/images/products/item-5.jpeg",
    hoverImg: "/images/products/item-6.jpeg",
  },
  {
    name: "Accessories",
    label: "Italian Leather",
    img: "/images/products/item-7.jpeg",
    hoverImg: "/images/products/item-8.jpeg",
  },
  {
    name: "Lifestyle",
    label: "VIP Concierge",
    img: "/images/products/item-6.jpeg",
    hoverImg: "/images/products/item-7.jpeg",
  },
];

const BRAND_CARDS = [
  {
    brand: "Mirlé Atelier",
    offer: "Up to 15% Off",
    img: "/images/products/item-2.jpeg",
    hoverImg: "/images/products/item-1.jpeg",
    cat: "Fashion",
  },
  {
    brand: "Maison Valerius",
    offer: "Limited Edition",
    img: "/images/products/item-3.jpeg",
    hoverImg: "/images/products/item-4.jpeg",
    cat: "Watches",
  },
  {
    brand: "Mirlé Parfums",
    offer: "Up to 20% Off",
    img: "/images/products/item-5.jpeg",
    hoverImg: "/images/products/item-6.jpeg",
    cat: "Fragrances",
  },
  {
    brand: "House of Noor",
    offer: "New Season",
    img: "/images/products/item-9.jpeg",
    hoverImg: "/images/products/item-10.jpeg",
    cat: "Fashion",
  },
];

const VIDEO_SHOWCASE = [
  {
    title: "Oud Imperial — The Craft",
    tag: "Fragrance Film",
    img: "/images/products/item-5.jpeg",
    cat: "Fragrances",
  },
  {
    title: "Aurelia Silk — Runway Edit",
    tag: "Atelier Film",
    img: "/images/products/item-1.jpeg",
    cat: "Fashion",
  },
  {
    title: "Sovereign 41mm — Horology",
    tag: "Watchmaking",
    img: "/images/products/item-3.jpeg",
    cat: "Watches",
  },
];

function MirleStorefront() {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [liveProducts, setLiveProducts] = useState<LiveProduct[]>(PRODUCTS);
  const [liveCategories, setLiveCategories] = useState<
    { name: string; count: number }[]
  >(CATEGORIES.map((c) => ({ name: c.name, count: c.count })));
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    setSiteConfig(loadSiteConfig());
    fetchLiveSiteConfig().then((cfg) => setSiteConfig(cfg));
    fetchLiveStore().then((store) => {
      setLiveProducts(store.products);
      setLiveCategories([
        { name: "All", count: store.products.length },
        ...store.categories.map((c: StoreCategory) => ({
          name: c.name,
          count: store.products.filter(
            (p) => p.category.toLowerCase() === c.name.toLowerCase()
          ).length,
        })),
      ]);
    });
  }, []);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"popularity" | "price-asc" | "price-desc">(
    "popularity"
  );
  const [priceFilter, setPriceFilter] = useState<
    "all" | "under-25k" | "25k-75k" | "above-75k"
  >("all");
  const [discountOnly, setDiscountOnly] = useState(false);
  const [activeVideo, setActiveVideo] = useState<
    (typeof DEFAULT_SITE_CONFIG.videoReels)[number] | null
  >(null);

  const filteredProducts = useMemo(() => {
    const list = liveProducts.filter((p) => {
      const matchesCat =
        activeCategory === "All" ||
        p.category.toLowerCase() === activeCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under-25k" && p.price < 25000) ||
        (priceFilter === "25k-75k" && p.price >= 25000 && p.price <= 75000) ||
        (priceFilter === "above-75k" && p.price > 75000);
      const matchesDiscount = !discountOnly || Boolean(p.originalPrice);

      return matchesCat && matchesSearch && matchesPrice && matchesDiscount;
    });

    if (sortBy === "price-asc")
      return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc")
      return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.reviews - a.reviews);
  }, [liveProducts, activeCategory, searchQuery, sortBy, priceFilter, discountOnly]);

  const jumpToCategory = (cat: string) => {
    setActiveCategory(cat);
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF3E0] text-[#111111]">
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 1. NYKAA-STYLE NARROW FESTIVE/LUXE PROMO STRIP */}
      <div className="bg-gradient-to-r from-[#F5E9C9] via-[#EFE0B5] to-[#F5E9C9] border-b border-[#D4AF37]/30 py-2 px-4 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#9A7314]">
          {siteConfig.promoStripText}
        </p>
      </div>

      <main className="flex-1">
        {/* 2. PRIMARY HERO PHOTO BANNER */}
        <section className="relative w-full h-[64vh] min-h-[440px] max-h-[680px] overflow-hidden bg-[#1A1612]">
          <motion.img
            src={siteConfig.hero.img}
            alt="Mirlé Signature Collection"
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
                {siteConfig.hero.badge}
              </span>
            </TextReveal>

            <h1 className="font-[family-name:var(--font-syne)] text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[1.02] max-w-3xl">
              <WordReveal text={siteConfig.hero.headline} delay={0.15} />
            </h1>

            <TextReveal delay={0.4}>
              <p className="mt-4 text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                {siteConfig.hero.subtitle}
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
                className="px-7 py-3.5 rounded-lg bg-white/20 backdrop-blur-md text-white border border-white/35 text-sm font-semibold tracking-wide hover:bg-white/30 transition-all cursor-pointer"
              >
                Explore Fragrances
              </button>
            </FadeUp>
          </div>
        </section>

        {/* 3. NYKAA-STYLE 3-CARD HERO PROMO CAROUSEL */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HERO_CARDS.map((card, idx) => (
              <FadeUp
                key={card.title}
                delay={idx * 0.08}
                className="group relative aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer border border-[#D4AF37]/30 shadow-xs"
              >
                <div onClick={() => jumpToCategory(card.cat)} className="w-full h-full">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:opacity-0 group-hover:scale-105"
                  />
                  <img
                    src={card.hoverImg}
                    alt={card.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#B5891B] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      {card.tag}
                    </span>
                    <h3 className="font-[family-name:var(--font-syne)] text-lg font-bold">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#F3D778] font-semibold">
                      {card.subtitle} →
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* 4. NYKAA-STYLE PAYMENT & VIP OFFER STRIP */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#F5E9C9] border border-[#D4AF37]/40 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#111111] text-[#F3D778] flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A7314]">
                    Razorpay Instant Offer
                  </p>
                  <p className="text-sm font-bold text-[#111111]">
                    Flat ₹2,000 Off on Orders Above ₹25,000
                  </p>
                </div>
              </div>
              <button
                onClick={() => jumpToCategory("All")}
                className="text-xs font-bold uppercase tracking-wider text-[#9A7314] hover:underline shrink-0 cursor-pointer"
              >
                Shop →
              </button>
            </div>

            <div className="bg-[#F5E9C9] border border-[#D4AF37]/40 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#B5891B] text-white flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A7314]">
                    Complimentary Luxury Gift
                  </p>
                  <p className="text-sm font-bold text-[#111111]">
                    Free Signature Travel Atomizer on All Fragrances
                  </p>
                </div>
              </div>
              <button
                onClick={() => jumpToCategory("Fragrances")}
                className="text-xs font-bold uppercase tracking-wider text-[#9A7314] hover:underline shrink-0 cursor-pointer"
              >
                Claim →
              </button>
            </div>
          </div>
        </section>

        {/* 5. FLASH DEALS BANNER SECTION */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
          <div className="bg-gradient-to-r from-[#111111] via-[#261D10] to-[#111111] rounded-2xl p-6 sm:p-8 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#F3D778] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Limited Time Flash Deals
                </p>
                <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase mt-1">
                  Golden Hour Steals
                </h2>
              </div>
              <button
                onClick={() => jumpToCategory("All")}
                className="px-5 py-2.5 rounded-lg bg-[#B5891B] hover:bg-[#9A7314] text-xs font-bold uppercase tracking-wider cursor-pointer w-fit"
              >
                View All Deals
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                onClick={() => jumpToCategory("Fashion")}
                className="group relative h-44 rounded-xl overflow-hidden cursor-pointer border border-white/15"
              >
                <img
                  src="/images/products/item-9.jpeg"
                  alt="Eveningwear Flash Deal"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                <div className="absolute inset-y-0 left-5 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3D778]">
                    House of Noor
                  </span>
                  <p className="font-[family-name:var(--font-syne)] text-xl font-bold">
                    Velvet &amp; Silk Couture
                  </p>
                  <p className="text-xs text-white/80 mt-1">Up to 15% Off Today</p>
                </div>
              </div>

              <div
                onClick={() => jumpToCategory("Watches")}
                className="group relative h-44 rounded-xl overflow-hidden cursor-pointer border border-white/15"
              >
                <img
                  src="/images/products/item-4.jpeg"
                  alt="Horology Flash Deal"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                <div className="absolute inset-y-0 left-5 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3D778]">
                    Maison Valerius
                  </span>
                  <p className="font-[family-name:var(--font-syne)] text-xl font-bold">
                    Swiss Gold Timepieces
                  </p>
                  <p className="text-xs text-white/80 mt-1">Complimentary Strap</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. NYKAA-STYLE FULL-WIDTH VIDEO BANNER ("DISCOVER THE NEW LINE-UP") */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
          <div className="relative rounded-2xl overflow-hidden bg-[#111111] border border-[#D4AF37]/40">
            <div className="relative h-64 sm:h-80 overflow-hidden">
              {siteConfig.campaignBanner.videoUrl ? (
                <video
                  src={siteConfig.campaignBanner.videoUrl}
                  poster={siteConfig.campaignBanner.img}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover opacity-85"
                />
              ) : (
                <motion.img
                  src={siteConfig.campaignBanner.img}
                  alt={siteConfig.campaignBanner.title}
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full h-full object-cover opacity-80"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 text-white">
                <span className="w-14 h-14 rounded-full bg-[#B5891B]/95 flex items-center justify-center mb-3 shadow-xl">
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                </span>
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#F3D778]">
                  {siteConfig.campaignBanner.tag}
                </p>
                <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold uppercase mt-1">
                  {siteConfig.campaignBanner.title}
                </h2>
                <button
                  onClick={() => jumpToCategory("Fragrances")}
                  className="mt-4 px-6 py-2.5 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF3E0] cursor-pointer"
                >
                  {siteConfig.campaignBanner.ctaLabel}
                </button>
              </div>
            </div>

            {/* 3-Card Feature Strip Under Video Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 bg-[#1A1612] text-white text-center">
              <div className="p-4">
                <p className="text-xs font-bold text-[#F3D778] uppercase tracking-wider">
                  24H Long-Wear Sillage
                </p>
                <p className="text-xs text-white/70 mt-0.5">Aged Cambodian Oud</p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold text-[#F3D778] uppercase tracking-wider">
                  Hand-Cut Crystal
                </p>
                <p className="text-xs text-white/70 mt-0.5">24K Gold-Plated Cap</p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold text-[#F3D778] uppercase tracking-wider">
                  Express Luxury Delivery
                </p>
                <p className="text-xs text-white/70 mt-0.5">COD &amp; Razorpay Available</p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. KINETIC MARQUEE TICKER */}
        <EditorialMarquee
          items={[
            "MIRLÉ LUXE",
            "OUD IMPERIAL EXTRAIT",
            "FREE EXPRESS DELIVERY ABOVE ₹15,000",
            "SWISS HOROLOGY",
            "ATELIER FASHION",
          ]}
        />

        {/* 8. SHOP BY CATEGORY STRIP (WITH HOVER IMAGE CHANGE) */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-extrabold uppercase tracking-tight">
              <WordReveal text="Shop By Category" />
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {SHOP_BY_CATEGORY.map((c, idx) => (
              <FadeUp
                key={c.name}
                delay={idx * 0.06}
                className="group cursor-pointer bg-[#F5E9C9] hover:bg-[#EFE0B5] rounded-2xl p-3.5 border border-[#D4AF37]/30 transition-all flex flex-col items-center text-center"
              >
                <div
                  onClick={() => jumpToCategory(c.name)}
                  className="relative w-full aspect-square rounded-xl overflow-hidden mb-3 bg-[#FAF3E0]"
                >
                  <img
                    src={c.img}
                    alt={c.name}
                    className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-105"
                  />
                  <img
                    src={c.hoverImg}
                    alt={`${c.name} alternate`}
                    className="absolute inset-0 w-full h-full object-cover opacity-0 scale-100 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105"
                  />
                </div>
                <p className="text-sm font-bold text-[#111111]">{c.name}</p>
                <p className="text-[11px] text-[#9A7314] font-medium">
                  {c.label}
                </p>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* 9. IN THE SPOTLIGHT (2-CARD EDITORIAL BANNER) */}
        <section
          id="featured"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10"
        >
          <div className="mb-6">
            <TextReveal>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9A7314] mb-1">
                In The Spotlight
              </p>
            </TextReveal>
            <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold tracking-tight uppercase">
              <WordReveal text="Curated Luxe Edits" />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FadeUp className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#F5E9C9] cursor-pointer shadow-sm">
              <img
                src="/images/products/item-1.jpeg"
                alt="Mirlé Atelier Fashion"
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
                  className="px-5 py-2.5 rounded-lg bg-[#FAF3E0] text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
                >
                  Shop Fashion
                </button>
              </div>
            </FadeUp>

            <FadeUp
              delay={0.12}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#F5E9C9] cursor-pointer shadow-sm"
            >
              <img
                src="/images/products/item-5.jpeg"
                alt="Mirlé Parfums"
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
                  className="px-5 py-2.5 rounded-lg bg-[#FAF3E0] text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
                >
                  Shop Fragrances
                </button>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* 10. MID-PAGE WIDE LUXURY BANNER */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
          <div
            onClick={() => jumpToCategory("Lifestyle")}
            className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#2A1F0D] via-[#4A3614] to-[#2A1F0D] text-white p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 cursor-pointer border border-[#D4AF37]/40"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F3D778]">
                <ShieldCheck className="w-4 h-4" />
                Mirlé Luxe Concierge
              </span>
              <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold uppercase mt-1">
                The Best of Luxury, All In One Place
              </h2>
              <p className="text-sm text-white/80 mt-2 max-w-xl">
                Unlock priority access to private lounges, luxury hotels, and
                bespoke gifting with the Mirlé VIP Concierge Pass.
              </p>
            </div>
            <span className="px-6 py-3 rounded-lg bg-[#FAF3E0] text-[#111111] text-xs font-bold uppercase tracking-wider shrink-0">
              Explore Luxe →
            </span>
          </div>
        </section>

        {/* 11. WATCH & SHOP VIDEO REELS + BRANDS YOU WILL LOVE */}
        <section
          id="videos"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10"
        >
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9A7314] mb-1">
              Mirlé Films
            </p>
            <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase">
              <WordReveal text="Watch & Shop" />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
            {siteConfig.videoReels.map((v, idx) => (
              <FadeUp
                key={v.id}
                delay={idx * 0.08}
                className="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111111] cursor-pointer"
              >
                <div
                  onClick={() => setActiveVideo(v)}
                  className="w-full h-full"
                >
                  {v.videoUrl ? (
                    <video
                      src={v.videoUrl}
                      poster={v.img}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover opacity-85"
                    />
                  ) : (
                    <img
                      src={v.img}
                      alt={v.title}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-[#B5891B]/95 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3D778]">
                      {v.tag}
                    </span>
                    <p className="font-[family-name:var(--font-syne)] text-base font-bold">
                      {v.title}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>

          {/* Brands You Will Love (With Hover Image Change) */}
          <div className="mb-6">
            <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase">
              <WordReveal text="Brands You Will Love" />
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {BRAND_CARDS.map((b, idx) => (
              <FadeUp
                key={b.brand}
                delay={idx * 0.06}
                className="group cursor-pointer bg-[#F5E9C9] rounded-xl overflow-hidden border border-[#D4AF37]/30 hover:border-[#B5891B] transition-all"
              >
                <div onClick={() => jumpToCategory(b.cat)}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={b.img}
                      alt={b.brand}
                      className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-105"
                    />
                    <img
                      src={b.hoverImg}
                      alt={`${b.brand} alternate`}
                      className="absolute inset-0 w-full h-full object-cover opacity-0 scale-100 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5 text-center">
                    <p className="text-sm font-extrabold text-[#111111]">
                      {b.brand}
                    </p>
                    <p className="text-xs font-bold text-[#9A7314] mt-0.5">
                      {b.offer}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* 12. NYKAA-STYLE PRODUCT CATALOG WITH LEFT SIDEBAR FILTERS */}
        <section
          id="catalog"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 pb-16"
        >
          <div className="mb-8 pb-5 border-b border-[#D4AF37]/30 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <TextReveal>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9A7314] mb-1">
                  All Products ({filteredProducts.length})
                </p>
              </TextReveal>
              <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
                <WordReveal text="Shop All Mirlé" />
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-3 space-y-6 bg-[#F5E9C9]/70 border border-[#D4AF37]/30 rounded-2xl p-5 h-fit">
              <div className="flex items-center gap-2 pb-3 border-b border-[#D4AF37]/25">
                <SlidersHorizontal className="w-4 h-4 text-[#9A7314]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider">
                  Filters &amp; Sort
                </h3>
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
                  Category
                </p>
                <div className="flex flex-col gap-1.5">
                  {liveCategories.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => setActiveCategory(cat.name)}
                      className={`text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activeCategory === cat.name
                          ? "bg-[#111111] text-[#F3D778]"
                          : "hover:bg-[#EFE0B5] text-[#111111]/80"
                      }`}
                    >
                      {cat.name} ({cat.count})
                    </button>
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
                    <label
                      key={r.id}
                      className="inline-flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="priceRange"
                        checked={priceFilter === r.id}
                        onChange={() =>
                          setPriceFilter(r.id as typeof priceFilter)
                        }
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
              {filteredProducts.length === 0 ? (
                <div className="py-20 text-center bg-[#F5E9C9]/50 rounded-2xl border border-[#D4AF37]/25">
                  <p className="text-lg font-semibold mb-2">No products found</p>
                  <p className="text-sm text-black/55 mb-5">
                    Try clearing your filters or selecting another category.
                  </p>
                  <button
                    onClick={() => {
                      setActiveCategory("All");
                      setSearchQuery("");
                      setPriceFilter("all");
                      setDiscountOnly(false);
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-bold cursor-pointer"
                  >
                    Reset All Filters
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
        </section>

        {/* 13. FULL-WIDTH BOTTOM CTA BAR (NYKAA-STYLE) */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-14">
          <button
            onClick={() => jumpToCategory("All")}
            className="w-full py-4 rounded-xl bg-[#B5891B] hover:bg-[#9A7314] text-white font-[family-name:var(--font-syne)] text-sm sm:text-base font-extrabold uppercase tracking-widest transition-colors cursor-pointer"
          >
            Shop All Mirlé Collections →
          </button>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#111111] text-white py-14 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight uppercase text-[#F3D778]">
              MIRLÉ
            </p>
            <p className="text-xs text-white/60 mt-1">
              Curated Luxury, Fashion, Horology &amp; Fragrances.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
            <a href="/contact" className="hover:text-[#F3D778] transition-colors">
              Contact Us
            </a>
            <a href="/privacy-policy" className="hover:text-[#F3D778] transition-colors">
              Privacy Policy
            </a>
            <a href="/terms" className="hover:text-[#F3D778] transition-colors">
              Terms &amp; Conditions
            </a>
            <a href="/refund-policy" className="hover:text-[#F3D778] transition-colors">
              Refund &amp; Cancellation
            </a>
            <a href="/shipping-policy" className="hover:text-[#F3D778] transition-colors">
              Shipping Policy
            </a>
          </div>
          <p className="text-xs text-white/45">
            © 2026 Mirlé. All rights reserved.
          </p>
        </div>
      </footer>

      <CartDrawer />

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#111111] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3D778]">
                  {activeVideo.tag}
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-base font-bold text-white">
                  {activeVideo.title}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const cat = activeVideo.cat;
                    setActiveVideo(null);
                    jumpToCategory(cat);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#B5891B] hover:bg-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Shop {activeVideo.cat}
                </button>
                <button
                  onClick={() => setActiveVideo(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold cursor-pointer"
                  aria-label="Close video"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="bg-black flex items-center justify-center">
              {activeVideo.videoUrl ? (
                <video
                  src={activeVideo.videoUrl}
                  poster={activeVideo.img}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[78vh] object-contain"
                />
              ) : (
                <img
                  src={activeVideo.img}
                  alt={activeVideo.title}
                  className="w-full max-h-[78vh] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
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
