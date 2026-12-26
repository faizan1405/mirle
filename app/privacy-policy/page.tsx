import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | MIRLÃ‰",
  description: "MirlÃ© privacy policy and data protection practices.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF3E0] text-[#111111] px-4 sm:px-8 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-10 shadow-xs space-y-4 text-sm text-black/80 leading-relaxed">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline mb-2">
          <ArrowLeft className="w-4 h-4" /> Back to MirlÃ©
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase text-[#111111]">
          Privacy Policy
        </h1>
        <p>
          At MIRLÃ‰ (https://mirle.in), we respect your privacy and are committed to protecting your personal information.
        </p>
        <p>
          We collect only the information necessary to process your orders, deliver products, and provide customer support. All online payments are processed securely through Razorpay using encrypted connections; we do not store your card or UPI credentials on our servers.
        </p>
        <p>
          For any privacy-related queries, please contact us at afzinternational786@gmail.com.
        </p>
      </div>
    </div>
  );
}
