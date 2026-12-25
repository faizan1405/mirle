import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function getAdminToken(email: string, password: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "mirle-admin-secret-key-2026";
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${password}`)
    .digest("hex");
}

export async function GET(req: NextRequest) {
  const expectedEmail = process.env.ADMIN_EMAIL || "admin@mirle.in";
  const expectedPassword = process.env.ADMIN_PASSWORD || "Mirle@2026";
  const expectedToken = getAdminToken(expectedEmail, expectedPassword);

  const cookieToken = req.cookies.get("mirle_admin_auth")?.value;
  const authenticated = Boolean(cookieToken && cookieToken === expectedToken);

  return NextResponse.json({
    authenticated,
    email: authenticated ? expectedEmail : null,
  });
}
