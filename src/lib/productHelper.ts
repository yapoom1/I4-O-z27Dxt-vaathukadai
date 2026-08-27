import { Product } from "@/data/products";

/**
 * Filters out child products (parentId != null) and deduplicates products by title / ID,
 * prioritizing entries that have children and valid prices over empty or placeholder duplicates.
 */
export function filterAndDeduplicateProducts(rawProducts: any[]): Product[] {
  if (!Array.isArray(rawProducts) || rawProducts.length === 0) {
    return [];
  }

  // 1. Filter out all child products (items where parentId is set)
  const parentsOnly = rawProducts.filter((p) => !p.parentId);

  // 2. Deduplicate products with the same or near-identical titles
  // e.g., if there's "Duck Fry" with 0 children & null price, and "Duck Fry" with 2 children & ₹550 price, keep the one with children/price!
  const titleMap = new Map<string, any>();

  for (const prod of parentsOnly) {
    const key = (prod.title || "").trim().toLowerCase();
    if (!key) continue;

    if (!titleMap.has(key)) {
      titleMap.set(key, prod);
    } else {
      const existing = titleMap.get(key);
      const existingChildrenCount = Array.isArray(existing.children) ? existing.children.length : 0;
      const currentChildrenCount = Array.isArray(prod.children) ? prod.children.length : 0;

      // Prefer the one that has children
      if (currentChildrenCount > existingChildrenCount) {
        titleMap.set(key, prod);
      } else if (currentChildrenCount === existingChildrenCount) {
        // If children count is equal, prefer the one with a valid non-null price
        const existingHasPrice = existing.price != null && Number(existing.price) > 0;
        const currentHasPrice = prod.price != null && Number(prod.price) > 0;
        if (!existingHasPrice && currentHasPrice) {
          titleMap.set(key, prod);
        }
      }
    }
  }

  return Array.from(titleMap.values());
}
