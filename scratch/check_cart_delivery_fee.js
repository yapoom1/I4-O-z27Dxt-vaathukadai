async function test() {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMzE2ZjZjOS03NWI0LTQxZTAtOGYxZi1mNzMzYTJiOWJkOTkiLCJ0ZW5hbnRfaWQiOiI2YjFlOGFlZC1lZDJjLTRkNGYtOGZkMi02ODI4ODk0M2YyYSIsInJvbGUiOiJURU5BTlRfQURNSU4iLCJ0eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzg2MjE4NTY1fQ.LrjdnjCOL1UCSPizJ0YnhjqgFJVXoU2tXuvQt9OrqjU";

  try {
    const query = `
      query GetMyCart {
        myCart {
          id
          deliveryFee
          billSummary {
            itemTotal
            discountApplied
            deliveryFee
            tax
            grandTotal
          }
        }
      }
    `;
    const res = await fetch('http://192.168.0.5:8000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    console.log("myCart output:", JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}
test();
