import nodemailer from "nodemailer";

export interface OrderEmailPayload {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  item: string;
  itemsCount: number;
  total: number;
  discount?: number;
  couponCode?: string;
  paymentMethod: string;
  paymentId?: string;
  date: string;
}

const DEFAULT_NOTIFY_EMAIL = "afzinternational786@gmail.com";

export async function sendOrderNotification(order: OrderEmailPayload) {
  const user = process.env.GMAIL_USER || DEFAULT_NOTIFY_EMAIL;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to = process.env.ORDER_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL;

  if (!pass) {
    console.warn(
      "[Mailer] GMAIL_APP_PASSWORD is not set; skipping order notification email."
    );
    return { skipped: true };
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  const formattedTotal = `₹${Number(order.total || 0).toLocaleString("en-IN")}`;
  const subject = `New Mirlé Order ${order.id} — ${formattedTotal} (${order.paymentMethod})`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e0d5; border-radius: 12px; overflow: hidden; background: #fffdf8;">
      <div style="background: #0b0b0c; color: #d4af37; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 2px;">MIRLÉ</h2>
        <p style="margin: 4px 0 0; color: #e5e0d5; font-size: 13px;">New Order Notification</p>
      </div>
      <div style="padding: 24px; color: #1a1a1a; font-size: 14px; line-height: 1.6;">
        <p style="margin-top: 0;">A new order has been placed on <strong>mirle.in</strong>:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #666;">Order ID</td><td style="padding: 6px 0; font-weight: bold;">${order.id}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Date</td><td style="padding: 6px 0;">${order.date}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Customer</td><td style="padding: 6px 0; font-weight: bold;">${order.customer}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Phone</td><td style="padding: 6px 0;">${order.phone || "N/A"}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Email</td><td style="padding: 6px 0;">${order.email || "N/A"}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Address</td><td style="padding: 6px 0;">${order.address || "N/A"}</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Item(s)</td><td style="padding: 6px 0;">${order.item} (${order.itemsCount})</td></tr>
          <tr><td style="padding: 6px 0; color: #666;">Payment</td><td style="padding: 6px 0;">${order.paymentMethod}${order.paymentId ? ` (${order.paymentId})` : ""}</td></tr>
          ${order.couponCode ? `<tr><td style="padding: 6px 0; color: #666;">Coupon</td><td style="padding: 6px 0;">${order.couponCode} (-₹${order.discount || 0})</td></tr>` : ""}
          <tr><td style="padding: 10px 0 6px; color: #666; border-top: 1px solid #e5e0d5;">Total</td><td style="padding: 10px 0 6px; font-weight: bold; font-size: 16px; border-top: 1px solid #e5e0d5;">${formattedTotal}</td></tr>
        </table>
        <a href="https://mirle.in/admin" style="display: inline-block; background: #0b0b0c; color: #d4af37; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: bold; font-size: 13px;">View in Admin Panel</a>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Mirlé Store" <${user}>`,
    to,
    subject,
    html,
  });

  return { sent: true };
}
