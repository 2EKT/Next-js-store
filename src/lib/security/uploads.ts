import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

export const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const ALLOWED_PDF_MIME = new Set(["application/pdf"]);

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadFolder = "categories" | "products" | "shadecards" | "pdfs" | "avatars";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

/**
 * Verify magic bytes so a renamed executable/script cannot spoof an image or PDF.
 */
export function hasValidMagicBytes(buffer: Uint8Array, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/gif":
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
      );
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50
      );
    case "application/pdf":
      return (
        buffer[0] === 0x25 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x44 &&
        buffer[3] === 0x46
      );
    default:
      return false;
  }
}

export function resolveSafeUploadPath(folder: UploadFolder, filename: string): string {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes("..")) {
    throw new Error("Invalid filename");
  }
  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads", folder);
  const fullPath = path.resolve(uploadsRoot, filename);
  if (!fullPath.startsWith(uploadsRoot + path.sep)) {
    throw new Error("Path traversal blocked");
  }
  return fullPath;
}

export async function saveValidatedUpload(
  file: File,
  folder: UploadFolder,
  kind: "image" | "pdf"
): Promise<string> {
  const allowedMimes = kind === "image" ? ALLOWED_IMAGE_MIME : ALLOWED_PDF_MIME;
  const maxBytes = kind === "image" ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;

  if (!allowedMimes.has(file.type)) {
    throw new Error(`Unsupported ${kind} file type: ${file.type || "unknown"}`);
  }
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(
      `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))}MB`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (!hasValidMagicBytes(bytes, file.type)) {
    throw new Error(`File signature does not match declared type ${file.type}`);
  }

  const ext = MIME_TO_EXT[file.type];
  const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const destPath = resolveSafeUploadPath(folder, safeName);

  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, bytes);

  return `/uploads/${folder}/${safeName}`;
}
