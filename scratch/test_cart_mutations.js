async function test() {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMzE2ZjZjOS03NWI0LTQxZTAtOGYxZi1mNzMzYTJiOWJkOTkiLCJ0ZW5hbnRfaWQiOiI2YjFlOGFlZC1lZDJjLTRkNGYtOGZkMi02ODI0ODg5NDNmMmEiLCJyb2xlIjoiVEVOQU5UX0FETUlOIiwidHlwZSI6ImFjY2VzcyIsImV4cCI6MTc4NjIxODU2NX0.LrjdnjCOL1UCSPizJ0YnhjqgFJVXoU2tXuvQt9OrqjU";

  try {
    // Get product ID
    const prodRes = await fetch('http://192.168.0.5:8000/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a' },
      body: JSON.stringify({ query: `query { products { id title } }` })
    });
    const prodData = await prodRes.json();
    const testProd = prodData.data.products[0];
    console.log("Test Product:", testProd.title);

    // 1. Add to cart quantity 1
    const addRes = await fetch('http://192.168.0.5:8000/graphql', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        query: `mutation Add($pid: UUID!) { addToCart(productId: $pid, quantity: 1) { items { id quantity product { title } } } }`,
        variables: { pid: testProd.id }
      })
    });
    console.log("Add 1 res:", JSON.stringify(await addRes.json(), null, 2));

    // 2. Update cart item quantity 2
    const updateRes = await fetch('http://192.168.0.5:8000/graphql', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        query: `mutation Update($pid: UUID!, $q: Int!) { updateCartItem(productId: $pid, quantity: $q) { items { id quantity product { title } } } }`,
        variables: { pid: testProd.id, q: 2 }
      })
    });
    console.log("Update to 2 res:", JSON.stringify(await updateRes.json(), null, 2));

  } catch (e) {
    console.error(e);
  }
}
test();
