"use client";

import React, { useState, useEffect } from "react";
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
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomer } from "@/context/CustomerContext";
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

  const { customer, openSignIn } = useCustomer();

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [custCity, setCustCity] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const finalTotal = Math.max(1, subtotal - (appliedCoupon?.discount || 0));

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({ code: data.coupon.code, discount: data.discount });
        setCouponMsg(`Applied ${data.coupon.code}: -${formatINR(data.discount)}`);
      } else {
        setAppliedCoupon(null);
        setCouponMsg(data.error || "Invalid coupon");
      }
    } catch {
      setCouponMsg("Could not verify coupon");
    }
  };

  useEffect(() => {
    if (customer) {
      setCustName((prev) => prev || customer.name);
      setCustPhone((prev) => prev || customer.phone);
      setCustEmail((prev) => prev || customer.email);
      setCustAddress((prev) => prev || customer.address);
      setCustCity((prev) => prev || customer.city);
    }
  }, [customer]);
  const [verifying, setVerifying] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    orderId?: string;
    amount: number;
    method: string;
    note?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const finishOrder = async (
    id: string,
    method: string,
    amountPaid: number,
    orderId?: string,
    note?: string
  ) => {
    const itemSummary = items
      .map((i) => `${i.product.name}${i.quantity > 1 ? ` x${i.quantity}` : ""}`)
      .join(", ");

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          customer: custName.trim(),
          email: custEmail.trim(),
          phone: custPhone.trim(),
          address: `${custAddress.trim()}${custCity.trim() ? `, ${custCity.trim()}` : ""}`,
          city: custCity.trim() || "India",
          item: itemSummary || "Mirlé Order",
          itemsCount: totalItems,
          total: amountPaid,
          discount: appliedCoupon?.discount,
          couponCode: appliedCoupon?.code,
          paymentMethod: method,
          paymentId: orderId || id,
        }),
      });
    } catch {
      // ignore network error on order log
    }

    setConfirmedOrder({ id, orderId, amount: amountPaid, method, note });
    setAppliedCoupon(null);
    setCouponInput("");
    clearCart();
  };

  const handleCheckout = async () => {
    setErrorMsg(null);
    if (!custName.trim() || !custPhone.trim() || !custAddress.trim()) {
      setErrorMsg("Please enter your Name, Phone Number, and Delivery Address.");
      return;
    }
    const currentAmount = finalTotal;
    if (paymentMethod === "cod") {
      await finishOrder(
        `MRL-${Math.floor(1000 + Math.random() * 9000)}`,
        "Cash on Delivery",
        currentAmount
      );
      return;
    }

    // Razorpay Flow
    setProcessing(true);
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: currentAmount }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not start Razorpay checkout.");
        setProcessing(false);
        return;
      }

      if (!data.configured) {
        setProcessing(false);
        finishOrder(
          `MRL-RZP-${Math.floor(1000 + Math.random() * 9000)}`,
          "Razorpay (Test Mode)",
          currentAmount,
          undefined,
          "Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in environment variables for live popup."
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
        name: "MIRLÉ",
        description: `Mirlé Order (${totalItems} items)`,
        order_id: data.orderId,
        theme: { color: "#B5891B" },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setVerifying(true);
          setErrorMsg(null);
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.verified) {
              finishOrder(
                response.razorpay_payment_id,
                "Razorpay Verified",
                currentAmount,
                response.razorpay_order_id,
                "Your payment has been cryptographically verified and your order is confirmed."
              );
            } else {
              setErrorMsg(
                verifyData.error ||
                  "Payment signature verification failed. Please contact support."
              );
            }
          } catch {
            setErrorMsg("Network error while verifying payment.");
          } finally {
            setVerifying(false);
            setProcessing(false);
          }
        },
      });
      rzp.open();
    } catch {
      setErrorMsg("Network error while initializing payment.");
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
              {verifying ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <Loader2 className="w-12 h-12 text-[#B5891B] animate-spin mb-4" />
                  <h3 className="font-[family-name:var(--font-syne)] text-lg font-bold mb-1">
                    Verifying Payment...
                  </h3>
                  <p className="text-xs text-black/60">
                    Confirming signature with Razorpay securely.
                  </p>
                </div>
              ) : confirmedOrder ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <CheckCircle2 className="w-16 h-16 text-emerald-600 mb-4" />
                  <h3 className="font-[family-name:var(--font-syne)] text-xl font-extrabold uppercase mb-1">
                    {confirmedOrder.method === "Razorpay Verified"
                      ? "Payment Verified!"
                      : "Order Confirmed!"}
                  </h3>
                  <p className="text-xs font-bold text-[#B5891B] uppercase tracking-wider mb-4">
                    {confirmedOrder.method} • {formatINR(confirmedOrder.amount)}
                  </p>

                  <div className="w-full bg-[#FAF8F5] border border-black/10 rounded-xl p-4 text-left text-xs space-y-2 mb-5">
                    <div className="flex justify-between gap-2">
                      <span className="text-black/55">Payment / Ref ID:</span>
                      <span className="font-mono font-bold text-[#111111] break-all">
                        {confirmedOrder.id}
                      </span>
                    </div>
                    {confirmedOrder.orderId && (
                      <div className="flex justify-between gap-2">
                        <span className="text-black/55">Razorpay Order ID:</span>
                        <span className="font-mono font-semibold text-[#111111] break-all">
                          {confirmedOrder.orderId}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-black/55">Amount:</span>
                      <span className="font-bold text-emerald-700">
                        {formatINR(confirmedOrder.amount)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-black/60 max-w-xs mb-6">
                    {confirmedOrder.note ||
                      "Thank you for shopping with Mirlé. Your curated order is being prepared."}
                  </p>

                  <button
                    onClick={() => {
                      setConfirmedOrder(null);
                      closeCart();
                    }}
                    className="w-full py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-black/40" />
                  </div>
                  <p className="font-semibold text-base mb-1">Your bag is empty</p>
                  <p className="text-sm text-black/50 max-w-xs">
                    Explore Mirlé&apos;s signature fashion, horology, and oud fragrances.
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

            {/* Footer with Delivery Details & Payment Method Selector */}
            {items.length > 0 && !confirmedOrder && !verifying && (
              <div className="px-6 py-4 border-t border-black/10 bg-[#FAFAFA] space-y-3 max-h-[54vh] overflow-y-auto">
                {/* Delivery Details */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-black/60">
                      Delivery Details
                    </p>
                    {!customer && (
                      <button
                        type="button"
                        onClick={openSignIn}
                        className="text-[11px] font-bold text-[#B5891B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <User className="w-3 h-3" /> Sign in with Google
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="Full Name *"
                      className="bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                    />
                    <input
                      type="tel"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      placeholder="Phone Number *"
                      className="bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                    />
                  </div>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="Email Address (for receipt)"
                    className="w-full bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={custAddress}
                      onChange={(e) => setCustAddress(e.target.value)}
                      placeholder="Full Delivery Address *"
                      className="col-span-2 bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                    />
                    <input
                      type="text"
                      value={custCity}
                      onChange={(e) => setCustCity(e.target.value)}
                      placeholder="City"
                      className="bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                    />
                  </div>
                </div>

                {/* Coupon Code */}
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. MIRLE10)"
                      className="flex-1 bg-white border border-black/15 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#B5891B]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-1.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <p
                      className={`text-[11px] font-semibold ${
                        appliedCoupon ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {couponMsg}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1.5">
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
                  <span className="text-black/60">
                    {appliedCoupon ? `Total (${appliedCoupon.code} applied)` : "Subtotal"}
                  </span>
                  <span className="font-bold text-base">{formatINR(finalTotal)}</span>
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
