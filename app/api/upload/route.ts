import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    const ext = path.extname(file.name) || "";
    const base = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40);
    const filename = `${Date.now()}-${base || "media"}${ext}`;
    const targetPath = path.join(UPLOAD_DIR, filename);

    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
    });
  } catch (err) {
    console.error("[Upload] Failed:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
