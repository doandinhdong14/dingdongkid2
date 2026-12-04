import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export interface StoredMediaResult {
  fileUrl: string;
  fileName: string;
  fileType: "image" | "audio";
  mimeType: string;
  fileSize: number;
}

/**
 * Storage abstraction layer.
 * Phase 1 stores files under /public/uploads and can be swapped to Cloudflare R2 / AWS S3
 * by checking process.env.S3_BUCKET without changing API callers.
 */
export async function saveUploadedFile(file: File): Promise<StoredMediaResult> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || (file.type.startsWith("audio/") ? ".webm" : ".png");
  const baseName = path
    .basename(file.name, ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${baseName || "media"}${ext}`;
  const targetPath = path.join(UPLOAD_DIR, uniqueName);

  await fs.writeFile(targetPath, buffer);

  const isAudio =
    file.type.startsWith("audio/") ||
    [".mp3", ".wav", ".ogg", ".webm", ".m4a"].includes(ext.toLowerCase());

  return {
    fileUrl: `/uploads/${uniqueName}`,
    fileName: file.name || uniqueName,
    fileType: isAudio ? "audio" : "image",
    mimeType: file.type || (isAudio ? "audio/mpeg" : "image/png"),
    fileSize: buffer.byteLength,
  };
}

export async function deleteUploadedFile(fileUrl: string): Promise<void> {
  if (!fileUrl.startsWith("/uploads/")) return;
  const filename = path.basename(fileUrl);
  const targetPath = path.join(UPLOAD_DIR, filename);
  try {
    await fs.unlink(targetPath);
  } catch {
    // Ignore missing files
  }
}
