"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  CreditCard,
  Banknote,
  Loader2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/data";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    method: string;
    note?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const finishOrder = (id: string, method: string, note?: string) => {
    setConfirmedOrder({ id, method, note });
    setTimeout(() => {
      clearCart();
      setConfirmedOrder(null);
      closeCart();
    }, 2800);
  };

  const handleCheckout = async () => {
    setErrorMsg(null);
    if (paymentMethod === "cod") {
      finishOrder(`MRL-${Math.floor(1000 + Math.random() * 9000)}`, "Cash on Delivery");
      return;
    }

    // Razorpay Flow
    setProcessing(true);
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: subtotal }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not start Razorpay checkout.");
        setProcessing(false);
        return;
      }

      if (!data.configured) {
        // Keys not added yet — show clear demo confirmation
        setProcessing(false);
        finishOrder(
          `MRL-RZP-${Math.floor(1000 + Math.random() * 9000)}`,
          "Razorpay (Test Mode)",
          "Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Vercel to enable live popup."
        );
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrorMsg("Failed to load Razorpay SDK. Please try again.");
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "MIRLE",
        description: `Mirle Order (${totalItems} items)`,
        order_id: data.orderId,
        theme: { color: "#B5891B" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.verified) {
            finishOrder(response.razorpay_payment_id, "Razorpay Online");
          } else {
            setErrorMsg("Payment verification failed. Please contact support.");
          }
        },
      });
      rzp.open();
    } catch {
      setErrorMsg("Network error while initializing payment.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />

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
              {confirmedOrder ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="w-14 h-14 text-emerald-600 mb-4" />
                  <h3 className="font-[family-name:var(--font-syne)] text-xl font-bold mb-1">
                    Order Confirmed
                  </h3>
                  <p className="text-xs font-bold text-[#B5891B] uppercase tracking-wider mb-2">
                    {confirmedOrder.id} • {confirmedOrder.method}
                  </p>
                  <p className="text-sm text-black/60 max-w-xs">
                    {confirmedOrder.note ||
                      "Thank you for shopping with Mirle. Your curated order is being prepared."}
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

            {/* Footer with Payment Method Selector */}
            {items.length > 0 && !confirmedOrder && (
              <div className="px-6 py-5 border-t border-black/10 bg-[#FAFAFA] space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-black/60 mb-2">
                    Select Payment Method
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        paymentMethod === "cod"
                          ? "border-[#B5891B] bg-[#FAF5E8] text-[#111111]"
                          : "border-black/15 bg-white text-black/70 hover:border-black/30"
                      }`}
                    >
                      <Banknote className="w-4 h-4 text-[#B5891B]" />
                      Cash on Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("razorpay")}
                      className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        paymentMethod === "razorpay"
                          ? "border-[#B5891B] bg-[#FAF5E8] text-[#111111]"
                          : "border-black/15 bg-white text-black/70 hover:border-black/30"
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#B5891B]" />
                      Razorpay Online
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-black/60">Subtotal</span>
                  <span className="font-bold text-base">{formatINR(subtotal)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={processing}
                  className="w-full py-3.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] disabled:opacity-60 text-white text-sm font-bold tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {paymentMethod === "cod"
                    ? "Place COD Order"
                    : "Pay with Razorpay"}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
