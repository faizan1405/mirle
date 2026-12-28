"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Tags,
  Users,
  ShoppingCart,
  Settings,
  ArrowLeft,
  Search,
  Trash2,
  TrendingUp,
  IndianRupee,
  Sparkles,
  CheckCircle2,
  Menu,
  X,
  Image as ImageIcon,
  Film,
  RotateCcw,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Upload,
  Pencil,
  TicketPercent,
} from "lucide-react";
import { PRODUCTS, Product, CATEGORIES, formatINR } from "@/lib/data";
import {
  DEFAULT_SITE_CONFIG,
  SiteConfig,
  loadSiteConfig,
  saveLiveSiteConfig,
  resetSiteConfig,
  fetchLiveSiteConfig,
} from "@/lib/siteConfig";
import {
  fetchLiveStore,
  saveLiveStore,
  LiveProduct,
  StoreCategory,
} from "@/lib/storeClient";

type AdminSection =
  | "dashboard"
  | "products"
  | "categories"
  | "customers"
  | "orders"
  | "coupons"
  | "banners"
  | "settings";

interface AdminProduct extends Product {
  seoKeywords?: string[];
}

interface Order {
  id: string;
  customer: string;
  email?: string;
  phone?: string;
  address?: string;
  item: string;
  total: number;
  paymentMethod?: string;
  status: "Delivered" | "Shipped" | "Processing";
  date: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: number;
  spent: number;
  tier: "VIP Luxe" | "Gold" | "Member";
}

interface CouponItem {
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
}

const INITIAL_ORDERS: Order[] = [];

const INITIAL_CUSTOMERS: Customer[] = [];

const INITIAL_CATEGORIES: StoreCategory[] = CATEGORIES.filter(
  (c) => c.name !== "All"
).map((c) => ({
  name: c.name,
  description: `Curated ${c.name.toLowerCase()} collection by Mirlé.`,
  count: c.count,
}));

