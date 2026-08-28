async function test() {
  const query = `
    query {
      __schema {
        queryType {
          fields {
            name
            type { name kind }
          }
        }
      }
    }
  `;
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
    console.log("Query fields:", data.data.__schema.queryType.fields.map(f => f.name));
  } catch (e) {
    console.error(e);
  }
}
test();
