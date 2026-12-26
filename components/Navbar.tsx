"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, Menu, X, Sparkles, ChevronDown, User, LogOut, Heart, Package } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomer } from "@/context/CustomerContext";
import { useWishlist } from "@/context/WishlistContext";
import { CATEGORIES } from "@/lib/data";
import { fetchLiveStore } from "@/lib/storeClient";

interface NavbarProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const MEGA_MENU_DATA: Record<
  string,
  { columns: { title: string; items: string[] }[]; featuredTitle: string; featuredImage: string }
> = {
  Fashion: {
    columns: [
      { title: "Women's Atelier", items: ["Silk Trench Coats", "Evening Gowns", "Cashmere Wraps", "Tailored Blazers"] },
      { title: "Curated Edits", items: ["New Arrivals", "Signature Collection", "Bridal & Couture"] },
    ],
    featuredTitle: "Aurelia Silk Edit",
    featuredImage: "/images/products/item-1.jpeg",
  },
  Watches: {
    columns: [
      { title: "Horology", items: ["Automatic Chronographs", "Ultra-Thin Dress", "Limited Editions"] },
      { title: "By Material", items: ["18k Gold Plated", "Sapphire Crystal", "Alligator Leather"] },
    ],
    featuredTitle: "Maison Valerius",
    featuredImage: "/images/products/item-3.jpeg",
  },
  Fragrances: {
    columns: [
      { title: "Haute Parfumerie", items: ["Oud Imperial Extrait", "Amber & Rose Elixir", "Saffron & Musk"] },
      { title: "Formats", items: ["100ml Crystal", "75ml Travel", "Discovery Sets"] },
    ],
    featuredTitle: "Mirle Parfums",
    featuredImage: "/images/products/item-5.jpeg",
  },
  Accessories: {
    columns: [
      { title: "Leather Goods", items: ["Weekender Duffles", "Travel Organizers", "Brass-Lock Totes"] },
      { title: "Craftsmanship", items: ["Italian Calfskin", "Suede Lined"] },
    ],
    featuredTitle: "Palace Leather",
    featuredImage: "/images/products/item-7.jpeg",
  },
  Lifestyle: {
    columns: [
      { title: "VIP Concierge", items: ["Annual Travel Pass", "Private Lounge Access", "Chauffeur Transfers"] },
      { title: "Gifting", items: ["Luxury Gift Boxes", "Bespoke Hampers"] },
    ],
    featuredTitle: "Mirle Concierge",
    featuredImage: "/images/products/item-6.jpeg",
  },
};

