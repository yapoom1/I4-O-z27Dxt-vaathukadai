function isPortionEligible(product) {
  if (!product) return false;

  if (Array.isArray(product.children) && product.children.length > 0) {
    return true;
  }

  const titleLower = (product.title || "").toLowerCase().trim();
  const isDuck = titleLower.includes("duck") || titleLower.includes("vathu") || titleLower.includes("vaathu");
  const isGravyOrFry = titleLower.includes("gravy") || titleLower.includes("fry");
  const isKadaiFry = titleLower.includes("kadai") && titleLower.includes("fry");

  return (isDuck && isGravyOrFry) || isKadaiFry;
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
    products.filter(p => isPortionEligible(p)).forEach(p => console.log(`✓ ${p.title}`));

    console.log("\n=== PRODUCTS WITHOUT PORTIONS ===");
    products.filter(p => !isPortionEligible(p)).forEach(p => console.log(`✗ ${p.title}`));

  } catch (e) {
    console.error(e);
  }
}
test();
