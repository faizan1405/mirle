export interface VideoReelConfig {
  id: string;
  title: string;
  tag: string;
  img: string;
  videoUrl?: string;
  cat: string;
}

export interface CategoryBannerConfig {
  img: string;
  tagline: string;
  subtitle: string;
}

export interface SiteConfig {
  promoStripText: string;
  hero: {
    img: string;
    badge: string;
    headline: string;
    subtitle: string;
  };
  campaignBanner: {
    img: string;
    videoUrl?: string;
    tag: string;
    title: string;
    ctaLabel: string;
  };
  videoReels: VideoReelConfig[];
  categoryBanners: Record<string, CategoryBannerConfig>;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  promoStripText:
    "HELLO, GOLDEN LUXE SEASON! — Extra 10% Instant Savings via Razorpay & Free Express Shipping",
  hero: {
    img: "/images/mirle-banner.jpg",
    badge: "Mirlé Luxe Edit 2026",
    headline: "RADIANCE, CRAFTED FOR YOU.",
    subtitle:
      "Discover Mirlé's curated world of tailored silk fashion, Swiss horology, and signature oud fragrances.",
  },
  campaignBanner: {
    img: "/images/products/item-5.jpeg",
    videoUrl: "",
    tag: "Campaign Film",
    title: "Discover The New Line-Up",
    ctaLabel: "Shop Oud Imperial",
  },
  videoReels: [
    {
      id: "reel-1",
      title: "Oud Imperial — The Craft",
      tag: "Fragrance Film",
      img: "/images/products/item-5.jpeg",
      videoUrl: "",
      cat: "Fragrances",
    },
    {
      id: "reel-2",
      title: "Aurelia Silk — Runway Edit",
      tag: "Atelier Film",
      img: "/images/products/item-1.jpeg",
      videoUrl: "",
      cat: "Fashion",
    },
    {
      id: "reel-3",
      title: "Sovereign 41mm — Horology",
      tag: "Watchmaking",
      img: "/images/products/item-3.jpeg",
      videoUrl: "",
      cat: "Watches",
    },
  ],
  categoryBanners: {
    All: {
      img: "/images/banners/all-banner.webp",
      tagline: "The Complete Mirlé Edit",
      subtitle:
        "Explore tailored fashion, Swiss horology, oud fragrances, and curated luxury.",
    },
    Fashion: {
      img: "/images/banners/fashion-banner.webp",
      tagline: "Mirlé Atelier Couture",
      subtitle:
        "Tailored champagne-ivory silk trench coats and hand-embroidered eveningwear.",
    },
    Watches: {
      img: "/images/banners/watches-banner.webp",
      tagline: "Maison Valerius Horology",
      subtitle:
        "18k gold-plated bezels, sapphire crystal, and automatic Swiss precision.",
    },
    Fragrances: {
      img: "/images/banners/fragrances-banner.webp",
      tagline: "Haute Parfumerie",
      subtitle:
        "Aged Cambodian oud, warm saffron, and Damask rose bottled in hand-cut crystal.",
    },
    Accessories: {
      img: "/images/banners/accessories-banner.jpg",
      tagline: "Italian Leather Goods",
      subtitle:
        "Full-grain calfskin weekenders and bespoke travel essentials with brass hardware.",
    },
    Lifestyle: {
      img: "/images/banners/lifestyle-banner.webp",
      tagline: "Mirlé VIP Concierge",
      subtitle:
        "Priority access to partner luxury hotels, private lounges, and chauffeur transfers.",
    },
  },
};

const STORAGE_KEY = "mirle_site_config_v1";

export function loadSiteConfig(): SiteConfig {
  if (typeof window === "undefined") return DEFAULT_SITE_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...parsed,
      hero: { ...DEFAULT_SITE_CONFIG.hero, ...(parsed.hero || {}) },
      campaignBanner: {
        ...DEFAULT_SITE_CONFIG.campaignBanner,
        ...(parsed.campaignBanner || {}),
      },
      videoReels:
        parsed.videoReels && parsed.videoReels.length > 0
          ? parsed.videoReels
          : DEFAULT_SITE_CONFIG.videoReels,
      categoryBanners: {
        ...DEFAULT_SITE_CONFIG.categoryBanners,
        ...(parsed.categoryBanners || {}),
      },
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveSiteConfig(config: SiteConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore quota errors
  }
}

export function resetSiteConfig(): SiteConfig {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return DEFAULT_SITE_CONFIG;
}

export async function fetchLiveSiteConfig(): Promise<SiteConfig> {
  try {
    const res = await fetch("/api/site-config", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as SiteConfig;
      saveSiteConfig(data);
      return data;
    }
  } catch {
    // fallback to localStorage
  }
  return loadSiteConfig();
}

export async function saveLiveSiteConfig(
  config: SiteConfig
): Promise<{ ok: boolean; error?: string }> {
  try {
    saveSiteConfig(config);
  } catch {
    // ignore localStorage quota errors
  }
  try {
    const res = await fetch("/api/site-config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
