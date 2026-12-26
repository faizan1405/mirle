import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PRODUCTS, CATEGORIES, Product } from "@/lib/data";
import { dbGetJson, dbSetJson } from "@/lib/db";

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
      stock: p.stock ?? 25,
      variants:
        p.variants ??
        (p.category === "Fragrances"
          ? ["50ml", "100ml"]
          : p.category === "Fashion"
          ? ["S", "M", "L"]
          : ["Standard"]),
      seoKeywords: [p.category.toLowerCase(), p.brand.toLowerCase(), "mirle"],
    })),
    categories: CATEGORIES.filter((c) => c.name !== "All").map((c) => ({
      name: c.name,
      description: `Curated ${c.name.toLowerCase()} collection by Mirlé.`,
      count: PRODUCTS.filter((p) => p.category === c.name).length,
    })),
  };
}

let memoryStore: StoreData | null = null;

async function readStore(): Promise<StoreData> {
  const dbData = await dbGetJson<StoreData>("store");
  if (dbData && Array.isArray(dbData.products)) {
    memoryStore = dbData;
    return dbData;
  }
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
    // fallback
  }
  if (memoryStore) return memoryStore;
  memoryStore = getDefaultStore();
  await writeStore(memoryStore);
  return memoryStore;
}

async function writeStore(data: StoreData): Promise<void> {
  memoryStore = data;
  await dbSetJson("store", data);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export async function GET() {
  const data = await readStore();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<StoreData>;
    const current = await readStore();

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

    await writeStore(updated);
    return NextResponse.json({ ok: true, data: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to save store data" },
      { status: 400 }
    );
  }
}
