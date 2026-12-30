import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { missingVehicleImage } from "./missing-vehicle-image";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatInrLakh(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "Price not verified";
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceRange(
  min: number | null | undefined,
  max: number | null | undefined
): string {
  if (min == null && max == null) return "Price not verified";
  if (min != null && max != null && min !== max) {
    return `${formatInrLakh(min)} – ${formatInrLakh(max)}`;
  }
  return formatInrLakh(min ?? max);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function safeImageFallback(label: string): string {
  return missingVehicleImage(label);
}

/**
 * Maps local /images/<file>.<ext> photos to crisp 720px WebP card thumbnails
 * in /images/thumbs/<file>.webp so listing pages load ~15x faster while
 * vehicle detail pages & the lightbox keep the full-resolution originals.
 */
export function cardThumbUrl(url: string): string {
  if (!url || !url.startsWith("/images/") || url.startsWith("/images/thumbs/")) return url;
  return url.replace(/^\/images\/([^/]+)\.(jpg|jpeg|png|webp)$/i, "/images/thumbs/$1.webp");
}
