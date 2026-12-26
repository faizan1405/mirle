import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";

export const metadata = {
  title: "Contact Us | MIRLE",
  description: "Contact Mirle customer support and concierge.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FAF3E0] text-[#111111] px-4 sm:px-8 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-10 shadow-xs">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7314] hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Mirle
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold uppercase mb-4">
          Contact Us
        </h1>
        <p className="text-sm text-black/70 mb-6">
          Have questions about your order, shipping, or luxury concierge services? Reach out to our team below.
        </p>
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#B5891B]" />
            <span><strong>Email:</strong> afzinternational786@gmail.com</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#B5891B]" />
            <span><strong>Phone:</strong> +91 76001 51288</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#B5891B]" />
            <span><strong>Business Address:</strong> Mirle Official Store, India (https://mirle.in)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
