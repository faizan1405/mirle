"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag, Star, Heart } from "lucide-react";
import { Product, formatINR } from "@/lib/data";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [hovered, setHovered] = useState(false);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock === 0;

  const discountPct = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.55,
        delay: (index % 4) * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col bg-white rounded-xl border border-black/8 overflow-hidden hover:shadow-[0_12px_30px_rgba(181,137,27,0.1)] hover:border-[#B5891B]/40 transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-[#FAF7F0]">
        <Link href={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover transition-all duration-700 ease-out ${
              hovered && product.hoverImage
                ? "opacity-0 scale-105"
                : "opacity-100 group-hover:scale-105"
            }`}
          />
          {product.hoverImage && (
            <img
              src={product.hoverImage}
              alt={`${product.name} alternate view`}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                hovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
            />
          )}
        </Link>

        {/* Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#111111] text-[#F3D778] text-[10px] font-bold uppercase tracking-wider shadow-xs pointer-events-none">
            {product.badge}
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? "fill-red-500 text-red-500" : "text-[#111111]"
            }`}
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B5891B]">
            {product.brand}
          </p>
          <Link href={`/product/${product.id}`}>
            <h3 className="text-sm sm:text-[15px] font-semibold text-[#111111] hover:text-[#B5891B] leading-snug mt-0.5 line-clamp-1 transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-black/55 line-clamp-1 mt-0.5">
            {product.description}
          </p>

          {/* Price Row */}
          <div className="flex items-center flex-wrap gap-2 mt-2.5">
            <span className="text-base font-bold text-[#111111]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-xs text-black/40 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  {discountPct}% Off
                </span>
              </>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2 text-xs text-black/60">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FAF5E8] text-[#B5891B] font-bold text-[11px]">
              {product.rating.toFixed(1)}
              <Star className="w-2.5 h-2.5 fill-[#B5891B]" />
            </span>
            <span>({product.reviews} reviews)</span>
          </div>
        </div>

        {/* Add to Bag Button */}
        <button
          onClick={() => addToCart(product)}
          disabled={outOfStock}
          className="w-full py-2.5 px-4 rounded-lg bg-[#111111] hover:bg-[#B5891B] disabled:bg-black/25 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          {outOfStock ? "Out of Stock" : "Add to Bag"}
        </button>
      </div>
    </motion.article>
  );
}
