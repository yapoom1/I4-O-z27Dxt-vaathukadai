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
    console.log(JSON.stringify(data.data.products.map(p => ({ title: p.title, parentId: p.parentId, categories: p.categories })), null, 2));
  } catch (e) {
    console.error(e);
  }
}
test();
