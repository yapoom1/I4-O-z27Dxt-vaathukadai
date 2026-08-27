const fs = require('fs');

async function test() {
  const query = `
    query Introspect {
      __type(name: "InitiatePaymentResult") {
        name
        fields {
          name
          type {
            name
            kind
            ofType {
              name
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://gubera-2-0-backend-fastapi-graphql.vercel.app/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });

  const json = await res.json();
  console.log('InitiatePaymentResult:', JSON.stringify(json, null, 2));
}

test();
