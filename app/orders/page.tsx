"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Search,
  Printer,
} from "lucide-react";
import { CartProvider } from "@/context/CartContext";
import { useCustomer } from "@/context/CustomerContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { formatINR } from "@/lib/data";

interface OrderItem {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  item: string;
  total: number;
  paymentMethod: string;
  paymentId?: string;
  status: "Processing" | "Shipped" | "Delivered";
  date: string;
}

function OrdersContent() {
  const router = useRouter();
  const { customer, openSignIn } = useCustomer();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [lookupQuery, setLookupQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const url = customer?.email
      ? `/api/orders?email=${encodeURIComponent(customer.email)}`
      : "/api/orders";
    fetch(url, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.orders)) setOrders(d.orders);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [customer]);

  const displayedOrders = orders.filter((o) => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q)
    );
  });

  const getStepIndex = (status: OrderItem["status"]) => {
    if (status === "Delivered") return 2;
    if (status === "Shipped") return 1;
    return 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF3E0] text-[#111111]">
      <Navbar
        activeCategory="All"
        onSelectCategory={(cat) => router.push(`/category/${cat.toLowerCase()}`)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-10 pb-24">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront
          </Link>
          {!customer && (
            <button
              onClick={openSignIn}
              className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold cursor-pointer"
            >
              Sign In with Google to View Your Orders
            </button>
          )}
        </div>

        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase mb-2">
          My Orders &amp; Tracking
        </h1>
        <p className="text-sm text-black/60 mb-6">
          {customer
            ? `Showing orders for ${customer.name} (${customer.email})`
            : "Search by Order ID (e.g. MRL-9042), Email, or Phone Number."}
        </p>

        {/* Lookup Bar */}
        <div className="flex items-center bg-white border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 mb-8 shadow-xs">
          <Search className="w-4 h-4 text-black/40 mr-2.5 shrink-0" />
          <input
            type="text"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Track by Order ID, Email, or Phone..."
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>

        {loading ? (
          <p className="text-sm text-black/60">Loading orders...</p>
        ) : displayedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-10 text-center">
            <Package className="w-10 h-10 text-black/25 mx-auto mb-3" />
            <p className="font-semibold text-base">No orders found</p>
            <p className="text-xs text-black/55 mt-1 mb-5">
              Place an order from the store and track it live here.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-bold uppercase tracking-wider"
            >
              Shop Mirle
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {displayedOrders.map((o) => {
              const step = getStepIndex(o.status);
              return (
                <div
                  key={o.id}
                  className="bg-white rounded-2xl border border-[#D4AF37]/35 p-5 sm:p-6 shadow-xs space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-black/8">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#B5891B]">
                        Order {o.id} • {o.date}
                      </p>
                      <h2 className="text-base font-bold mt-0.5">{o.item}</h2>
                      <p className="text-xs text-black/60 mt-1">
                        {o.customer} • {o.phone} • {o.address}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold">
                        {formatINR(o.total)}
                      </p>
                      <p className="text-[11px] font-semibold text-black/55">
                        {o.paymentMethod}
                      </p>
                      <button
                        onClick={() => window.print()}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#9A7314] hover:underline cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print Invoice
                      </button>
                    </div>
                  </div>

                  {/* 3-Step Visual Progress Bar */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                    <div
                      className={`p-2.5 rounded-lg border ${
                        step >= 0
                          ? "bg-[#FAF5E8] border-[#B5891B] text-[#111111]"
                          : "bg-black/5 border-transparent text-black/40"
                      }`}
                    >
                      <Clock className="w-4 h-4 mx-auto mb-1 text-[#B5891B]" />
                      Processing
                    </div>
                    <div
                      className={`p-2.5 rounded-lg border ${
                        step >= 1
                          ? "bg-[#FAF5E8] border-[#B5891B] text-[#111111]"
                          : "bg-black/5 border-transparent text-black/40"
                      }`}
                    >
                      <Truck className="w-4 h-4 mx-auto mb-1 text-[#B5891B]" />
                      Shipped
                    </div>
                    <div
                      className={`p-2.5 rounded-lg border ${
                        step >= 2
                          ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                          : "bg-black/5 border-transparent text-black/40"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                      Delivered
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <CartDrawer />
    </div>
  );
}

export default function OrdersPage() {
  return (
    <CartProvider>
      <OrdersContent />
    </CartProvider>
  );
}
