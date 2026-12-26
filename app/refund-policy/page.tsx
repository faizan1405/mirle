import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Refund & Cancellation Policy | MIRLÉ",
  description: "Mirlé refund, return, and order cancellation policy.",
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF3E0] text-[#111111] px-4 sm:px-8 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-10 shadow-xs space-y-4 text-sm text-black/80 leading-relaxed">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline mb-2">
          <ArrowLeft className="w-4 h-4" /> Back to Mirlé
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase text-[#111111]">
          Refund &amp; Cancellation Policy
        </h1>
        <p>
          Orders can be cancelled within 24 hours of placement before dispatch by contacting us at afzinternational786@gmail.com or +91 76001 51288.
        </p>
        <p>
          Eligible returns are accepted within 7 days of delivery for unused, sealed items in original packaging. Once inspected and approved, refunds are processed within 5–7 business days to the original payment method via Razorpay.
        </p>
      </div>
    </div>
  );
}