export function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const router = useRouter();
  const { totalItems, openCart } = useCart();
  const { customer, openSignIn, signOut } = useCustomer();
  const { wishlistIds, openWishlist } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [navCategories, setNavCategories] = useState<
    { name: string; count: number }[]
  >(CATEGORIES.map((c) => ({ name: c.name, count: c.count })));

  useEffect(() => {
    fetchLiveStore().then((store) => {
      const allCount = store.products.length;
      setNavCategories([
        { name: "All", count: allCount },
        ...store.categories.map((c) => ({ name: c.name, count: c.count })),
      ]);
    });
  }, []);

  const handleCatClick = (cat: string) => {
    onSelectCategory(cat);
    setHoveredCat(null);
    setMobileOpen(false);
    router.push(`/category/${cat.toLowerCase()}`);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full bg-[#FAF3E0]/95 backdrop-blur-md border-b border-[#D4AF37]/25 shadow-[0_2px_12px_rgba(181,137,27,0.08)]"
      onMouseLeave={() => setHoveredCat(null)}
    >
      {/* Top Luxury Offer Strip */}
      <div className="bg-[#111111] text-[#F3D778] text-[11px] sm:text-xs font-medium px-4 sm:px-8 py-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          MIRLE LUXE BONANZA — Complimentary Gift &amp; Express Delivery Above ₹15,000
        </span>
        <div className="hidden sm:flex items-center gap-4 text-white/90 shrink-0">
          <Link href="/orders" className="hover:text-[#F3D778] transition-colors inline-flex items-center gap-1">
            <Package className="w-3 h-3" />
            My Orders
          </Link>
          <span>|</span>
          <a href="#featured" className="hover:text-[#F3D778] transition-colors">
            Luxe Edits
          </a>
          <span>|</span>
          <a href="#videos" className="hover:text-[#F3D778] transition-colors">
            Videos
          </a>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-[family-name:var(--font-syne)] text-2xl sm:text-[26px] font-extrabold tracking-tight uppercase text-[#111111] hover:text-[#9A7314] transition-colors shrink-0"
        >
          MIRLE
        </Link>

        {/* Category Links with Mega-Menu Trigger */}
        <nav className="hidden lg:flex items-center gap-6">
          {navCategories.map((cat) => {
            const isActive = activeCategory === cat.name;
            const hasMega = Boolean(MEGA_MENU_DATA[cat.name]);
            return (
              <button
                key={cat.name}
                onMouseEnter={() =>
                  setHoveredCat(hasMega ? cat.name : null)
                }
                onClick={() => handleCatClick(cat.name)}
                className={`relative text-sm font-semibold transition-colors py-2 inline-flex items-center gap-1 cursor-pointer ${
                  isActive || hoveredCat === cat.name
                    ? "text-[#9A7314]"
                    : "text-[#111111]/80 hover:text-[#9A7314]"
                }`}
              >
                {cat.name}
                {hasMega && <ChevronDown className="w-3.5 h-3.5 opacity-60" />}
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#B5891B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Search + Bag */}
        <div className="flex items-center gap-3 flex-1 lg:flex-initial justify-end">
          <div className="flex items-center bg-white/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B5891B]/35 border border-[#D4AF37]/30 rounded-lg px-3 py-2 w-full max-w-[260px] sm:max-w-[300px] transition-all">
            <Search className="w-4 h-4 text-black/45 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search on Mirle..."
              className="bg-transparent text-sm outline-none w-full placeholder:text-black/45"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="text-black/45 hover:text-black ml-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {customer ? (
            <div className="hidden sm:flex items-center gap-2 bg-[#F5E9C9] border border-[#D4AF37]/40 rounded-full px-3 py-1.5 text-xs font-bold shrink-0">
              <User className="w-3.5 h-3.5 text-[#9A7314]" />
              <span className="max-w-[90px] truncate">{customer.name.split(" ")[0]}</span>
              <button
                onClick={signOut}
                title="Sign Out"
                aria-label="Sign Out"
                className="text-black/45 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={openSignIn}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}

          <button
            onClick={openWishlist}
            aria-label="Open wishlist"
            className="relative p-2.5 rounded-full hover:bg-[#F3E5C0] text-[#111111] transition-colors cursor-pointer shrink-0"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111111] text-[#F3D778] text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative p-2.5 rounded-full hover:bg-[#F3E5C0] text-[#111111] transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B5891B] text-white text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full hover:bg-[#F3E5C0] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* NYKAA-STYLE FULL-WIDTH MEGA MENU */}
      {hoveredCat && MEGA_MENU_DATA[hoveredCat] && (
        <div className="hidden lg:block absolute left-0 right-0 bg-[#FAF3E0] border-t border-b border-[#D4AF37]/30 shadow-xl z-50">
          <div className="max-w-[1440px] mx-auto px-8 py-6 grid grid-cols-12 gap-6">
            <div className="col-span-8 grid grid-cols-2 gap-6">
              {MEGA_MENU_DATA[hoveredCat].columns.map((col) => (
                <div key={col.title}>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#9A7314] mb-3">
                    {col.title}
                  </h4>
                  <ul className="space-y-2">
                    {col.items.map((item) => (
                      <li key={item}>
                        <button
                          onClick={() => handleCatClick(hoveredCat)}
                          className="text-sm text-[#111111]/80 hover:text-[#9A7314] hover:underline cursor-pointer"
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="col-span-4">
              <div
                onClick={() => handleCatClick(hoveredCat)}
                className="relative h-40 rounded-xl overflow-hidden cursor-pointer group"
              >
                <img
                  src={MEGA_MENU_DATA[hoveredCat].featuredImage}
                  alt={MEGA_MENU_DATA[hoveredCat].featuredTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#F3D778]">
                    Featured
                  </p>
                  <p className="font-[family-name:var(--font-syne)] text-base font-bold">
                    {MEGA_MENU_DATA[hoveredCat].featuredTitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D4AF37]/25 bg-[#FAF3E0] px-4 py-3 flex flex-col gap-1.5">
          {navCategories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCatClick(cat.name)}
              className={`text-left py-2 px-3 rounded-lg text-sm font-semibold ${
                activeCategory === cat.name
                  ? "bg-[#B5891B] text-white"
                  : "text-black/80 hover:bg-[#F3E5C0]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
