async function fetchPricingAndProducts() {
  const query = `
    query {
      pricingTypes {
        id
        type
      }
      products {
        id
        title
        price
        effectivePrice
        prices {
          price
          pricingType {
            id
            type
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://i4-o-z27-dxt.vercel.app/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a'
      },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    console.log('Pricing Types:', json.data?.pricingTypes);
    console.log('Products:', JSON.stringify(json.data?.products, null, 2));
  } catch (err) {
    console.error('Error:', err);
  }
}

fetchPricingAndProducts();
