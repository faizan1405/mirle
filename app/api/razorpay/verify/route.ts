import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json();

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { verified: false, error: "RAZORPAY_KEY_SECRET not configured" },
        { status: 400 }
      );
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    const verified = expectedSignature === razorpay_signature;

    return NextResponse.json({ verified });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Signature verification failed" },
      { status: 500 }
    );
  }
}
