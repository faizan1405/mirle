import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mirle.vercel.app"),
  title: {
    default: "MIRLE — Curated Luxury, Fashion, Fragrances & Lifestyle",
    template: "%s | MIRLE",
  },
  description:
    "Shop Mirle's curated collection of tailored silk fashion, Swiss horology, aged oud fragrances, Italian leather accessories, and VIP lifestyle essentials.",
  keywords: [
    "Mirle",
    "Mirle luxury",
    "oud perfume India",
    "luxury fashion India",
    "Swiss chronograph watches",
    "Italian leather weekender",
    "Mirle Atelier",
    "Mirle Parfums",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://mirle.vercel.app",
    siteName: "MIRLE",
    title: "MIRLE — Curated Luxury, Fashion, Fragrances & Lifestyle",
    description:
      "Discover Mirle's curated world of tailored silk fashion, Swiss horology, and signature oud fragrances.",
    images: [
      {
        url: "/images/mirle-banner.jpg",
        width: 1200,
        height: 630,
        alt: "MIRLE Luxury Storefront",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MIRLE — Curated Luxury, Fashion & Fragrances",
    description:
      "Tailored silk silhouettes, Swiss horology, and aged oud fragrances.",
    images: ["/images/mirle-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "MIRLE",
        url: "https://mirle.vercel.app",
        logo: "https://mirle.vercel.app/images/mirle-banner.jpg",
      },
      {
        "@type": "WebSite",
        name: "MIRLE",
        url: "https://mirle.vercel.app",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://mirle.vercel.app/category/all?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${syne.variable}`}>
      <body className="bg-[#FAF3E0] text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
