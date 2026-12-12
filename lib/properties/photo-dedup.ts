"use server";

import sharp from "sharp";
import { createAdminClient, PROPERTY_BUCKET } from "@/lib/supabase/admin";
import { db } from "@/lib/db";

/**
 * Difference Hash (dHash) - computes a 256-bit fingerprint
 * Resize to 17x16, compare adjacent pixels horizontally
 * Returns 64-char hex string
 */
export async function computeDHash(buffer: Buffer): Promise<string> {
  // Resize to 17x16 (16 differences per row = 256 bits)
  const { data, info } = await sharp(buffer)
    .resize(17, 16, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (!data || info.width !== 17 || info.height !== 16) {
    throw new Error("Failed to resize image for dHash");
  }

  let hash = BigInt(0);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const left = data[y * 17 + x];
      const right = data[y * 17 + x + 1];
      hash = (hash << BigInt(1)) | (left > right ? BigInt(1) : BigInt(0));
    }
  }

  // Convert to 64-char hex (256 bits)
  return hash.toString(16).padStart(64, "0");
}

/**
 * Hamming distance between two hex hash strings
 */
export function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return Infinity;

  let dist = 0;
  for (let i = 0; i < hash1.length; i++) {
    const a = parseInt(hash1[i], 16);
    const b = parseInt(hash2[i], 16);
    dist += (a ^ b).toString(2).split("1").length - 1;
  }
  return dist;
}

/**
 * Check if a new photo is a duplicate of any existing photo
 * Returns { isDuplicate: boolean, matchedStorageKey?: string, distance?: number }
 */
export async function checkForDuplicate(
  newHash: string,
  uploadedById: string
): Promise<{ isDuplicate: boolean; matchedStorageKey?: string; distance?: number }> {
  // Threshold: ≤ 10 bits different out of 256 = ~96% similar
  // Adjust based on testing: 5 = strict, 10 = moderate, 15 = loose
  const THRESHOLD = 10;

  // Get all existing fingerprints (could be optimized with pg_trgm or pgvector later)
  const existing = await db.photoFingerprint.findMany({
    where: {
      uploadedById: { not: uploadedById }, // Don't match against own photos
      isDuplicate: false,
    },
    select: { pHash: true, storageKey: true },
  });

  let bestMatch: { storageKey: string; distance: number } | null = null;

  for (const fp of existing) {
    const dist = hammingDistance(newHash, fp.pHash);
    if (dist <= THRESHOLD && (!bestMatch || dist < bestMatch.distance)) {
      bestMatch = { storageKey: fp.storageKey, distance: dist };
    }
  }

  if (bestMatch) {
    return {
      isDuplicate: true,
      matchedStorageKey: bestMatch.storageKey,
      distance: bestMatch.distance,
    };
  }

  return { isDuplicate: false };
}

/**
 * Download image from Supabase Storage, compute dHash, check for duplicates,
 * and store fingerprint. Called during finalizeListing.
 */
export async function processPhotoFingerprints(
  propertyId: string,
  uploadedById: string,
  storageKeys: string[]
): Promise<{
  duplicates: Array<{ storageKey: string; matchedWith: string; distance: number }>;
  processed: number;
}> {
  const admin = createAdminClient();
  const duplicates: Array<{ storageKey: string; matchedWith: string; distance: number }> = [];
  let processed = 0;

  for (const storageKey of storageKeys) {
    try {
      // Download the image from Supabase Storage
      const { data, error } = await admin.storage.from(PROPERTY_BUCKET).download(storageKey);
      if (error || !data) {
        console.error(`Failed to download ${storageKey}:`, error?.message);
        continue;
      }

      const buffer = Buffer.from(await data.arrayBuffer());

      // Compute dHash
      const pHash = await computeDHash(buffer);

      // Check for duplicates
      const result = await checkForDuplicate(pHash, uploadedById);

      // Store fingerprint
      await db.photoFingerprint.create({
        data: {
          storageKey,
          pHash,
          propertyId,
          uploadedById,
          isDuplicate: result.isDuplicate,
          matchedWith: result.matchedStorageKey ?? null,
        },
      });

      if (result.isDuplicate) {
        duplicates.push({
          storageKey,
          matchedWith: result.matchedStorageKey!,
          distance: result.distance!,
        });
      }

      processed++;
    } catch (err) {
      console.error(`Error processing fingerprint for ${storageKey}:`, err);
    }
  }

  return { duplicates, processed };
}

/**
 * Add watermark to an image buffer
 * Returns watermarked buffer
 */
export async function addWatermark(
  buffer: Buffer,
  options: {
    text?: string;
    opacity?: number;
    position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | "center";
    fontSize?: number;
  } = {}
): Promise<Buffer> {
  const {
    text = "Floora-X",
    opacity = 0.3,
    position = "bottom-right",
    fontSize = 24,
  } = options;

  // Get image metadata
  const { width, height } = await sharp(buffer).metadata();
  if (!width || !height) throw new Error("Could not read image metadata");

  // Create watermark SVG
  const watermarkSvg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <style>
        .watermark {
          font-family: 'Sora', 'DM Sans', Arial, sans-serif;
          font-weight: 700;
          font-size: ${fontSize}px;
          fill: white;
          opacity: ${opacity};
          paint-order: stroke;
          stroke: #0B2545;
          stroke-width: ${Math.max(1, fontSize / 8)}px;
        }
      </style>
      <text x="${getX(position, width, fontSize)}"
            y="${getY(position, height, fontSize)}"
            class="watermark"
            text-anchor="${getAnchor(position)}"
            dominant-baseline="${getBaseline(position)}">
        ${text}
      </text>
    </svg>
  `;

  const watermarkBuffer = Buffer.from(watermarkSvg);

  // Composite watermark onto image
  return sharp(buffer)
    .composite([{ input: watermarkBuffer, blend: "over" }])
    .toBuffer();
}

function getX(position: string, width: number, fontSize: number): number {
  const padding = Math.max(20, fontSize);
  switch (position) {
    case "bottom-left":
    case "top-left":
      return padding;
    case "bottom-right":
    case "top-right":
      return width - padding;
    case "center":
    default:
      return width / 2;
  }
}

function getY(position: string, height: number, fontSize: number): number {
  const padding = Math.max(20, fontSize);
  switch (position) {
    case "top-left":
    case "top-right":
      return padding + fontSize;
    case "bottom-left":
    case "bottom-right":
      return height - padding;
    case "center":
    default:
      return height / 2 + fontSize / 2;
  }
}

function getAnchor(position: string): "start" | "middle" | "end" {
  switch (position) {
    case "bottom-left":
    case "top-left":
      return "start";
    case "bottom-right":
    case "top-right":
      return "end";
    case "center":
    default:
      return "middle";
  }
}

function getBaseline(position: string): "hanging" | "middle" | "alphabetic" {
  switch (position) {
    case "top-left":
    case "top-right":
      return "hanging";
    case "bottom-left":
    case "bottom-right":
      return "alphabetic";
    case "center":
    default:
      return "middle";
  }
}