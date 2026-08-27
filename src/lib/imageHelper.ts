export interface ImageSourceObj {
  mediaUrl?: string;
  url?: string;
  src?: string;
  path?: string;
  [key: string]: unknown;
}

export function getImageUrl(source: unknown, fallback: string = "/images/placeholder.png"): string {
  if (!source) return fallback;

  if (typeof source === "string") {
    const trimmed = source.trim();
    if (trimmed.length > 0) {
      if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("/") ||
        trimmed.startsWith("data:") ||
        trimmed.startsWith("blob:")
      ) {
        return trimmed;
      }
      return `/${trimmed}`;
    }
  }

  if (typeof source === "object" && source !== null) {
    const obj = source as ImageSourceObj;
    if (typeof obj.mediaUrl === "string" && obj.mediaUrl.trim().length > 0) {
      return getImageUrl(obj.mediaUrl, fallback);
    }
    if (typeof obj.url === "string" && obj.url.trim().length > 0) {
      return getImageUrl(obj.url, fallback);
    }
    if (typeof obj.src === "string" && obj.src.trim().length > 0) {
      return getImageUrl(obj.src, fallback);
    }
    if (typeof obj.path === "string" && obj.path.trim().length > 0) {
      return getImageUrl(obj.path, fallback);
    }
  }

  return fallback;
}

export interface ProductLike {
  thumbnail?: unknown;
  image?: unknown;
  mediaUrl?: unknown;
  imageUrl?: unknown;
  images?: unknown[];
  [key: string]: unknown;
}

const DISH_FALLBACK_MAP: Record<string, string> = {
  "briyani": "/images/cat_biryani.png",
  "biryani": "/images/cat_biryani.png",
  "duck fry": "/images/cat_fry.jpg",
  "duck gravy": "/images/cat_gravy.jpg",
  "fry": "/images/cat_fry.jpg",
  "gravy": "/images/cat_gravy.jpg",
  "nattukozhi": "/images/cat_fresh_meat.jpg",
  "chicken": "/images/cat_fresh_meat.jpg",
  "mutton": "/images/cat_fresh_meat.jpg",
  "meat": "/images/cat_fresh_meat.jpg",
  "egg": "/images/cat_eggs.jpg",
  "live": "/images/cat_live_birds.jpg",
  "duck": "/images/cat_live_birds.jpg",
  "soup": "/images/cat_soups.jpg",
  "meals": "/images/cat_meals.jpg",
  "meal": "/images/cat_meals.jpg",
  "parotta": "/images/cat_parotta.jpg",
  "veechu": "/images/cat_parotta.jpg",
  "dosa": "/images/cat_dosa.png",
  "roast": "/images/cat_dosa.png",
  "idli": "/images/cat_breakfast_dinner.jpg",
  "idly": "/images/cat_breakfast_dinner.jpg",
  "noodle": "/images/cat_ricenoodles.jpg",
  "rice": "/images/cat_ricenoodles.jpg",
  "starter": "/images/cat_starter.jpg"
};

export function extractProductImage(product: unknown, fallback: string = "/images/placeholder.png"): string {
  if (!product || typeof product !== "object") return fallback;

  const prod = product as ProductLike;

  if (prod.thumbnail) {
    const url = getImageUrl(prod.thumbnail, "");
    if (url) return url;
  }

  if (prod.image) {
    const url = getImageUrl(prod.image, "");
    if (url) return url;
  }

  if (prod.mediaUrl) {
    const url = getImageUrl(prod.mediaUrl, "");
    if (url) return url;
  }

  if (prod.imageUrl) {
    const url = getImageUrl(prod.imageUrl, "");
    if (url) return url;
  }

  if (Array.isArray(prod.images) && prod.images.length > 0) {
    const url = getImageUrl(prod.images[0], "");
    if (url) return url;
  }

  // Check title against known food categories if no thumbnail URL is found
  if (typeof prod.title === "string") {
    const titleLower = prod.title.toLowerCase();
    for (const [key, imagePath] of Object.entries(DISH_FALLBACK_MAP)) {
      if (titleLower.includes(key)) {
        return imagePath;
      }
    }
  }

  return fallback;
}

export function hasValidImage(product: unknown): boolean {
  if (!product) return false;
  const img = extractProductImage(product, "");
  return !!img && img.trim().length > 0;
}
