import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface LiveOrder {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  item: string;
  itemsCount: number;
  total: number;
  paymentMethod: string;
  paymentId?: string;
  status: "Processing" | "Shipped" | "Delivered";
  date: string;
}

export interface LiveCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: number;
  spent: number;
  tier: "VIP Luxe" | "Gold" | "Member";
}

interface OrdersStore {
  orders: LiveOrder[];
  customers: LiveCustomer[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

const DEFAULT_ORDERS: OrdersStore = {
  orders: [
    {
      id: "MRL-9042",
      customer: "Aarav Mehta",
      email: "aarav.mehta@example.com",
      phone: "+91 98201 44510",
      address: "Bandra West, Mumbai - 400050",
      item: "Sovereign Chronograph 41mm",
      itemsCount: 1,
      total: 125000,
      paymentMethod: "Razorpay Verified",
      status: "Delivered",
      date: "17 Dec 2026",
    },
    {
      id: "MRL-9041",
      customer: "Zoya Khan",
      email: "zoya.k@example.com",
      phone: "+91 98112 77320",
      address: "South Extension, New Delhi - 110049",
      item: "Oud Imperial Extrait 100ml",
      itemsCount: 1,
      total: 18900,
      paymentMethod: "Cash on Delivery",
      status: "Shipped",
      date: "17 Dec 2026",
    },
  ],
  customers: [
    {
      id: "CUST-01",
      name: "Aarav Mehta",
      email: "aarav.mehta@example.com",
      phone: "+91 98201 44510",
      city: "Mumbai",
      orders: 1,
      spent: 125000,
      tier: "VIP Luxe",
    },
    {
      id: "CUST-02",
      name: "Zoya Khan",
      email: "zoya.k@example.com",
      phone: "+91 98112 77320",
      city: "New Delhi",
      orders: 1,
      spent: 18900,
      tier: "Gold",
    },
  ],
};

let memoryOrders: OrdersStore | null = null;

function readOrders(): OrdersStore {
  try {
    if (fs.existsSync(ORDERS_FILE)) {
      const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
      const parsed = JSON.parse(raw) as OrdersStore;
      if (Array.isArray(parsed.orders) && Array.isArray(parsed.customers)) {
        memoryOrders = parsed;
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  if (memoryOrders) return memoryOrders;
  memoryOrders = DEFAULT_ORDERS;
  return memoryOrders;
}

function writeOrders(data: OrdersStore): boolean {
  memoryOrders = data;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const data = readOrders();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const current = readOrders();

    const newOrder: LiveOrder = {
      id: body.id || `MRL-${Math.floor(1000 + Math.random() * 9000)}`,
      customer: String(body.customer || "Guest Customer").trim(),
      email: String(body.email || "").trim(),
      phone: String(body.phone || "").trim(),
      address: String(body.address || "").trim(),
      item: String(body.item || "Mirle Order").trim(),
      itemsCount: Number(body.itemsCount || 1),
      total: Number(body.total || 0),
      paymentMethod: String(body.paymentMethod || "Cash on Delivery"),
      paymentId: body.paymentId ? String(body.paymentId) : undefined,
      status: "Processing",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    const nextOrders = [newOrder, ...current.orders];

    const existingIdx = current.customers.findIndex(
      (c) =>
        (newOrder.email &&
          c.email.toLowerCase() === newOrder.email.toLowerCase()) ||
        (newOrder.phone && c.phone === newOrder.phone)
    );

    const nextCustomers = [...current.customers];
    if (existingIdx >= 0) {
      const existing = nextCustomers[existingIdx];
      const updatedSpent = existing.spent + newOrder.total;
      nextCustomers[existingIdx] = {
        ...existing,
        name: newOrder.customer || existing.name,
        phone: newOrder.phone || existing.phone,
        orders: existing.orders + 1,
        spent: updatedSpent,
        tier:
          updatedSpent >= 100000
            ? "VIP Luxe"
            : updatedSpent >= 25000
            ? "Gold"
            : "Member",
      };
    } else {
      nextCustomers.unshift({
        id: `CUST-${String(current.customers.length + 1).padStart(2, "0")}`,
        name: newOrder.customer,
        email: newOrder.email || "guest@mirle.in",
        phone: newOrder.phone || "N/A",
        city: String(body.city || "India"),
        orders: 1,
        spent: newOrder.total,
        tier:
          newOrder.total >= 100000
            ? "VIP Luxe"
            : newOrder.total >= 25000
            ? "Gold"
            : "Member",
      });
    }

    const updated = { orders: nextOrders, customers: nextCustomers };
    writeOrders(updated);
    return NextResponse.json({ ok: true, order: newOrder });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to create order" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, status } = await req.json();
    const current = readOrders();
    const nextOrders = current.orders.map((o) =>
      o.id === id ? { ...o, status } : o
    );
    const updated = { ...current, orders: nextOrders };
    writeOrders(updated);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to update order status" },
      { status: 400 }
    );
  }
}
