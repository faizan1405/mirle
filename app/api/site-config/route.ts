import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { DEFAULT_SITE_CONFIG, SiteConfig } from "@/lib/siteConfig";
import { dbGetJson, dbSetJson } from "@/lib/db";

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(DATA_DIR, "site-config.json");

let memoryConfig: SiteConfig | null = null;

async function readConfig(): Promise<SiteConfig> {
  const dbData = await dbGetJson<SiteConfig>("site_config");
  if (dbData) {
    memoryConfig = { ...DEFAULT_SITE_CONFIG, ...dbData };
    return memoryConfig;
  }
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Partial<SiteConfig>;
      memoryConfig = {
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
      return memoryConfig;
    }
  } catch {
    // fallback
  }
  if (memoryConfig) return memoryConfig;
  memoryConfig = DEFAULT_SITE_CONFIG;
  return memoryConfig;
}

async function writeConfig(config: SiteConfig): Promise<boolean> {
  memoryConfig = config;
  await dbSetJson("site_config", config);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const config = await readConfig();
  return NextResponse.json(config, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  try {
    const incoming = (await req.json()) as SiteConfig;
    const diskSaved = await writeConfig(incoming);
    return NextResponse.json({ ok: true, diskSaved, config: incoming });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to save site config" },
      { status: 400 }
    );
  }
}
