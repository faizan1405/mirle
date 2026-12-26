import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PRODUCTS, CATEGORIES, Product } from "@/lib/data";

export interface StoreCategory {
  name: string;
  description: string;
  count: number;
}

export interface StoreData {
  products: (Product & { seoKeywords?: string[] })[];
  categories: StoreCategory[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

function getDefaultStore(): StoreData {
  return {
    products: PRODUCTS.map((p) => ({
      ...p,
      seoKeywords: [p.category.toLowerCase(), p.brand.toLowerCase(), "mirle"],
    })),
    categories: CATEGORIES.filter((c) => c.name !== "All").map((c) => ({
      name: c.name,
      description: `Curated ${c.name.toLowerCase()} collection by Mirle.`,
      count: PRODUCTS.filter((p) => p.category === c.name).length,
    })),
  };
}

let memoryStore: StoreData | null = null;

function readStore(): StoreData {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as StoreData;
      if (Array.isArray(parsed.products) && Array.isArray(parsed.categories)) {
        memoryStore = parsed;
        return parsed;
      }
    }
  } catch {
    // fallback to memory/default
  }
  if (memoryStore) return memoryStore;
  memoryStore = getDefaultStore();
  return memoryStore;
}

function writeStore(data: StoreData): boolean {
  memoryStore = data;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const data = readStore();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<StoreData>;
    const current = readStore();

    const nextProducts = Array.isArray(body.products)
      ? body.products
      : current.products;
    const nextCategories = Array.isArray(body.categories)
      ? body.categories.map((cat) => ({
          ...cat,
          count: nextProducts.filter(
            (p) => p.category.toLowerCase() === cat.name.toLowerCase()
          ).length,
        }))
      : current.categories;

    const updated: StoreData = {
      products: nextProducts,
      categories: nextCategories,
    };

    const diskSaved = writeStore(updated);
    return NextResponse.json({
      ok: true,
      diskSaved,
      data: updated,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to save store data" },
      { status: 400 }
    );
  }
}
