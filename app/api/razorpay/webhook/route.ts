import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (webhookSecret) {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      if (expectedSignature !== signature) {
        return NextResponse.json(
          { received: false, error: "Invalid webhook signature" },
          { status: 400 }
        );
      }
    }

    const payload = JSON.parse(rawBody || "{}");
    const event = payload?.event || "unknown";

    // Supported Razorpay events: payment.captured, payment.failed, order.paid
    return NextResponse.json({
      received: true,
      event,
      signatureVerified: Boolean(webhookSecret),
    });
  } catch {
    return NextResponse.json(
      { received: false, error: "Invalid webhook payload" },
      { status: 400 }
    );
  }
}
