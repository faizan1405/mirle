import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions | MIRLÃ‰",
  description: "Terms and conditions for shopping on MirlÃ©.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF3E0] text-[#111111] px-4 sm:px-8 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-10 shadow-xs space-y-4 text-sm text-black/80 leading-relaxed">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline mb-2">
          <ArrowLeft className="w-4 h-4" /> Back to MirlÃ©
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase text-[#111111]">
          Terms &amp; Conditions
        </h1>
        <p>
          By accessing and placing an order on MIRLÃ‰ (https://mirle.in), operated by <strong>AFZ INTERNATIONAL</strong> (GSTIN: 24AYQPL8236P1ZK), you agree to be bound by these terms and conditions.
        </p>
        <p>
          All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless stated otherwise. Orders are subject to product availability and payment verification via Razorpay or Cash on Delivery (COD).
        </p>
        <p>
          MIRLÃ‰ reserves the right to update product pricing, descriptions, and policies at any time without prior notice.
        </p>
      </div>
    </div>
  );
}
