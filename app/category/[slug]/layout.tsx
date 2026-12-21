import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const matched =
    CATEGORIES.find((c) => c.name.toLowerCase() === slug.toLowerCase())?.name ||
    "All";

  const title = `${matched} Collection`;
  const description = `Shop ${matched} at MIRLE — curated luxury ${matched.toLowerCase()} with express delivery, COD, and Razorpay online checkout.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${matched.toLowerCase()}`,
    },
    openGraph: {
      title: `${title} | MIRLE`,
      description,
      url: `https://mirle.vercel.app/category/${matched.toLowerCase()}`,
    },
  };
}

export default function CategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
