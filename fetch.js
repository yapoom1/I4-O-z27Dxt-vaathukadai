const query = `query { products { id title parentId } }`;
fetch('https://i4-o-z27-dxt.vercel.app/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Tenant-ID': '6b1e8aed-ed2c-4d4f-8fd2-682488943f2a'
  },
  body: JSON.stringify({ query })
})
.then(r => r.json())
.then(data => {
  const all = data.data.products;
  const portions = all.filter(p => p.title && (p.title.includes('1/2') || p.title.includes('1/4') || p.title.includes('Half') || p.title.includes('Quarter')));
  console.log("Portion products in DB:");
  console.log(JSON.stringify(portions.map(p => ({ title: p.title, parentId: p.parentId })), null, 2));
})
.catch(console.error);
