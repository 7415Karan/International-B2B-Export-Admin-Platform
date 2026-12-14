/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - SERVER-SIDE CLOUDINARY ENGINE
 * Handles signed server-side uploads, atomic replacement, and asset deletion.
 * NEVER import this module into Client Components. Secrets stay strictly server-side.
 * ==============================================================================
 */

import crypto from "crypto";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from "./imageUtils";

const PLACEHOLDER_VALUES = new Set([
  "",
  "your-cloud-name",
  "your-cloudinary-api-key",
  "your-cloudinary-api-secret",
]);

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

/**
 * Read server-side Cloudinary configuration from environment variables
 */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = (
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    ""
  ).trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if (
    PLACEHOLDER_VALUES.has(cloudName) ||
    PLACEHOLDER_VALUES.has(apiKey) ||
    PLACEHOLDER_VALUES.has(apiSecret)
  ) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Check whether live Cloudinary credentials are configured
 */
export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

/**
 * Verify true binary magic bytes of uploaded image buffer to prevent MIME spoofing
 */
export function detectImageSignature(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF / HEIF ISO BMFF: ....ftypavif / ftypavis
  const ftyp = buffer.subarray(4, 8).toString("ascii");
  const brand = buffer.subarray(8, 12).toString("ascii");
  if (ftyp === "ftyp" && (brand === "avif" || brand === "avis")) {
    return "image/avif";
  }

  return null;
}

/**
 * Validate uploaded image file (MIME type, magic bytes, and max size)
 */
export function validateServerImageBuffer(
  buffer: Buffer,
  declaredMimeType: string
): { valid: boolean; error?: string; detectedType?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Uploaded image file is empty." };
  }

  if (buffer.length > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image exceeds maximum allowed size of 5 MB.",
    };
  }

  if (
    declaredMimeType &&
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      declaredMimeType.toLowerCase() as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: `Unsupported image format (${declaredMimeType}). Allowed: JPG, PNG, WebP, AVIF.`,
    };
  }

  const detectedType = detectImageSignature(buffer);
  if (!detectedType) {
    return {
      valid: false,
      error:
        "Invalid or corrupted image file signature. Only valid JPG, PNG, WebP, or AVIF images are accepted.",
    };
  }

  return { valid: true, detectedType };
}

/**
 * Generate Cloudinary SHA-1 signature for authenticated Upload/Destroy requests
 */
function signCloudinaryParams(
  params: Record<string, string | number | boolean>,
  apiSecret: string
): string {
  const sortedKeys = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort();

  const paramString = sortedKeys
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${paramString}${apiSecret}`)
    .digest("hex");
}

/**
 * Sanitize target folder to prevent path traversal
 */
export function sanitizeCloudinaryFolder(folder?: string | null): string {
  const allowedFolders: Record<string, string> = {
    products: "mohanlal-exim/products",
    categories: "mohanlal-exim/categories",
    banners: "mohanlal-exim/banners",
    certificates: "mohanlal-exim/certificates",
  };

  if (!folder) return allowedFolders.products;
  const normalized = folder.toLowerCase().trim();
  return allowedFolders[normalized] || allowedFolders.products;
}

/**
 * Upload an image buffer securely to Cloudinary from the Next.js server
 */
export async function uploadImageToCloudinary(
  buffer: Buffer,
  options: {
    mimeType: string;
    fileName?: string;
    folder?: string;
    publicId?: string;
  }
): Promise<CloudinaryUploadResult> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error(
      "Cloudinary is not configured on the server. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = sanitizeCloudinaryFolder(options.folder);

  const signedParams: Record<string, string | number | boolean> = {
    folder,
    timestamp,
  };

  if (options.publicId) {
    signedParams.public_id = options.publicId;
    signedParams.overwrite = true;
    signedParams.invalidate = true;
  }

  const signature = signCloudinaryParams(signedParams, config.apiSecret);

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], {
    type: options.mimeType || "image/jpeg",
  });
  formData.append("file", blob, options.fileName || "commodity-image.jpg");
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  if (options.publicId) {
    formData.append("public_id", options.publicId);
    formData.append("overwrite", "true");
    formData.append("invalidate", "true");
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    config.cloudName
  )}/image/upload`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || result.error) {
    throw new Error(
      result?.error?.message ||
        `Cloudinary upload failed with HTTP ${response.status}`
    );
  }

  return {
    publicId: result.public_id,
    url: result.secure_url || result.url,
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

/**
 * Delete an image from Cloudinary by its public_id
 */
export async function deleteImageFromCloudinary(
  publicId: string
): Promise<{ deleted: boolean; result: string }> {
  const cleanPublicId = (publicId || "").trim();
  if (!cleanPublicId) {
    return { deleted: false, result: "empty_public_id" };
  }

  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error(
      "Cloudinary credentials are not configured on the server."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams: Record<string, string | number | boolean> = {
    invalidate: true,
    public_id: cleanPublicId,
    timestamp,
  };

  const signature = signCloudinaryParams(signedParams, config.apiSecret);

  const body = new URLSearchParams({
    public_id: cleanPublicId,
    invalidate: "true",
    timestamp: String(timestamp),
    api_key: config.apiKey,
    signature,
  });

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    config.cloudName
  )}/image/destroy`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(
      data?.error?.message ||
        `Failed to delete Cloudinary asset (${response.status})`
    );
  }

  return {
    deleted: data.result === "ok" || data.result === "not found",
    result: data.result || "unknown",
  };
}
