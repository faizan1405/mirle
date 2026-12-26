export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "Fashion" | "Watches" | "Fragrances" | "Accessories" | "Lifestyle";
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  image: string;
  hoverImage?: string;
  description: string;
  seller: string;
}

export const CATEGORIES = [
  { name: "All", count: 8 },
  { name: "Fashion", count: 2 },
  { name: "Watches", count: 2 },
  { name: "Fragrances", count: 2 },
  { name: "Accessories", count: 1 },
  { name: "Lifestyle", count: 1 },
] as const;

export const PRODUCTS: Product[] = [
  {
    id: "mirle-01",
    name: "Aurelia Silk Trench Coat",
    brand: "Mirle Atelier",
    category: "Fashion",
    price: 48500,
    originalPrice: 55000,
    rating: 4.9,
    reviews: 128,
    badge: "Signature",
    image: "/images/products/item-1.jpeg",
    hoverImage: "/images/products/item-2.jpeg",
    description:
      "Tailored champagne-ivory silk-blend trench coat with brushed gold hardware and hand-finished lapels.",
    seller: "Mirle Atelier Dubai",
  },
  {
    id: "mirle-02",
    name: "Sovereign Chronograph 41mm",
    brand: "Maison Valerius",
    category: "Watches",
    price: 125000,
    rating: 5.0,
    reviews: 64,
    badge: "Limited",
    image: "/images/products/item-3.jpeg",
    hoverImage: "/images/products/item-4.jpeg",
    description:
      "18k gold-plated brushed bezel, sapphire crystal glass, and automatic Swiss movement.",
    seller: "Valerius Horology",
  },
  {
    id: "mirle-03",
    name: "Oud Imperial Extrait 100ml",
    brand: "Mirle Parfums",
    category: "Fragrances",
    price: 18900,
    originalPrice: 22000,
    rating: 4.8,
    reviews: 214,
    badge: "Bestseller",
    image: "/images/products/item-5.jpeg",
    hoverImage: "/images/products/item-6.jpeg",
    description:
      "Warm saffron, aged Cambodian oud, and ambergris bottled in hand-cut crystal with a 24k gold cap.",
    seller: "Mirle Parfums",
  },
  {
    id: "mirle-04",
    name: "Palace Leather Weekender",
    brand: "Mirle Atelier",
    category: "Accessories",
    price: 36000,
    rating: 4.9,
    reviews: 89,
    image: "/images/products/item-7.jpeg",
    hoverImage: "/images/products/item-8.jpeg",
    description:
      "Full-grain Italian calfskin travel duffle with suede lining and custom Mirle brass lock.",
    seller: "Mirle Atelier Dubai",
  },
  {
    id: "mirle-05",
    name: "Royal Emerald Velvet Gown",
    brand: "House of Noor",
    category: "Fashion",
    price: 62000,
    rating: 4.9,
    reviews: 47,
    badge: "New Arrival",
    image: "/images/products/item-9.jpeg",
    hoverImage: "/images/products/item-10.jpeg",
    description:
      "Floor-length evening silhouette with subtle gold thread embroidery along the neckline.",
    seller: "House of Noor",
  },
  {
    id: "mirle-06",
    name: "Celeste Gold Automatic",
    brand: "Maison Valerius",
    category: "Watches",
    price: 94000,
    originalPrice: 105000,
    rating: 4.7,
    reviews: 53,
    image: "/images/products/item-2.jpeg",
    hoverImage: "/images/products/item-3.jpeg",
    description:
      "Ultra-thin dress watch with mother-of-pearl dial and alligator-embossed leather strap.",
    seller: "Valerius Horology",
  },
  {
    id: "mirle-07",
    name: "Amber & Rose Elixir 75ml",
    brand: "Mirle Parfums",
    category: "Fragrances",
    price: 14500,
    rating: 4.8,
    reviews: 176,
    image: "/images/products/item-4.jpeg",
    hoverImage: "/images/products/item-5.jpeg",
    description:
      "Damask rose petals layered over Madagascar vanilla and golden benzoin resin.",
    seller: "Mirle Parfums",
  },
  {
    id: "mirle-08",
    name: "VIP Concierge Travel Pass",
    brand: "Mirle Lifestyle",
    category: "Lifestyle",
    price: 75000,
    rating: 5.0,
    reviews: 31,
    badge: "Exclusive",
    image: "/images/products/item-6.jpeg",
    hoverImage: "/images/products/item-7.jpeg",
    description:
      "Annual priority access to partner luxury hotels, private cinema lounges, and chauffeur transfers.",
    seller: "Mirle Concierge",
  },
  {
    id: "mirle-test-01",
    name: "Mirle Live Payment Test (₹1)",
    brand: "Mirle Official",
    category: "Lifestyle",
    price: 1,
    rating: 5.0,
    reviews: 1,
    badge: "Test ₹1",
    image: "/images/products/item-8.jpeg",
    hoverImage: "/images/products/item-6.jpeg",
    description:
      "₹1 live payment verification product for testing Razorpay Checkout.",
    seller: "Mirle Official",
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
