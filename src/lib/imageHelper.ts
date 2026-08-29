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
  media?: unknown[];
  image?: unknown;
  mediaUrl?: unknown;
  imageUrl?: unknown;
  images?: unknown[];
  children?: unknown[];
  [key: string]: unknown;
}

export function extractProductImage(product: unknown, fallback: string = "/images/placeholder.png"): string {
  if (!product || typeof product !== "object") return fallback;

  const prod = product as ProductLike;

  if (prod.thumbnail) {
    const url = getImageUrl(prod.thumbnail, "");
    if (url) return url;
  }

  if (Array.isArray(prod.media) && prod.media.length > 0) {
    for (const m of prod.media) {
      const url = getImageUrl(m, "");
      if (url) return url;
    }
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
    for (const img of prod.images) {
      const url = getImageUrl(img, "");
      if (url) return url;
    }
  }

  if (Array.isArray(prod.children) && prod.children.length > 0) {
    for (const child of prod.children) {
      const childUrl = extractProductImage(child, "");
      if (childUrl) return childUrl;
    }
  }

  return fallback;
}

export function hasValidImage(product: unknown): boolean {
  if (!product) return false;
  const img = extractProductImage(product, "");
  return !!img && img.trim().length > 0;
}
