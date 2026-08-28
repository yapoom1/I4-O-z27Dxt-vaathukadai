async function test() {
  const query = `
    query {
      __type(name: "UserCartType") {
        fields { name }
      }
      __type2: __type(name: "BillSummaryType") {
        fields { name }
      }
      __type3: __type(name: "DeliveryRuleType") {
        fields { name }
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
    console.log("UserCartType:", data.data.__type.fields.map(f => f.name));
    console.log("BillSummaryType:", data.data.__type2.fields.map(f => f.name));
    console.log("DeliveryRuleType:", data.data.__type3.fields.map(f => f.name));
  } catch (e) {
    console.error(e);
  }
}
test();
