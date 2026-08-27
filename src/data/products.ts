export interface Product {
  id: string;
  parentId?: string | null;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  price?: string | number | null;
  effectivePrice?: number | null;
  thumbnail?: string | { mediaUrl?: string } | null;
  prices?: { price: number; pricingType?: { type: string } }[];
  categories?: { id?: string; title?: string; name?: string }[];
  children?: Product[];
  sizes?: string[];
  limited?: boolean;
  isLiked?: boolean;
  rating?: number;
  reviewsCount?: number;
}

export const PRODUCTS: Product[] = [];

