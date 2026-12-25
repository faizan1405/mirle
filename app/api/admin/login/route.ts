import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function getAdminToken(email: string, password: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "mirle-admin-secret-key-2026";
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${password}`)
    .digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    const expectedEmail = process.env.ADMIN_EMAIL || "admin@mirle.in";
    const expectedPassword = process.env.ADMIN_PASSWORD || "Mirle@2026";

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.trim().toLowerCase() !== expectedEmail.toLowerCase() ||
      password !== expectedPassword
    ) {
      return NextResponse.json(
        { authenticated: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = getAdminToken(expectedEmail, expectedPassword);
    const res = NextResponse.json({ authenticated: true, email: expectedEmail });
    res.cookies.set("mirle_admin_auth", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "Login failed" },
      { status: 500 }
    );
  }
}
