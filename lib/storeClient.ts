import { PRODUCTS, CATEGORIES, Product } from "@/lib/data";

export interface StoreCategory {
  name: string;
  description: string;
  count: number;
  img?: string;
}

export type LiveProduct = Product & { seoKeywords?: string[] };

export interface StoreData {
  products: LiveProduct[];
  categories: StoreCategory[];
}

const LOCAL_KEY = "mirle_live_store_v1";

export function getDefaultStoreData(): StoreData {
  return {
    products: PRODUCTS.map((p) => ({
      ...p,
      seoKeywords: [p.category.toLowerCase(), p.brand.toLowerCase(), "mirle"],
    })),
    categories: CATEGORIES.filter((c) => c.name !== "All").map((c) => ({
      name: c.name,
      description: `Curated ${c.name.toLowerCase()} collection by Mirlé.`,
      count: PRODUCTS.filter((p) => p.category === c.name).length,
    })),
  };
}

export async function fetchLiveStore(): Promise<StoreData> {
  try {
    const res = await fetch("/api/store", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as StoreData;
      if (Array.isArray(data.products) && Array.isArray(data.categories)) {
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
          } catch {
            // ignore
          }
        }
        return data;
      }
    }
  } catch {
    // fallback to localStorage
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      if (raw) return JSON.parse(raw) as StoreData;
    } catch {
      // ignore
    }
  }
  return getDefaultStoreData();
}

export async function saveLiveStore(data: StoreData): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }
  try {
    await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    // ignore
  }
}
