import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Shipping & Delivery Policy | MIRLÃ‰",
  description: "MirlÃ© shipping timelines and express delivery policy.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF3E0] text-[#111111] px-4 sm:px-8 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-10 shadow-xs space-y-4 text-sm text-black/80 leading-relaxed">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline mb-2">
          <ArrowLeft className="w-4 h-4" /> Back to MirlÃ©
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase text-[#111111]">
          Shipping &amp; Delivery Policy
        </h1>
        <p>
          All orders placed on MIRLÃ‰ (https://mirle.in) are processed within 1â€“2 business days.
        </p>
        <p>
          Complimentary Express Delivery is available on orders above â‚¹15,000 across India. Standard delivery takes 3â€“6 business days depending on your location. Tracking details are shared via email/SMS upon dispatch.
        </p>
      </div>
    </div>
  );
}
