import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { dbGetJson, dbSetJson } from "@/lib/db";

export interface Coupon {
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
}

const DEFAULT_COUPONS: Coupon[] = [
  { code: "MIRLE10", type: "percent", value: 10, minOrder: 5000, active: true },
  { code: "LUXE500", type: "flat", value: 500, minOrder: 2000, active: true },
];

const DATA_DIR = path.join(process.cwd(), "data");
const COUPONS_FILE = path.join(DATA_DIR, "coupons.json");

let memoryCoupons: Coupon[] | null = null;

async function readCoupons(): Promise<Coupon[]> {
  const dbData = await dbGetJson<Coupon[]>("coupons");
  if (Array.isArray(dbData)) {
    memoryCoupons = dbData;
    return dbData;
  }
  try {
    if (fs.existsSync(COUPONS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(COUPONS_FILE, "utf-8")) as Coupon[];
      if (Array.isArray(parsed)) {
        memoryCoupons = parsed;
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  if (memoryCoupons) return memoryCoupons;
  memoryCoupons = DEFAULT_COUPONS;
  return memoryCoupons;
}

async function writeCoupons(coupons: Coupon[]): Promise<void> {
  memoryCoupons = coupons;
  await dbSetJson("coupons", coupons);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(COUPONS_FILE, JSON.stringify(coupons, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export async function GET() {
  const coupons = await readCoupons();
  return NextResponse.json({ coupons }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (Array.isArray(body.coupons)) {
      await writeCoupons(body.coupons);
      return NextResponse.json({ ok: true, coupons: body.coupons });
    }
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    const coupons = await readCoupons();
    const match = coupons.find((c) => c.code === code && c.active);
    if (!match) {
      return NextResponse.json({ valid: false, error: "Invalid coupon code" }, { status: 404 });
    }
    if (subtotal < match.minOrder) {
      return NextResponse.json(
        { valid: false, error: `Minimum order ₹${match.minOrder.toLocaleString("en-IN")} required` },
        { status: 400 }
      );
    }
    const discount =
      match.type === "percent"
        ? Math.round((subtotal * match.value) / 100)
        : Math.min(match.value, subtotal);
    return NextResponse.json({ valid: true, coupon: match, discount });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}
