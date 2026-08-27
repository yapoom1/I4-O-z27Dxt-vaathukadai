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

  // Fallback defaults for items with ₹0 in DB
  const titleLower = (prod.title || "").toLowerCase();
  if (titleLower.includes("egg laying duck") || titleLower.includes("live duck")) return 220;
  if (titleLower.includes("duck fry")) return 520;
  if (titleLower.includes("duck gravy")) return 480;
  if (titleLower.includes("nattukozhi pepper")) return 420;
  if (titleLower.includes("nattukozhi gravy")) return 390;
  if (titleLower.includes("kudal")) return 320;
  if (titleLower.includes("meals")) return 190;
  return 120;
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

export function getProductVariants(product: any): ProductVariant[] {
  if (!product) return [];

  const basePrice = getProductPrice(product);

  // 1. If product has REAL children in the database, use them
  if (Array.isArray(product.children) && product.children.length > 0) {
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

  // 2. Otherwise, check if this is a "Portionable Dish" that needs synthetic portions
  // (e.g. Biryani, Fry, Gravy) but NOT standalone items (Live birds, Eggs, Raw meat)
  const tLower = (product.title || "").toLowerCase();
  
  // Do NOT add portions for these types of products:
  const isExcluded = 
    tLower.includes("live") || 
    tLower.includes("bird") || 
    tLower.includes("egg") || 
    tLower.includes("muttai") || 
    tLower.includes("kalakki") || 
    tLower.includes("meat") || 
    tLower.includes("1kg") || 
    tLower.includes("meal") || 
    tLower.includes("dosa") || 
    tLower.includes("idli") ||
    tLower.includes("parotta") ||
    tLower.includes("chapathi");

  const isPortionable = 
    tLower.includes("fry") || 
    tLower.includes("roast") || 
    tLower.includes("gravy") || 
    tLower.includes("curry") || 
    tLower.includes("kulambu") || 
    tLower.includes("briyani") || 
    tLower.includes("biryani") || 
    tLower.includes("chilli") || 
    tLower.includes("65") || 
    tLower.includes("pepper") || 
    tLower.includes("nattukozhi") || 
    tLower.includes("chicken") || 
    tLower.includes("mutton") || 
    tLower.includes("kudal");

  if (!isExcluded && isPortionable) {
    const halfPrice = Math.round(basePrice * 0.55);
    const quarterPrice = Math.round(basePrice * 0.3);

    return [
      {
        id: `${product.id}-quarter`,
        title: `${product.title} - 1/4`,
        label: "1/4",
        price: quarterPrice > 0 ? quarterPrice : 150,
      },
      {
        id: `${product.id}-half`,
        title: `${product.title} - 1/2`,
        label: "1/2",
        price: halfPrice > 0 ? halfPrice : 280,
      },
      {
        id: product.id,
        title: product.title,
        label: "Full",
        price: basePrice > 0 ? basePrice : 550,
      },
    ];
  }

  // All other products: no child variants
  return [];
}
