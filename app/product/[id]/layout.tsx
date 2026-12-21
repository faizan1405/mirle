import type { Metadata } from "next";
import { Suspense } from "react";
import { PRODUCTS } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  return {
    title: `${product.name} — ${product.brand}`,
    description: product.description,
    keywords: [
      product.name,
      product.brand,
      product.category,
      "Mirle",
      "Buy online India",
    ],
    alternates: {
      canonical: `/product/${product.id}`,
    },
    openGraph: {
      title: `${product.name} | MIRLE`,
      description: product.description,
      url: `https://mirle.vercel.app/product/${product.id}`,
      images: [
        {
          url: product.image,
          alt: product.name,
        },
      ],
    },
  };
}

async function ProductSchema({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: `https://mirle.vercel.app${product.image}`,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: "https://schema.org/InStock",
      url: `https://mirle.vercel.app/product/${product.id}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviews,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
    />
  );
}

export default function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <ProductSchema params={params} />
      </Suspense>
      {children}
    </>
  );
}
