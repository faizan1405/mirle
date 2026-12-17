"use client";

import React, { useState } from "react";
import { Search, ShoppingBag, Menu, X, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/lib/data";

interface NavbarProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCatClick = (cat: string) => {
    onSelectCategory(cat);
    setMobileOpen(false);
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-black/8 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Top Luxury Offer Strip */}
      <div className="bg-[#111111] text-[#F3D778] text-[11px] sm:text-xs font-medium px-4 sm:px-8 py-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          BEAUTY &amp; LUXURY BONANZA — Complimentary Gift &amp; Express Delivery Above ₹15,000
        </span>
        <div className="hidden sm:flex items-center gap-4 text-white/90 shrink-0">
          <a href="#featured" className="hover:text-white transition-colors">
            Luxe Edits
          </a>
          <span>|</span>
          <a href="#catalog" className="hover:text-white transition-colors">
            Offers
          </a>
          <span>|</span>
          <a href="/admin" className="hover:text-white transition-colors">
            Admin
          </a>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <a
          href="#"
          className="font-[family-name:var(--font-syne)] text-2xl sm:text-[26px] font-extrabold tracking-tight uppercase text-[#111111] shrink-0"
        >
          MIRLE
        </a>

        {/* Category Links */}
        <nav className="hidden lg:flex items-center gap-6">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => handleCatClick(cat.name)}
                className={`relative text-sm font-semibold transition-colors py-1 cursor-pointer ${
                  isActive
                    ? "text-[#B5891B]"
                    : "text-[#111111]/75 hover:text-[#B5891B]"
                }`}
              >
                {cat.name}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#B5891B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Search + Bag */}
        <div className="flex items-center gap-3 flex-1 lg:flex-initial justify-end">
          <div className="flex items-center bg-[#F4F4F5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B5891B]/30 border border-transparent focus-within:border-[#B5891B]/40 rounded-lg px-3 py-2 w-full max-w-[260px] sm:max-w-[300px] transition-all">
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

          <button
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative p-2.5 rounded-full hover:bg-[#FAF5E8] text-[#111111] hover:text-[#B5891B] transition-colors cursor-pointer shrink-0"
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
            className="lg:hidden p-2 rounded-full hover:bg-[#F4F4F5] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-black/5 bg-white px-4 py-3 flex flex-col gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCatClick(cat.name)}
              className={`text-left py-2 px-3 rounded-lg text-sm font-semibold ${
                activeCategory === cat.name
                  ? "bg-[#B5891B] text-white"
                  : "text-black/80 hover:bg-[#FAF5E8]"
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