export default function AdminPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [section, setSection] = useState<AdminSection>("dashboard");

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => {
        setIsAuthenticated(Boolean(d.authenticated));
      })
      .catch(() => setIsAuthenticated(false))
      .finally(() => setAuthChecking(false));

    fetchLiveStore().then((store) => {
      setProducts(store.products);
      setCategories(store.categories);
    });
    fetchLiveSiteConfig().then((cfg) => setSiteConfig(cfg));
    fetch("/api/orders", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.orders)) setOrders(d.orders);
        if (Array.isArray(d.customers)) setCustomers(d.customers);
      })
      .catch(() => {});
    fetch("/api/coupons", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.coupons)) setCoupons(d.coupons);
      })
      .catch(() => {});
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok && data.authenticated) {
        setIsAuthenticated(true);
      } else {
        setLoginError(data.error || "Invalid email or password");
      }
    } catch {
      setLoginError("Unable to reach login server");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAuthenticated(false);
    setLoginPassword("");
  };
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Live States
  const [products, setProducts] = useState<LiveProduct[]>(
    PRODUCTS.map((p) => ({
      ...p,
      seoKeywords: [p.category.toLowerCase(), p.brand.toLowerCase(), "mirle luxury"],
    }))
  );
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [categories, setCategories] =
    useState<StoreCategory[]>(INITIAL_CATEGORIES);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Add / Edit Product Form State
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("Mirlé Atelier");
  const [newCategory, setNewCategory] = useState<string>("Fragrances");
  const [newPrice, setNewPrice] = useState("");
  const [newOriginalPrice, setNewOriginalPrice] = useState("");
  const [newBadge, setNewBadge] = useState("New Arrival");
  const [newSeoKeywords, setNewSeoKeywords] = useState("");
  const [newImage, setNewImage] = useState("/images/products/item-1.jpeg");
  const [newStock, setNewStock] = useState("25");
  const [newVariants, setNewVariants] = useState("50ml, 100ml");
  const [newDesc, setNewDesc] = useState("");
  const [productAddedToast, setProductAddedToast] = useState<string | null>(null);

  // Coupons State
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "flat">("percent");
  const [couponValue, setCouponValue] = useState("10");
  const [couponMin, setCouponMin] = useState("2000");

  // Add Category Form State
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Settings State
  const [storeName, setStoreName] = useState("MIRLÉ");
  const [freeShippingMin, setFreeShippingMin] = useState("15000");
  const [bannerOfferText, setBannerOfferText] = useState(
    "BEAUTY & LUXURY BONANZA — Complimentary Gift & Express Delivery Above ₹15,000"
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Banners & Videos State
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() =>
    loadSiteConfig()
  );
  const [mediaSaved, setMediaSaved] = useState(false);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [mediaSaving, setMediaSaving] = useState(false);

  const handleMediaUpload = async (
    file: File | undefined,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setMediaUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.ok && data.url) {
        onDone(data.url);
      } else {
        alert(data.error || "Upload failed. Please try again.");
      }
    } catch {
      alert("Upload failed due to a network error.");
    } finally {
      setMediaUploading(false);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const next = [
      {
        code: couponCode.trim().toUpperCase(),
        type: couponType,
        value: Number(couponValue || 10),
        minOrder: Number(couponMin || 0),
        active: true,
      },
      ...coupons.filter((c) => c.code !== couponCode.trim().toUpperCase()),
    ];
    setCoupons(next);
    setCouponCode("");
    await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coupons: next }),
    });
  };

  const handleDeleteCoupon = async (code: string) => {
    const next = coupons.filter((c) => c.code !== code);
    setCoupons(next);
    await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coupons: next }),
    });
  };

  const handleSaveMedia = async () => {
    setMediaSaving(true);
    try {
      const result = await saveLiveSiteConfig(siteConfig);
      if (result.ok) {
        setMediaSaved(true);
        setTimeout(() => setMediaSaved(false), 3000);
      } else {
        alert(`Failed to save changes: ${result.error || "Unknown error"}`);
      }
    } finally {
      setMediaSaving(false);
    }
  };

  const handleResetMedia = async () => {
    const fresh = resetSiteConfig();
    setSiteConfig(fresh);
    await saveLiveSiteConfig(fresh);
    setMediaSaved(true);
    setTimeout(() => setMediaSaved(false), 2500);
  };

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "customers", label: "Customers", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "coupons", label: "Coupons", icon: TicketPercent },
    { id: "banners", label: "Banners & Videos", icon: Film },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openNewProductModal = () => {
    setEditingProductId(null);
    setNewName("");
    setNewBrand("Mirlé Atelier");
    setNewCategory(categories[0]?.name || "Fragrances");
    setNewPrice("");
    setNewOriginalPrice("");
    setNewBadge("New Arrival");
    setNewSeoKeywords("");
    setNewImage("/images/products/item-1.jpeg");
    setNewStock("25");
    setNewVariants("Standard");
    setNewDesc("");
    setShowAddModal(true);
  };

  const openEditProductModal = (p: LiveProduct) => {
    setEditingProductId(p.id);
    setNewName(p.name);
    setNewBrand(p.brand);
    setNewCategory(p.category);
    setNewPrice(String(p.price));
    setNewOriginalPrice(p.originalPrice ? String(p.originalPrice) : "");
    setNewBadge(p.badge || "");
    setNewSeoKeywords((p.seoKeywords || []).join(", "));
    setNewImage(p.image);
    setNewStock(String(p.stock ?? 25));
    setNewVariants((p.variants || ["Standard"]).join(", "));
    setNewDesc(p.description);
    setShowAddModal(true);
  };

  const syncCounts = (
    nextProducts: LiveProduct[],
    nextCategories: StoreCategory[]
  ): StoreCategory[] =>
    nextCategories.map((c) => ({
      ...c,
      count: nextProducts.filter(
        (p) => p.category.toLowerCase() === c.name.toLowerCase()
      ).length,
    }));

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;

    const parsedKeywords = newSeoKeywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const parsedVariants = newVariants
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    let nextProducts: LiveProduct[];
    if (editingProductId) {
      nextProducts = products.map((p) =>
        p.id === editingProductId
          ? {
              ...p,
              name: newName.trim(),
              brand: newBrand.trim() || "Mirlé Atelier",
              category: newCategory,
              price: Number(newPrice),
              originalPrice: newOriginalPrice
                ? Number(newOriginalPrice)
                : undefined,
              badge: newBadge.trim() || undefined,
              image: newImage || p.image,
              stock: Number(newStock || 0),
              variants: parsedVariants.length > 0 ? parsedVariants : ["Standard"],
              description:
                newDesc.trim() || "Curated luxury edition from Mirlé Atelier.",
              seoKeywords:
                parsedKeywords.length > 0
                  ? parsedKeywords
                  : [newCategory.toLowerCase(), "mirle"],
            }
          : p
      );
    } else {
      const created: LiveProduct = {
        id: `mirle-${Date.now()}`,
        name: newName.trim(),
        brand: newBrand.trim() || "Mirlé Atelier",
        category: newCategory,
        price: Number(newPrice),
        originalPrice: newOriginalPrice ? Number(newOriginalPrice) : undefined,
        rating: 4.9,
        reviews: 1,
        badge: newBadge.trim() || undefined,
        image: newImage || "/images/products/item-1.jpeg",
        hoverImage: "/images/products/item-2.jpeg",
        stock: Number(newStock || 0),
        variants: parsedVariants.length > 0 ? parsedVariants : ["Standard"],
        description:
          newDesc.trim() || "Curated luxury edition from Mirlé Atelier.",
        seller: "Mirlé Official",
        seoKeywords:
          parsedKeywords.length > 0
            ? parsedKeywords
            : [newCategory.toLowerCase(), "mirle"],
      };
      nextProducts = [created, ...products];
    }

    const nextCategories = syncCounts(nextProducts, categories);
    setProducts(nextProducts);
    setCategories(nextCategories);
    await saveLiveStore({ products: nextProducts, categories: nextCategories });

    setEditingProductId(null);
    setShowAddModal(false);
    setSection("products");
    setProductAddedToast(editingProductId ? "Product Updated Live!" : "Product Added Live!");
    setTimeout(() => setProductAddedToast(null), 3000);
  };

  const handleDeleteProduct = async (id: string) => {
    const nextProducts = products.filter((p) => p.id !== id);
    const nextCategories = syncCounts(nextProducts, categories);
    setProducts(nextProducts);
    setCategories(nextCategories);
    await saveLiveStore({ products: nextProducts, categories: nextCategories });
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const nextCategories = syncCounts(products, [
      ...categories,
      {
        name: catName.trim(),
        description:
          catDesc.trim() || `Curated ${catName.trim()} collection.`,
        count: 0,
      },
    ]);
    setCategories(nextCategories);
    await saveLiveStore({ products, categories: nextCategories });
    setCatName("");
    setCatDesc("");
  };

  const handleDeleteCategory = async (name: string) => {
    const nextCategories = categories.filter((c) => c.name !== name);
    setCategories(nextCategories);
    await saveLiveStore({ products, categories: nextCategories });
  };

  const updateOrderStatus = async (
    id: string,
    nextStatus: Order["status"]
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o))
    );
    try {
      await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
    } catch {
      // ignore
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF3E0] text-[#111111]">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#9A7314]">
          Verifying Mirlé Admin Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF3E0] px-4 text-[#111111]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#D4AF37]/40 p-7 sm:p-9 shadow-xl">
          <div className="text-center mb-7">
            <div className="w-12 h-12 rounded-full bg-[#111111] text-[#F3D778] flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase tracking-tight">
              MIRLÉ ADMIN
            </h1>
            <p className="text-xs text-black/55 mt-1">
              Sign in with your administrator email and password.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@mirle.in"
                className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#B5891B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/45 hover:text-black cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-600">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {loginLoading ? "Signing In..." : "Sign In to Admin"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-black/10 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-black/60 hover:text-[#B5891B] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FAF8F5] text-[#111111]">
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex w-64 flex-col bg-[#111111] text-white shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <span className="font-[family-name:var(--font-syne)] text-xl font-extrabold tracking-tight uppercase text-[#F3D778]">
            MIRLÉ ADMIN
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#B5891B] text-white shadow-sm"
                    : "text-white/70 hover:text-white hover:bg-white/8"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold uppercase tracking-wider text-[#F3D778] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-white/15 hover:bg-red-500/20 text-xs font-bold uppercase tracking-wider text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#111111] text-white flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-[family-name:var(--font-syne)] text-lg font-extrabold text-[#F3D778]">
                MIRLÉ ADMIN
              </span>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold ${
                      active
                        ? "bg-[#B5891B] text-white"
                        : "text-white/70 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <Link
                href="/"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 text-xs font-bold uppercase text-[#F3D778]"
              >
                <ArrowLeft className="w-4 h-4" />
                Storefront
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-black/8 h-16 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-black/5"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-[family-name:var(--font-syne)] text-lg sm:text-xl font-extrabold uppercase tracking-tight">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
          </div>

          <button
            onClick={openNewProductModal}
            className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Add Product
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto">
          {/* 1. DASHBOARD SECTION */}
          {section === "dashboard" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-black/8 p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase">
                    <span>Total Revenue</span>
                    <IndianRupee className="w-4 h-4 text-[#B5891B]" />
                  </div>
                  <p className="text-2xl font-extrabold mt-2">
                    {formatINR(orders.reduce((sum, o) => sum + o.total, 0))}
                  </p>
                  <p className="text-xs text-black/50 mt-1">
                    Live from {orders.length} order(s)
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-black/8 p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase">
                    <span>Active Products</span>
                    <Package className="w-4 h-4 text-[#B5891B]" />
                  </div>
                  <p className="text-2xl font-extrabold mt-2">
                    {products.length}
                  </p>
                  <p className="text-xs text-black/50 mt-1">
                    Across {categories.length} categories
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-black/8 p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase">
                    <span>Total Customers</span>
                    <Users className="w-4 h-4 text-[#B5891B]" />
                  </div>
                  <p className="text-2xl font-extrabold mt-2">
                    {customers.length}
                  </p>
                  <p className="text-xs text-black/50 mt-1">
                    Registered &amp; Checkout buyers
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-black/8 p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-black/50 uppercase">
                    <span>Total Orders</span>
                    <ShoppingCart className="w-4 h-4 text-[#B5891B]" />
                  </div>
                  <p className="text-2xl font-extrabold mt-2">
                    {orders.length}
                  </p>
                  <p className="text-xs text-black/50 mt-1">Synced with MySQL</p>
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="bg-white rounded-xl border border-black/8 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase">
                    Recent Orders
                  </h2>
                  <button
                    onClick={() => setSection("orders")}
                    className="text-xs font-bold text-[#B5891B] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="divide-y divide-black/6 text-sm">
                  {orders.slice(0, 3).map((o) => (
                    <div
                      key={o.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold">
                          {o.id} — {o.customer}
                        </p>
                        <p className="text-xs text-black/55">{o.item}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatINR(o.total)}</p>
                        <span className="text-[11px] font-semibold text-[#B5891B]">
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS SECTION */}
          {section === "products" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center bg-white border border-black/10 rounded-lg px-3 py-2 w-full sm:w-80">
                  <Search className="w-4 h-4 text-black/40 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products, brands..."
                    className="bg-transparent text-sm outline-none w-full"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {productAddedToast && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" /> {productAddedToast}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-black/55">
                    Showing {filteredProducts.length} of {products.length} products
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-black/8 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                        <th className="py-3.5 px-4">Product</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">SEO Keywords</th>
                        <th className="py-3.5 px-4">Price</th>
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
                            <span className="px-2.5 py-1 rounded-full bg-[#FAF5E8] text-xs font-medium">
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {(p.seoKeywords || []).slice(0, 3).map((kw, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded bg-black/5 text-[10px] font-medium text-black/70"
                                >
                                  #{kw}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold">
                            {formatINR(p.price)}
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => openEditProductModal(p)}
                              aria-label={`Edit ${p.name}`}
                              className="p-2 rounded-lg text-black/50 hover:text-[#B5891B] hover:bg-[#FAF5E8] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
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
            </div>
          )}

          {/* 3. ADD / EDIT PRODUCT MODAL (SYNCED LIVE TO WEBSITE) */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold uppercase">
                      {editingProductId ? "Edit Product" : "Add New Product"}
                    </h2>
                    <p className="text-xs text-black/55 mt-0.5">
                      Changes publish live on the Mirlé storefront.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Velvet Oud Mist 50ml"
                      className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={newBrand}
                        onChange={(e) => setNewBrand(e.target.value)}
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Category
                      </label>
                      <select
                        value={newCategory}
                        onChange={(e) =>
                          setNewCategory(e.target.value as Product["category"])
                        }
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      >
                        {categories.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Price (INR) *
                      </label>
                      <input
                        type="number"
                        required
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="24500"
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Original Price
                      </label>
                      <input
                        type="number"
                        value={newOriginalPrice}
                        onChange={(e) => setNewOriginalPrice(e.target.value)}
                        placeholder="28000"
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Badge
                      </label>
                      <input
                        type="text"
                        value={newBadge}
                        onChange={(e) => setNewBadge(e.target.value)}
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      SEO Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newSeoKeywords}
                      onChange={(e) => setNewSeoKeywords(e.target.value)}
                      placeholder="e.g. oud perfume, luxury mist, mirle fragrance"
                      className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Stock Count
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        Variants (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newVariants}
                        onChange={(e) => setNewVariants(e.target.value)}
                        placeholder="50ml, 100ml or S, M, L"
                        className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Short luxury description..."
                      className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      Product Image
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={newImage}
                        alt="Preview"
                        className="w-12 h-12 rounded-lg object-cover border border-black/10 shrink-0"
                      />
                      <label className="px-3.5 py-2 rounded-lg bg-[#FAF5E8] border border-[#D4AF37]/50 hover:bg-[#EFE0B5] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5 text-[#B5891B]" />
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleMediaUpload(e.target.files?.[0], (url) =>
                              setNewImage(url)
                            )
                          }
                        />
                      </label>
                      <input
                        type="text"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="Image URL"
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#B5891B]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {editingProductId ? "Save Product Changes" : "Publish Product"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 4. CATEGORIES SECTION */}
          {section === "categories" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-xl border border-black/8 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Description</th>
                      <th className="py-3.5 px-4">Items</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/6 text-sm">
                    {categories.map((c) => (
                      <tr key={c.name} className="hover:bg-[#FAF8F5]/70">
                        <td className="py-3.5 px-4 font-bold">{c.name}</td>
                        <td className="py-3.5 px-4 text-black/60 text-xs">
                          {c.description}
                        </td>
                        <td className="py-3.5 px-4 font-semibold">{c.count}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteCategory(c.name)}
                            className="p-1.5 rounded-lg text-black/40 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-xl border border-black/8 p-6 h-fit">
                <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase mb-4">
                  Add Category
                </h3>
                <form onSubmit={handleAddCategory} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Category name"
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                  <textarea
                    rows={2}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short description..."
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Create Category
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS SECTION */}
          {section === "customers" && (
            <div className="bg-white rounded-xl border border-black/8 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">City</th>
                      <th className="py-3.5 px-4">Orders</th>
                      <th className="py-3.5 px-4">Total Spent</th>
                      <th className="py-3.5 px-4">Tier</th>
                      <th className="py-3.5 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/6 text-sm">
                    {customers.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCustomer(c)}
                        className="hover:bg-[#FAF5E8]/70 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-xs text-black/50">{c.id}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <p>{c.email}</p>
                          <p className="text-black/55">{c.phone}</p>
                        </td>
                        <td className="py-3.5 px-4">{c.city}</td>
                        <td className="py-3.5 px-4 font-semibold">
                          {c.orders}
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          {formatINR(c.spent)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF5E8] text-[#B5891B] text-xs font-bold">
                            {c.tier}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCustomer(c);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-[11px] font-bold cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* CUSTOMER DETAILS POPUP MODAL */}
              {selectedCustomer && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl max-h-[88vh] overflow-y-auto">
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10 mb-5">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF5E8] text-[#B5891B] text-[10px] font-bold uppercase tracking-wider">
                          {selectedCustomer.tier} • {selectedCustomer.id}
                        </span>
                        <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold uppercase mt-1.5">
                          {selectedCustomer.name}
                        </h2>
                        <p className="text-xs text-black/60 mt-0.5">
                          {selectedCustomer.email} • {selectedCustomer.phone} •{" "}
                          {selectedCustomer.city}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedCustomer(null)}
                        aria-label="Close customer details"
                        className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="bg-[#FAF8F5] rounded-xl p-3.5 border border-black/8">
                        <p className="text-[11px] font-bold uppercase text-black/50">
                          Total Orders
                        </p>
                        <p className="text-lg font-extrabold mt-0.5">
                          {selectedCustomer.orders}
                        </p>
                      </div>
                      <div className="bg-[#FAF8F5] rounded-xl p-3.5 border border-black/8">
                        <p className="text-[11px] font-bold uppercase text-black/50">
                          Total Spent
                        </p>
                        <p className="text-lg font-extrabold text-[#B5891B] mt-0.5">
                          {formatINR(selectedCustomer.spent)}
                        </p>
                      </div>
                    </div>

                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-black/65 mb-3">
                      Purchased Products &amp; Order History
                    </h3>
                    {(() => {
                      const custOrders = orders.filter(
                        (o) =>
                          (selectedCustomer.email &&
                            o.email?.toLowerCase() ===
                              selectedCustomer.email.toLowerCase()) ||
                          (selectedCustomer.phone &&
                            o.phone === selectedCustomer.phone) ||
                          o.customer.toLowerCase() ===
                            selectedCustomer.name.toLowerCase()
                      );
                      if (custOrders.length === 0) {
                        return (
                          <p className="text-xs text-black/55 py-4 text-center bg-[#FAF8F5] rounded-xl">
                            No detailed order records matched yet.
                          </p>
                        );
                      }
                      return (
                        <div className="space-y-3">
                          {custOrders.map((o) => (
                            <div
                              key={o.id}
                              className="p-4 rounded-xl border border-black/10 bg-[#FAF8F5] text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-extrabold text-[#111111]">
                                  {o.id} • {o.date}
                                </span>
                                <span className="font-bold text-[#B5891B]">
                                  {formatINR(o.total)}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-[#111111]">
                                {o.item}
                              </p>
                              <p className="text-black/60">
                                <strong>Address:</strong> {o.address || selectedCustomer.city}
                              </p>
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-black/60">
                                  <strong>Payment:</strong>{" "}
                                  {o.paymentMethod || "Online"}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white border border-black/10 font-bold">
                                  {o.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. ORDERS SECTION */}
          {section === "orders" && (
            <div className="bg-white rounded-xl border border-black/8 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                      <th className="py-3.5 px-4">Order ID</th>
                      <th className="py-3.5 px-4">Customer &amp; Address</th>
                      <th className="py-3.5 px-4">Item</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4">Total</th>
                      <th className="py-3.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/6 text-sm">
                    {orders.map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => setSelectedOrder(o)}
                        className="hover:bg-[#FAF5E8]/70 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-[#9A7314] hover:underline">
                            {o.id}
                          </p>
                          <p className="text-[11px] text-black/50">{o.date}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold">{o.customer}</p>
                          {o.phone && (
                            <p className="text-xs text-black/60">{o.phone}</p>
                          )}
                          {o.address && (
                            <p className="text-[11px] text-black/50 max-w-[200px] truncate">
                              {o.address}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-black/75 max-w-[200px]">
                          {o.item}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#9A7314]">
                          {o.paymentMethod || "Online"}
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          {formatINR(o.total)}
                        </td>
                        <td
                          className="py-3.5 px-4"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={o.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                o.id,
                                e.target.value as Order["status"]
                              )
                            }
                            aria-label={`Order status for ${o.id}`}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border outline-none cursor-pointer transition-colors ${
                              o.status === "Delivered"
                                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                                : o.status === "Shipped"
                                ? "bg-amber-50 border-amber-300 text-amber-800"
                                : "bg-[#FAF5E8] border-[#D4AF37]/50 text-[#111111]"
                            }`}
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ORDER & CUSTOMER PROFILE POPUP MODAL */}
              {selectedOrder && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl max-h-[88vh] overflow-y-auto space-y-5">
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF5E8] text-[#B5891B] text-[10px] font-bold uppercase tracking-wider">
                          {selectedOrder.id} • {selectedOrder.date}
                        </span>
                        <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold uppercase mt-1.5">
                          {selectedOrder.customer}
                        </h2>
                        <p className="text-xs text-black/60 mt-0.5">
                          {selectedOrder.email || "No email"} •{" "}
                          {selectedOrder.phone || "No phone"}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedOrder(null)}
                        aria-label="Close order details"
                        className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-xl p-4 border border-black/8 space-y-2 text-xs">
                      <p>
                        <strong>Purchased Item(s):</strong>{" "}
                        <span className="text-sm font-bold text-[#111111]">
                          {selectedOrder.item}
                        </span>
                      </p>
                      <p>
                        <strong>Delivery Address:</strong>{" "}
                        {selectedOrder.address || "N/A"}
                      </p>
                      <p>
                        <strong>Payment Method:</strong>{" "}
                        {selectedOrder.paymentMethod || "Online"}
                      </p>
                      <p>
                        <strong>Total Amount:</strong>{" "}
                        <span className="font-extrabold text-[#B5891B] text-sm">
                          {formatINR(selectedOrder.total)}
                        </span>
                      </p>
                      <p>
                        <strong>Current Status:</strong> {selectedOrder.status}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const match = customers.find(
                            (c) =>
                              (selectedOrder.email &&
                                c.email.toLowerCase() ===
                                  selectedOrder.email.toLowerCase()) ||
                              (selectedOrder.phone &&
                                c.phone === selectedOrder.phone) ||
                              c.name.toLowerCase() ===
                                selectedOrder.customer.toLowerCase()
                          );
                          setSelectedOrder(null);
                          if (match) {
                            setSelectedCustomer(match);
                          }
                        }}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Open Full Customer Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(null)}
                        className="py-2.5 px-4 rounded-lg border border-black/15 text-xs font-bold uppercase cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* COUPONS SECTION */}
          {section === "coupons" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-xl border border-black/8 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-black/60">
                      <th className="py-3.5 px-4">Code</th>
                      <th className="py-3.5 px-4">Discount</th>
                      <th className="py-3.5 px-4">Min Order</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/6 text-sm">
                    {coupons.map((c) => (
                      <tr key={c.code}>
                        <td className="py-3.5 px-4 font-extrabold text-[#B5891B]">
                          {c.code}
                        </td>
                        <td className="py-3.5 px-4 font-semibold">
                          {c.type === "percent" ? `${c.value}% Off` : `₹${c.value} Off`}
                        </td>
                        <td className="py-3.5 px-4 text-black/65">
                          {formatINR(c.minOrder)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteCoupon(c.code)}
                            className="p-1.5 rounded-lg text-black/40 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-xl border border-black/8 p-6 h-fit">
                <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase mb-4">
                  Create Coupon
                </h3>
                <form onSubmit={handleAddCoupon} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon Code (e.g. MIRLE20)"
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value as "percent" | "flat")}
                      className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none"
                    >
                      <option value="percent">Percent (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                    <input
                      type="number"
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      placeholder="Value"
                      className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <input
                    type="number"
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                    placeholder="Min Order (INR)"
                    className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Save Coupon
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 6. BANNERS & VIDEOS MANAGEMENT SECTION (SIMPLIFIED WITH UPLOAD BUTTONS) */}
          {section === "banners" && (
            <div className="space-y-6">
              {/* Top Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-black/8 p-5">
                <div>
                  <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold uppercase flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-[#B5891B]" />
                    Banners &amp; Video Manager
                  </h2>
                  <p className="text-xs text-black/55 mt-0.5">
                    Click &quot;Upload Banner&quot; or &quot;Upload Video&quot; to replace any media, then click Save Changes.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {mediaUploading && (
                    <span className="text-xs font-bold text-[#B5891B]">
                      Uploading media...
                    </span>
                  )}
                  {mediaSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" /> Saved!
                    </span>
                  )}
                  <button
                    onClick={handleResetMedia}
                    disabled={mediaSaving || mediaUploading}
                    className="px-4 py-2 rounded-lg border border-black/15 text-xs font-bold uppercase tracking-wider hover:bg-black/5 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  <button
                    onClick={handleSaveMedia}
                    disabled={mediaSaving || mediaUploading}
                    className="px-5 py-2 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {mediaSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              {/* 1. Hero Banner & Promo Strip */}
              <div className="bg-white rounded-2xl border border-black/8 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase text-[#B5891B]">
                    1. Homepage Hero Banner
                  </h3>
                  <label className="px-4 py-2 rounded-lg bg-[#FAF5E8] border border-[#D4AF37]/50 hover:bg-[#EFE0B5] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-[#B5891B]" />
                    Upload Hero Banner
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleMediaUpload(e.target.files?.[0], (url) =>
                          setSiteConfig({
                            ...siteConfig,
                            hero: { ...siteConfig.hero, img: url },
                          })
                        )
                      }
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-5 aspect-[16/9] rounded-xl overflow-hidden bg-[#FAF7F0] border border-black/10">
                    <img
                      src={siteConfig.hero.img}
                      alt="Hero Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7 space-y-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                        Top Offer Strip Text
                      </label>
                      <input
                        type="text"
                        value={siteConfig.promoStripText}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, promoStripText: e.target.value })
                        }
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={siteConfig.hero.headline}
                        onChange={(e) =>
                          setSiteConfig({
                            ...siteConfig,
                            hero: { ...siteConfig.hero, headline: e.target.value },
                          })
                        }
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Campaign Video Banner */}
              <div className="bg-white rounded-2xl border border-black/8 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase text-[#B5891B]">
                    2. Campaign Video Banner
                  </h3>
                  <div className="flex items-center gap-2.5">
                    <label className="px-4 py-2 rounded-lg bg-[#FAF5E8] border border-[#D4AF37]/50 hover:bg-[#EFE0B5] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors">
                      <Upload className="w-4 h-4 text-[#B5891B]" />
                      Upload Poster
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleMediaUpload(e.target.files?.[0], (url) =>
                            setSiteConfig({
                              ...siteConfig,
                              campaignBanner: {
                                ...siteConfig.campaignBanner,
                                img: url,
                              },
                            })
                          )
                        }
                      />
                    </label>
                    <label className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors">
                      <Film className="w-4 h-4" />
                      Upload Video
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) =>
                          handleMediaUpload(e.target.files?.[0], (url) =>
                            setSiteConfig({
                              ...siteConfig,
                              campaignBanner: {
                                ...siteConfig.campaignBanner,
                                videoUrl: url,
                              },
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                      Campaign Title
                    </label>
                    <input
                      type="text"
                      value={siteConfig.campaignBanner.title}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          campaignBanner: {
                            ...siteConfig.campaignBanner,
                            title: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                      Video Link (or use Upload Video above)
                    </label>
                    <input
                      type="text"
                      value={siteConfig.campaignBanner.videoUrl || ""}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          campaignBanner: {
                            ...siteConfig.campaignBanner,
                            videoUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://.../campaign.mp4"
                      className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Watch & Shop Video Reels */}
              <div className="bg-white rounded-2xl border border-black/8 p-6 space-y-4">
                <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase text-[#B5891B]">
                  3. Watch &amp; Shop Video Reels
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {siteConfig.videoReels.map((reel, idx) => (
                    <div
                      key={reel.id}
                      className="border border-black/10 rounded-xl p-4 space-y-3 bg-[#FAF8F5]"
                    >
                      <p className="text-xs font-extrabold uppercase text-black/60">
                        Reel #{idx + 1}
                      </p>
                      <input
                        type="text"
                        value={reel.title}
                        onChange={(e) => {
                          const updated = [...siteConfig.videoReels];
                          updated[idx] = { ...reel, title: e.target.value };
                          setSiteConfig({ ...siteConfig, videoReels: updated });
                        }}
                        placeholder="Reel Title"
                        className="w-full bg-white border border-black/15 rounded-lg px-3 py-1.5 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <label className="py-2 px-2 rounded-lg bg-white border border-black/15 hover:border-[#B5891B] text-[11px] font-bold text-center inline-flex items-center justify-center gap-1 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#B5891B]" />
                          Poster
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleMediaUpload(e.target.files?.[0], (url) => {
                                const updated = [...siteConfig.videoReels];
                                updated[idx] = { ...reel, img: url };
                                setSiteConfig({ ...siteConfig, videoReels: updated });
                              })
                            }
                          />
                        </label>
                        <label className="py-2 px-2 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-[11px] font-bold text-center inline-flex items-center justify-center gap-1 cursor-pointer">
                          <Film className="w-3.5 h-3.5" />
                          Upload Video
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) =>
                              handleMediaUpload(e.target.files?.[0], (url) => {
                                const updated = [...siteConfig.videoReels];
                                updated[idx] = { ...reel, videoUrl: url };
                                setSiteConfig({ ...siteConfig, videoReels: updated });
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Category Page Banners */}
              <div className="bg-white rounded-2xl border border-black/8 p-6 space-y-4">
                <h3 className="font-[family-name:var(--font-syne)] text-base font-extrabold uppercase text-[#B5891B]">
                  4. Category Page Banners
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {Object.entries(siteConfig.categoryBanners).map(
                    ([catKey, catBanner]) => (
                      <div
                        key={catKey}
                        className="border border-black/10 rounded-xl p-4 space-y-3 bg-[#FAF8F5]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold uppercase">
                            {catKey} Banner
                          </span>
                          <label className="px-3.5 py-1.5 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            Upload Banner
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleMediaUpload(e.target.files?.[0], (url) =>
                                  setSiteConfig({
                                    ...siteConfig,
                                    categoryBanners: {
                                      ...siteConfig.categoryBanners,
                                      [catKey]: { ...catBanner, img: url },
                                    },
                                  })
                                )
                              }
                            />
                          </label>
                        </div>
                        <div className="aspect-[16/7] rounded-lg overflow-hidden bg-black/10">
                          <img
                            src={catBanner.img}
                            alt={catKey}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <input
                          type="text"
                          value={catBanner.tagline}
                          onChange={(e) =>
                            setSiteConfig({
                              ...siteConfig,
                              categoryBanners: {
                                ...siteConfig.categoryBanners,
                                [catKey]: { ...catBanner, tagline: e.target.value },
                              },
                            })
                          }
                          placeholder="Tagline"
                          className="w-full bg-white border border-black/15 rounded-lg px-3 py-1.5 text-xs"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 7. SETTINGS SECTION */}
          {section === "settings" && (
            <div className="max-w-xl bg-white rounded-2xl border border-black/8 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#B5891B]" />
                  <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold uppercase">
                    Storefront Settings
                  </h2>
                </div>
                {settingsSaved && (
                  <span className="text-xs font-bold text-emerald-600">
                    Saved!
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Store Name
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Free Express Shipping Threshold (INR)
                </label>
                <input
                  type="number"
                  value={freeShippingMin}
                  onChange={(e) => setFreeShippingMin(e.target.value)}
                  className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Top Offer Strip Text
                </label>
                <input
                  type="text"
                  value={bannerOfferText}
                  onChange={(e) => setBannerOfferText(e.target.value)}
                  className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#B5891B]"
                />
              </div>

              <button
                onClick={() => {
                  setSettingsSaved(true);
                  setTimeout(() => setSettingsSaved(false), 2500);
                }}
                className="px-6 py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
