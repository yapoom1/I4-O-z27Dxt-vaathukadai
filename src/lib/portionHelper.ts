export interface ProductVariant {
  id: string;
  title: string;
  label: string;
  price: number;
}

export function getProductPrice(prod: any): number {
  if (!prod) return 0;
  if (prod.price != null && Number(prod.price) > 0) {
    if (typeof prod.price === "number") return prod.price;
    const cleanStr = String(prod.price).replace(/[^\d.]/g, "");
    const parsed = parseFloat(cleanStr);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  if (prod.effectivePrice != null && Number(prod.effectivePrice) > 0) {
    return Number(prod.effectivePrice);
  }
  if (Array.isArray(prod.prices) && prod.prices.length > 0) {
    const selling = prod.prices.find((p: any) => 
      p.pricingType?.type === "Selling Price" || 
      p.pricingType?.type === "selling_price" ||
      p.pricingType?.type?.toLowerCase().includes("selling")
    );
    if (selling?.price != null && Number(selling.price) > 0) return Number(selling.price);
    const orig = prod.prices.find((p: any) => 
      p.pricingType?.type === "MRP" || 
      p.pricingType?.type === "original_price" ||
      p.pricingType?.type?.toLowerCase().includes("original")
    );
    if (orig?.price != null && Number(orig.price) > 0) return Number(orig.price);
    if (prod.prices[0]?.price != null && Number(prod.prices[0].price) > 0) return Number(prod.prices[0].price);
  }

  return 0;
}

export function formatVariantLabel(childTitle: string, parentTitle: string): string {
  const normParent = (parentTitle || "").toLowerCase().trim();
  let clean = (childTitle || "").toLowerCase()
    .replace(normParent, "")
    .replace(/[-–()]/g, " ")
    .trim();

  if (clean.includes("1/4") || clean.includes("quarter")) return "1/4";
  if (clean.includes("1/2") || clean.includes("half")) return "1/2";
  if (clean.includes("3/4")) return "3/4";
  if (clean.includes("full")) return "Full";
  if (clean.length > 0) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return "Portion";
}

export function isPortionEligible(product: any): boolean {
  if (!product) return false;
  return Array.isArray(product.children) && product.children.length > 0;
}

export function getProductVariants(product: any): ProductVariant[] {
  if (!product) return [];

  // Check if product qualifies for portions (only items with DB children)
  if (!isPortionEligible(product)) {
    return [];
  }

  const basePrice = getProductPrice(product);

  // Use real children from database
  const parentVariant: ProductVariant = {
    id: product.id,
    title: product.title,
    label: "Full",
    price: basePrice,
  };

  const childVariants: ProductVariant[] = product.children.map((child: any) => ({
    id: child.id,
    title: child.title,
    label: formatVariantLabel(child.title, product.title),
    price: getProductPrice(child),
  }));

  const all = [parentVariant, ...childVariants];
  const orderMap: Record<string, number> = { "1/4": 1, "1/2": 2, "3/4": 3, "full": 4 };

  return all.sort((a, b) => {
    const orderA = orderMap[a.label.toLowerCase()] || 10;
    const orderB = orderMap[b.label.toLowerCase()] || 10;
    if (orderA !== orderB) return orderA - orderB;
    return a.price - b.price;
  });
}
