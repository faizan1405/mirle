"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Star } from "lucide-react";
import { Product, formatINR } from "@/lib/data";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { addToCart } = useCart();
  const [hovered, setHovered] = useState(false);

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
      className="group flex flex-col bg-white rounded-xl border border-black/8 overflow-hidden hover:shadow-[0_12px_30px_rgba(252,39,121,0.08)] hover:border-[#FC2779]/30 transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-[#FFF5F8]">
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

        {/* Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#FC2779] text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FC2779]">
            {product.brand}
          </p>
          <h3 className="text-sm sm:text-[15px] font-semibold text-[#111111] leading-snug mt-0.5 line-clamp-1">
            {product.name}
          </h3>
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
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FFF0F5] text-[#FC2779] font-bold text-[11px]">
              {product.rating.toFixed(1)}
              <Star className="w-2.5 h-2.5 fill-[#FC2779]" />
            </span>
            <span>({product.reviews} reviews)</span>
          </div>
        </div>

        {/* Nykaa-style Pink Add to Bag Button */}
        <button
          onClick={() => addToCart(product)}
          className="w-full py-2.5 px-4 rounded-lg bg-[#FC2779] hover:bg-[#E80071] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Add to Bag
        </button>
      </div>
    </motion.article>
  );
}
