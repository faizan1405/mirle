"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Plus,
  Trash2,
  ArrowLeft,
  Search,
  TrendingUp,
  IndianRupee,
  X,
} from "lucide-react";
import { PRODUCTS, Product, CATEGORIES, formatINR } from "@/lib/data";

interface Order {
  id: string;
  customer: string;
  item: string;
  total: number;
  status: "Delivered" | "Shipped" | "Processing";
  date: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: "MRL-9042",
    customer: "Aarav Mehta",
    item: "Sovereign Chronograph 41mm",
    total: 125000,
    status: "Delivered",
    date: "17 Dec 2026",
  },
  {
    id: "MRL-9041",
    customer: "Zoya Khan",
    item: "Oud Imperial Extrait 100ml",
    total: 18900,
    status: "Shipped",
    date: "17 Dec 2026",
  },
  {
    id: "MRL-9040",
    customer: "Kabir Malhotra",
    item: "Aurelia Silk Trench Coat",
    total: 48500,
    status: "Processing",
    date: "16 Dec 2026",
  },
  {
    id: "MRL-9039",
    customer: "Nisha Verma",
    item: "Royal Emerald Velvet Gown",
    total: 62000,
    status: "Delivered",
    date: "15 Dec 2026",
  },
];

export default function AdminPage() {
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  // New Product Form State
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("Mirle Atelier");
  const [newCategory, setNewCategory] =
    useState<Product["category"]>("Fragrances");
  const [newPrice, setNewPrice] = useState("");
  const [newBadge, setNewBadge] = useState("New Arrival");
  const [newDesc, setNewDesc] = useState("");

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;

    const created: Product = {
      id: `mirle-${Date.now()}`,
      name: newName.trim(),
      brand: newBrand.trim() || "Mirle Atelier",
      category: newCategory,
      price: Number(newPrice),
      rating: 4.9,
      reviews: 1,
      badge: newBadge.trim() || undefined,
      image: "/images/products/item-1.jpeg",
      hoverImage: "/images/products/item-2.jpeg",
      description:
        newDesc.trim() || "Curated luxury edition from Mirle Atelier.",
      seller: "Mirle Official",
    };

    setProducts([created, ...products]);
    setNewName("");
    setNewPrice("");
    setNewDesc("");
    setShowAddModal(false);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const cycleOrderStatus = (id: string) => {
    const nextMap: Record<Order["status"], Order["status"]> = {
      Processing: "Shipped",
      Shipped: "Delivered",
      Delivered: "Processing",
    };
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: nextMap[o.status] } : o))
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111111]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-black/10 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/60 hover:text-[#B5891B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Storefront
          </Link>
          <span className="text-black/20">|</span>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-[#B5891B]" />
            <h1 className="font-[family-name:var(--font-syne)] text-lg font-extrabold tracking-tight uppercase">
              MIRLE ADMIN
            </h1>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-black/8 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase tracking-wider">
              <span>Total Revenue</span>
              <IndianRupee className="w-4 h-4 text-[#B5891B]" />
            </div>
            <p className="text-2xl font-extrabold mt-2">₹14,82,400</p>
            <p className="text-xs text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> +18.4% this month
            </p>
          </div>

          <div className="bg-white rounded-xl border border-black/8 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase tracking-wider">
              <span>Active Products</span>
              <Package className="w-4 h-4 text-[#B5891B]" />
            </div>
            <p className="text-2xl font-extrabold mt-2">{products.length}</p>
            <p className="text-xs text-black/50 mt-1">Across 5 luxury categories</p>
          </div>

          <div className="bg-white rounded-xl border border-black/8 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase tracking-wider">
              <span>Total Orders</span>
              <ShoppingCart className="w-4 h-4 text-[#B5891B]" />
            </div>
            <p className="text-2xl font-extrabold mt-2">{orders.length + 138}</p>
            <p className="text-xs text-emerald-600 font-semibold mt-1">
              +12 new today
            </p>
          </div>

          <div className="bg-white rounded-xl border border-black/8 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase tracking-wider">
              <span>Avg. Order Value</span>
              <TrendingUp className="w-4 h-4 text-[#B5891B]" />
            </div>
            <p className="text-2xl font-extrabold mt-2">₹10,439</p>
            <p className="text-xs text-black/50 mt-1">Mirle Luxe Tier</p>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("products")}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                tab === "products"
                  ? "bg-[#111111] text-[#F3D778]"
                  : "bg-white border border-black/10 text-black/70 hover:text-black"
              }`}
            >
              Products ({products.length})
            </button>
            <button
              onClick={() => setTab("orders")}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                tab === "orders"
                  ? "bg-[#111111] text-[#F3D778]"
                  : "bg-white border border-black/10 text-black/70 hover:text-black"
              }`}
            >
              Recent Orders ({orders.length})
            </button>
          </div>

          {tab === "products" && (
            <div className="flex items-center bg-white border border-black/10 rounded-lg px-3 py-2 w-full sm:w-72">
              <Search className="w-4 h-4 text-black/40 mr-2 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter products..."
                className="bg-transparent text-sm outline-none w-full"
              />
            </div>
          )}
        </div>

        {/* Products Table */}
        {tab === "products" ? (
          <div className="bg-white rounded-xl border border-black/8 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Rating</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 text-sm">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF8F5]/70">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-11 h-12 rounded-lg object-cover bg-[#FAF7F0] shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#111111]">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#B5891B] font-medium">
                              {p.brand}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#FAF5E8] text-[#111111] text-xs font-medium">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {formatINR(p.price)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        ★ {p.rating.toFixed(1)} ({p.reviews})
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 rounded-lg text-black/40 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Orders Table */
          <div className="bg-white rounded-xl border border-black/8 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                    <th className="py-3.5 px-4">Order ID</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Item</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Status (Click to Update)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 text-sm">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAF8F5]/70">
                      <td className="py-3.5 px-4 font-bold">{o.id}</td>
                      <td className="py-3.5 px-4">{o.customer}</td>
                      <td className="py-3.5 px-4 text-black/70">{o.item}</td>
                      <td className="py-3.5 px-4 font-bold">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => cycleOrderStatus(o.id)}
                          className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                            o.status === "Delivered"
                              ? "bg-emerald-100 text-emerald-700"
                              : o.status === "Shipped"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-black/10 text-[#111111]"
                          }`}
                        >
                          {o.status}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold uppercase">
                Add New Product
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Velvet Oud Mist 50ml"
                  className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Product["category"])
                    }
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  >
                    {CATEGORIES.filter((c) => c.name !== "All").map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="24500"
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short luxury description..."
                  className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer mt-1"
              >
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
