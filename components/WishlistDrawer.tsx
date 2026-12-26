"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Heart, Trash2 } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { PRODUCTS, formatINR } from "@/lib/data";
import { fetchLiveStore, LiveProduct } from "@/lib/storeClient";

export function WishlistDrawer() {
  const { wishlistIds, wishlistOpen, closeWishlist, toggleWishlist } =
    useWishlist();
  const [products, setProducts] = useState<LiveProduct[]>(PRODUCTS);

  useEffect(() => {
    if (wishlistOpen) {
      fetchLiveStore().then((s) => setProducts(s.products));
    }
  }, [wishlistOpen]);

  if (!wishlistOpen) return null;

  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={closeWishlist}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#B5891B] fill-[#B5891B]" />
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold uppercase">
              Wishlist ({saved.length})
            </h2>
          </div>
          <button
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {saved.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 text-black/20 mb-3" />
              <p className="font-semibold text-sm">No saved items yet</p>
              <p className="text-xs text-black/50 mt-1">
                Tap the heart icon on any product to save it here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {saved.map((p) => (
                <div
                  key={p.id}
                  className="flex gap-3.5 pb-4 border-b border-black/8 last:border-b-0"
                >
                  <Link
                    href={`/product/${p.id}`}
                    onClick={closeWishlist}
                    className="w-16 h-20 rounded-lg overflow-hidden bg-[#FAF7F0] shrink-0"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase text-[#B5891B]">
                      {p.brand}
                    </p>
                    <Link
                      href={`/product/${p.id}`}
                      onClick={closeWishlist}
                      className="text-sm font-semibold text-[#111111] hover:underline truncate block"
                    >
                      {p.name}
                    </Link>
                    <p className="text-sm font-bold mt-1">
                      {formatINR(p.price)}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleWishlist(p.id)}
                    aria-label="Remove from wishlist"
                    className="p-1.5 text-black/40 hover:text-red-600 cursor-pointer self-start"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
