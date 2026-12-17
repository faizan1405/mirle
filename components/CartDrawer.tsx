"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/data";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    totalItems,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      clearCart();
      setCheckedOut(false);
      closeCart();
    }, 2200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-[family-name:var(--font-syne)] text-lg font-bold tracking-tight uppercase">
                  Your Bag ({totalItems})
                </h2>
              </div>
              <button
                onClick={closeCart}
                aria-label="Close bag"
                className="p-2 rounded-full hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkedOut ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="w-14 h-14 text-emerald-600 mb-4" />
                  <h3 className="font-[family-name:var(--font-syne)] text-xl font-bold mb-2">
                    Order Confirmed
                  </h3>
                  <p className="text-sm text-black/60 max-w-xs">
                    Thank you for shopping with Mirle. Your curated order is being prepared.
                  </p>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-black/40" />
                  </div>
                  <p className="font-semibold text-base mb-1">Your bag is empty</p>
                  <p className="text-sm text-black/50 max-w-xs">
                    Explore Mirle&apos;s signature fashion, horology, and oud fragrances.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 pb-5 border-b border-black/10 last:border-b-0"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-20 h-24 object-cover rounded-lg bg-[#F5F5F5] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-black/50">
                              {product.brand}
                            </p>
                            <h4 className="text-sm font-semibold text-[#111111] truncate">
                              {product.name}
                            </h4>
                          </div>
                          <button
                            onClick={() => removeFromCart(product.id)}
                            aria-label="Remove item"
                            className="text-black/40 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold mt-1">
                          {formatINR(product.price)}
                        </p>

                        <div className="flex items-center gap-3 mt-3">
                          <div className="inline-flex items-center border border-black/15 rounded-full">
                            <button
                              onClick={() => updateQuantity(product.id, -1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 hover:bg-[#F5F5F5] rounded-l-full cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(product.id, 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 hover:bg-[#F5F5F5] rounded-r-full cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && !checkedOut && (
              <div className="px-6 py-5 border-t border-black/10 bg-[#FAFAFA]">
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-black/60">Subtotal</span>
                  <span className="font-bold text-base">{formatINR(subtotal)}</span>
                </div>
                <p className="text-xs text-black/50 mb-4">
                  Complimentary express shipping &amp; luxury gift packaging included.
                </p>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-sm font-bold tracking-wide transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
