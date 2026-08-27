

const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_URL || process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || "https://i4-o-z27-dxt.vercel.app/graphql";
const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID || "6b1e8aed-ed2c-4d4f-8fd2-682488943f2a";
const ADMIN_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMzE2ZjZjOS03NWI0LTQxZTAtOGYxZi1mNzMzYTJiOWJkOTkiLCJ0ZW5hbnRfaWQiOiI2YjFlOGFlZC1lZDJjLTRkNGYtOGZkMi02ODI0ODg5NDNmMmEiLCJyb2xlIjoiVEVOQU5UX0FETUlOIiwidHlwZSI6ImFjY2VzcyIsImV4cCI6MTc4NjIxODU2NX0.LrjdnjCOL1UCSPizJ0YnhjqgFJVXoU2tXuvQt9OrqjU";

async function graphqlRequest(query, variables = {}) {
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Tenant-ID": TENANT_ID,
      "Authorization": `Bearer ${ADMIN_TOKEN}` // Requires admin privileges
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) {
    console.error("GraphQL Error:", JSON.stringify(json.errors, null, 2));
    throw new Error("Failed GraphQL Request");
  }
  return json.data;
}

// 1. Define Mutations
const CREATE_CATEGORY = `
  mutation CreateCategory($input: CreateCategoryInput!) {
    createCategory(input: $input) {
      id
      title
    }
  }
`;

const CREATE_PRODUCT = `
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      id
      title
    }
  }
`;

const SET_PRODUCT_CATEGORIES = `
  mutation SetProductCategories($productId: UUID!, $categoryIds: [UUID!]!) {
    setProductCategories(productId: $productId, categoryIds: $categoryIds) {
      id
    }
  }
`;

// 2. Define Mock Data
const categoriesToSeed = [
  { title: "Traditional Sweets", subtitle: "Authentic homemade sweets" },
  { title: "Honey & Jaggery", subtitle: "Pure organic honey" },
  { title: "Spices", subtitle: "Freshly ground spices" }
];

const productsToSeed = [
  { title: "Mysore Pak", productType: "GOODS", subtitle: "Rich Ghee Sweet", description: "Melt in mouth traditional sweet.", sku: "SW-001" },
  { title: "Forest Honey", productType: "GOODS", subtitle: "100% Organic", description: "Pure wild forest honey.", sku: "HO-001" },
];

async function seedDatabase() {
  console.log("Seeding Database for Tenant:", TENANT_ID);
  try {
    // 3. Create Categories
    const categoryMap = {};
    for (const cat of categoriesToSeed) {
      console.log(`Creating category: ${cat.title}`);
      const data = await graphqlRequest(CREATE_CATEGORY, { input: cat });
      categoryMap[cat.title] = data.createCategory.id;
    }
    console.log("Categories created successfully!");

    // 4. Create Products & Link
    for (const prod of productsToSeed) {
      console.log(`Creating product: ${prod.title}`);
      const data = await graphqlRequest(CREATE_PRODUCT, { input: prod });
      const productId = data.createProduct.id;
      
      // Link product to category
      let categoryId = null;
      if (prod.title === "Mysore Pak") categoryId = categoryMap["Traditional Sweets"];
      if (prod.title === "Forest Honey") categoryId = categoryMap["Honey & Jaggery"];

      if (categoryId) {
        console.log(`Linking ${prod.title} to Category`);
        await graphqlRequest(SET_PRODUCT_CATEGORIES, { 
          productId: productId, 
          categoryIds: [categoryId] 
        });
      }
    }
    
    console.log("Seeding completed successfully!");
  } catch (err) {
    console.error("Seeding failed:", err.message);
  }
}

seedDatabase();
