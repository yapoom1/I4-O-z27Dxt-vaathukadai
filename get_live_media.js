const https = require("https");

function sendQuery(query, variables = {}) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({ query, variables });
    const req = https.request("https://i4-o-z27-dxt.vercel.app/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
        "X-Tenant-ID": "6b1e8aed-ed2c-4d4f-8fd2-682488943f2a"
      }
    }, (res) => {
      let body = "";
      res.on("data", chunk => body += chunk);
      res.on("end", () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

async function getLiveProducts() {
  const prodsRes = await sendQuery(`
    query {
      products {
        id
        title
        thumbnailMediaId
        thumbnail {
          id
          mediaUrl
          filePath
        }
        media {
          id
          mediaUrl
          filePath
        }
        children {
          id
          title
          thumbnailMediaId
          thumbnail {
            id
            mediaUrl
            filePath
          }
          media {
            id
            mediaUrl
            filePath
          }
        }
      }
    }
  `);

  console.log("Live Products Media Data:");
  prodsRes.data?.products?.forEach(p => {
    console.log(`[${p.title}]`);
    console.log(`  thumbnailMediaId:`, p.thumbnailMediaId);
    console.log(`  thumbnail:`, p.thumbnail);
    console.log(`  media:`, p.media);
    if (p.children && p.children.length > 0) {
      console.log(`  children count:`, p.children.length);
      p.children.forEach(c => {
        console.log(`    child [${c.title}] thumbnail:`, c.thumbnail, 'media:', c.media);
      });
    }
  });
}

getLiveProducts();
