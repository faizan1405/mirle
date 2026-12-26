"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Sparkles,
  Plus,
  Minus,
} from "lucide-react";
import { CartProvider, useCart } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS, formatINR } from "@/lib/data";
import { fetchLiveStore, LiveProduct } from "@/lib/storeClient";

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, openCart } = useCart();

  const [liveProducts, setLiveProducts] = useState<LiveProduct[]>(PRODUCTS);

  useEffect(() => {
    fetchLiveStore().then((store) => setLiveProducts(store.products));
  }, []);

  const productId = typeof params?.id === "string" ? params.id : "";
  const product = liveProducts.find((p) => p.id === productId) || liveProducts[0];

  const gallery = [product.image, product.hoverImage].filter(Boolean) as string[];
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [qty, setQty] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const variants = product.variants && product.variants.length > 0 ? product.variants : ["Standard"];
  const stockCount = product.stock ?? 25;
  const outOfStock = stockCount === 0;

  const discountPct = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : null;

  const relatedProducts = liveProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = (buyNow = false) => {
    for (let i = 0; i < qty; i++) {
      addToCart(product);
    }
    if (buyNow) openCart();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF3E0] text-[#111111]">
      <Navbar
        activeCategory={product.category}
        onSelectCategory={(cat) => router.push(`/category/${cat.toLowerCase()}`)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 pb-24">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-black/60">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#9A7314]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/category/${product.category.toLowerCase()}`}
            className="hover:text-[#9A7314] uppercase"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#9A7314] truncate max-w-[220px]">
            {product.name}
          </span>
        </div>

        {/* Product Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white/80 rounded-2xl border border-[#D4AF37]/30 p-5 sm:p-8 shadow-xs">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative aspect-[4/4.3] w-full rounded-xl overflow-hidden bg-[#FAF7F0]">
              <img
                src={gallery[selectedImg] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-[#111111] text-[#F3D778] text-xs font-bold uppercase tracking-wider">
                  {product.badge}
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-3">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(idx)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                      selectedImg === idx
                        ? "border-[#B5891B]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#B5891B]">
                {product.brand}
              </p>
              <h1 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111111] mt-1">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-3">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAF5E8] text-[#B5891B] text-xs font-bold">
                  {product.rating.toFixed(1)}
                  <Star className="w-3 h-3 fill-[#B5891B]" />
                </span>
                <span className="text-xs text-black/60 font-medium">
                  {product.reviews} Verified Reviews
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mt-5 pb-5 border-b border-black/10">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-base text-black/40 line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-sm font-bold text-emerald-600">
                      {discountPct}% Off
                    </span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-black/75 leading-relaxed mt-5">
                {product.description}
              </p>
              <p className="text-xs text-black/55 mt-3">
                Sold by: <span className="font-semibold text-[#111111]">{product.seller}</span>
              </p>

              {/* Quantity, Variants & Stock + CTAs */}
              <div className="mt-7 space-y-4">
                {/* Variants */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-black/70 mb-2">
                    Select Variant
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((v, idx) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(idx)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          selectedVariant === idx
                            ? "border-[#B5891B] bg-[#111111] text-[#F3D778]"
                            : "border-black/15 bg-[#FAF8F5] text-black/75 hover:border-black/40"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-black/70">
                      Quantity
                    </span>
                    <div className="inline-flex items-center border border-black/15 rounded-lg bg-[#FAF8F5]">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="p-2 hover:bg-black/5 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 text-sm font-bold">{qty}</span>
                      <button
                        onClick={() => setQty((q) => Math.min(stockCount || 1, q + 1))}
                        className="p-2 hover:bg-black/5 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      outOfStock ? "text-red-600" : "text-emerald-700"
                    }`}
                  >
                    {outOfStock
                      ? "Out of Stock"
                      : stockCount <= 5
                      ? `Only ${stockCount} left in stock`
                      : `In Stock (${stockCount} available)`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => handleAdd(false)}
                    disabled={outOfStock}
                    className="py-3.5 px-6 rounded-lg bg-[#111111] hover:bg-[#B5891B] disabled:bg-black/25 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {outOfStock ? "Out of Stock" : "Add to Bag"}
                  </button>
                  <button
                    onClick={() => handleAdd(true)}
                    disabled={outOfStock}
                    className="py-3.5 px-6 rounded-lg bg-[#B5891B] hover:bg-[#9A7314] disabled:bg-black/20 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Buy Now (COD / Razorpay)
                  </button>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-3 mt-8 pt-6 border-t border-black/10 text-xs text-black/70">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#B5891B] shrink-0" />
                <span>Free Express Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B5891B] shrink-0" />
                <span>100% Authentic Luxury</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16">
          <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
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

export default function ProductPage() {
  return (
    <CartProvider>
      <Suspense fallback={null}>
        <ProductDetailContent />
      </Suspense>
    </CartProvider>
  );
}
