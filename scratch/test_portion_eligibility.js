function isPortionEligible(product) {
  if (!product) return false;

  if (Array.isArray(product.children) && product.children.length > 0) {
    return true;
  }

  const titleLower = (product.title || "").toLowerCase().trim();
  const descLower = (product.description || product.subtitle || "").toLowerCase().trim();
  
  const categories = Array.isArray(product.categories) ? product.categories : [];
  const catTitles = categories.map((c) => (c.title || c.name || "").toLowerCase().trim());

  const hasGravyCat = catTitles.some((c) => c.includes("gravy") || c.includes("curry") || c.includes("kulambu"));
  const hasFryCat = catTitles.some((c) => c === "fry" || c.includes("fry"));
  const hasGrillCat = catTitles.some((c) => c.includes("grill") || c.includes("bbq") || c.includes("tandoori"));

  // Check explicit non-gravy/fry/grill dish exclusions
  const isDosaDish = titleLower.includes("dosa") || titleLower.includes("idly") || titleLower.includes("kalakki") || titleLower.includes("parotta") || titleLower.includes("poori") || (titleLower.includes("roast") && (titleLower.includes("ghee") || titleLower.includes("onion") || titleLower.includes("paper") || titleLower.includes("egg roast")));
  const isMealOrBiryani = titleLower.includes("meals") || titleLower.includes("biryani") || titleLower.includes("briyani") || titleLower.includes("rice") || titleLower.includes("noodle") || titleLower.includes("soup");
  const isRawOrLive = titleLower.includes("live") || titleLower.includes("1kg") || titleLower.includes("fresh meat") || (titleLower.includes("egg") && !titleLower.includes("fry") && !titleLower.includes("gravy"));

  if (isDosaDish || isMealOrBiryani || isRawOrLive) {
    // Only allow if title explicitly contains fry, gravy, or grill keywords
    const explicitPortionKeyword = titleLower.includes("gravy") || titleLower.includes("fry") || titleLower.includes("grill") || titleLower.includes("kulambu") || titleLower.includes("kuzhambu") || titleLower.includes("65") || titleLower.includes("manchurian") || titleLower.includes("sukka") || titleLower.includes("tandoori") || titleLower.includes("alfaham") || titleLower.includes("kebab") || titleLower.includes("kabab");
    if (!explicitPortionKeyword) return false;
  }

  if (hasGravyCat || hasGrillCat) return true;
  if (hasFryCat && !isDosaDish) return true;

  const matchesGravy = titleLower.includes("gravy") || titleLower.includes("kulambu") || titleLower.includes("kuzhambu") || titleLower.includes("curry");
  const matchesFry = titleLower.includes("fry") || titleLower.includes("65") || titleLower.includes("manchurian") || titleLower.includes("sukka") || titleLower.includes("varuval");
  const matchesGrill = titleLower.includes("grill") || titleLower.includes("bbq") || titleLower.includes("barbeque") || titleLower.includes("tandoori") || titleLower.includes("alfaham") || titleLower.includes("kebab") || titleLower.includes("kabab") || titleLower.includes("tikka");

  return matchesGravy || matchesFry || matchesGrill;
}

async function test() {
  const query = `query { products { id title parentId categories { title } } }`;
  try {
    const res = await fetch('http://192.168.0.5:8000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a'
      },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    const products = data.data.products.filter(p => !p.parentId);

    console.log("=== PRODUCTS WITH PORTIONS ===");
    products.filter(p => isPortionEligible(p)).forEach(p => console.log(`✓ ${p.title} (${p.categories.map(c=>c.title).join(', ')})`));

    console.log("\n=== PRODUCTS WITHOUT PORTIONS ===");
    products.filter(p => !isPortionEligible(p)).forEach(p => console.log(`✗ ${p.title} (${p.categories.map(c=>c.title).join(', ')})`));

  } catch (e) {
    console.error(e);
  }
}
test();
