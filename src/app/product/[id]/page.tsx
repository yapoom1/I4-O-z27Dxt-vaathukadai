import React from "react";
import { notFound } from "next/navigation";
import ProductDetailsHeader from "@/components/ProductDetailsHeader";
import ProductDetailInteractive from "@/components/ProductDetailInteractive";
import styles from "./page.module.css";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  
  const endpoint = (process.env.NEXT_PUBLIC_GRAPHQL_URL || process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || "https://i4-o-z27-dxt.vercel.app/graphql") as string;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.NEXT_PUBLIC_TENANT_ID && { "X-Tenant-ID": process.env.NEXT_PUBLIC_TENANT_ID })
    },
    cache: "no-store",
    body: JSON.stringify({
      query: `
        query GetProduct($id: UUID!) {
          product(id: $id) {
            id
            parentId
            title
            subtitle
            description
            price
            effectivePrice
            prices {
              price
              pricingType {
                type
              }
            }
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
            categories {
              title
            }
            children {
              id
              title
              subtitle
              price
              effectivePrice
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
      `,
      variables: { id }
    })
  });
  

  const json = await res.json();
  const product = json.data?.product;

  if (!product) {
    notFound();
  }

  return (
    <div className={styles.pageWrapper}>
      <ProductDetailsHeader />
      <ProductDetailInteractive product={product} />
    </div>
  );
}
