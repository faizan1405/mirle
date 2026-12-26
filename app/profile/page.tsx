"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  MapPin,
  LogOut,
  Package,
  Heart,
  Clock,
  Truck,
  CheckCircle2,
  Printer,
  ArrowLeft,
  Save,
} from "lucide-react";
import { CartProvider } from "@/context/CartContext";
import { useCustomer } from "@/context/CustomerContext";
import { useWishlist } from "@/context/WishlistContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { PRODUCTS, formatINR } from "@/lib/data";
import { fetchLiveStore, LiveProduct } from "@/lib/storeClient";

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

function ProfileContent() {
  const router = useRouter();
  const { customer, openSignIn, signIn, signOut } = useCustomer();
  const { wishlistIds, openWishlist } = useWishlist();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [products, setProducts] = useState<LiveProduct[]>(PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");

  // Editable Profile Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    fetchLiveStore().then((s) => setProducts(s.products));
  }, []);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
      setAddress(customer.address);
      setCity(customer.city);
      setPincode(customer.pincode);

      fetch(`/api/orders?email=${encodeURIComponent(customer.email)}`, {
        cache: "no-store",
      })
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.orders)) setOrders(d.orders);
        })
        .catch(() => {});
    } else {
      setOrders([]);
    }
  }, [customer]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    signIn({
      ...customer,
      name: name.trim() || customer.name,
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim() || "India",
      pincode: pincode.trim(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const getStepIndex = (status: OrderItem["status"]) => {
    if (status === "Delivered") return 2;
    if (status === "Shipped") return 1;
    return 0;
  };

  const wishlistedProducts = products.filter((p) =>
    wishlistIds.includes(p.id)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF3E0] text-[#111111]">
      <Navbar
        activeCategory="All"
        onSelectCategory={(cat) => router.push(`/category/${cat.toLowerCase()}`)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 pb-24">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront
          </Link>
        </div>

        {!customer ? (
          <div className="bg-white rounded-2xl border border-[#D4AF37]/35 p-10 text-center max-w-lg mx-auto shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#111111] text-[#F3D778] flex items-center justify-center mx-auto mb-4">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase mb-2">
              My Profile
            </h1>
            <p className="text-sm text-black/60 mb-6">
              Sign in with Google or Email to manage your profile, view order history, track deliveries, and access saved wishlist items.
            </p>
            <button
              onClick={openSignIn}
              className="px-7 py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Sign In / Continue with Google
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header + Logout */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#D4AF37]/35 p-6 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#111111] text-[#F3D778] flex items-center justify-center text-xl font-extrabold shrink-0">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase">
                    {customer.name}
                  </h1>
                  <p className="text-xs text-black/60 flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-[#B5891B]" />
                    {customer.email}
                  </p>
                </div>
              </div>

              <button
                onClick={signOut}
                className="px-5 py-2.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer w-fit transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>

            {/* Profile Details Form + Quick Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 bg-white rounded-2xl border border-[#D4AF37]/30 p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase">
                    Account &amp; Delivery Details
                  </h2>
                  {savedToast && (
                    <span className="text-xs font-bold text-emerald-600">
                      Profile Saved!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
                      <Phone className="w-3.5 h-3.5 text-black/40 mr-2" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="w-full text-sm outline-none bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                    Saved Delivery Address
                  </label>
                  <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
                    <MapPin className="w-3.5 h-3.5 text-black/40 mr-2" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Street / Landmark"
                      className="w-full text-sm outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Details
                </button>
              </form>

              {/* Summary & Wishlist Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-5">
                    <Package className="w-5 h-5 text-[#B5891B] mb-2" />
                    <p className="text-2xl font-extrabold">{orders.length}</p>
                    <p className="text-xs text-black/55">Total Orders</p>
                  </div>
                  <div
                    onClick={openWishlist}
                    className="bg-white rounded-2xl border border-[#D4AF37]/30 p-5 cursor-pointer hover:border-[#B5891B] transition-colors"
                  >
                    <Heart className="w-5 h-5 text-[#B5891B] mb-2" />
                    <p className="text-2xl font-extrabold">
                      {wishlistedProducts.length}
                    </p>
                    <p className="text-xs text-black/55">Saved Wishlist →</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order History Section */}
            <div className="space-y-4">
              <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold uppercase">
                Order History ({orders.length})
              </h2>

              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-8 text-center">
                  <Package className="w-9 h-9 text-black/25 mx-auto mb-2" />
                  <p className="text-sm font-semibold">No orders placed yet</p>
                  <Link
                    href="/"
                    className="mt-4 inline-block px-5 py-2 rounded-lg bg-[#111111] text-white text-xs font-bold uppercase"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => {
                    const step = getStepIndex(o.status);
                    return (
                      <div
                        key={o.id}
                        className="bg-white rounded-2xl border border-[#D4AF37]/35 p-5 shadow-xs space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-black/8">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#B5891B]">
                              Order {o.id} • {o.date}
                            </p>
                            <h3 className="text-base font-bold mt-0.5">
                              {o.item}
                            </h3>
                            <p className="text-xs text-black/60 mt-1">
                              {o.address}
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
                              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#9A7314] hover:underline cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" /> Print Invoice
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                          <div
                            className={`p-2 rounded-lg border ${
                              step >= 0
                                ? "bg-[#FAF5E8] border-[#B5891B]"
                                : "bg-black/5 border-transparent text-black/40"
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 mx-auto mb-0.5 text-[#B5891B]" />
                            Processing
                          </div>
                          <div
                            className={`p-2 rounded-lg border ${
                              step >= 1
                                ? "bg-[#FAF5E8] border-[#B5891B]"
                                : "bg-black/5 border-transparent text-black/40"
                            }`}
                          >
                            <Truck className="w-3.5 h-3.5 mx-auto mb-0.5 text-[#B5891B]" />
                            Shipped
                          </div>
                          <div
                            className={`p-2 rounded-lg border ${
                              step >= 2
                                ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                                : "bg-black/5 border-transparent text-black/40"
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mx-auto mb-0.5 text-emerald-600" />
                            Delivered
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <CartDrawer />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <CartProvider>
      <ProfileContent />
    </CartProvider>
  );
}
