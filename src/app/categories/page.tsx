"use client";

import React from "react";
import { useRouter } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import ProductDetailsHeader from "@/components/ProductDetailsHeader";
import BottomNav from "@/components/BottomNav";
import { ChevronRight } from "lucide-react";
import styles from "./page.module.css";

import { useQuery } from "@apollo/client/react";
import { GET_CATEGORIES } from "@/lib/queries";

import { extractProductImage } from "@/lib/imageHelper";

export default function AllCategoriesPage() {
  const router = useRouter();

  const { data, loading, error } = useQuery<any>(GET_CATEGORIES);
  const categories = data?.categories || [];

  const handleCategorySelect = (id: string, title?: string) => {
    const target = title || id;
    router.push(`/products?category=${encodeURIComponent(target)}`);
  };

  return (
    <MobileContainer>
      <ProductDetailsHeader title="All Categories" />

      <main className={styles.mainContent}>
        <div className={styles.grid}>
          {loading ? (
            <p>Loading categories...</p>
          ) : error ? (
            <p>Error loading categories</p>
          ) : (
            categories.map((category: any) => {
              const imgUrl = extractProductImage(category, "");
              return (
                <button
                  key={category.id}
                  className={styles.card}
                  onClick={() => handleCategorySelect(category.id, category.title)}
                  style={{ background: "linear-gradient(135deg, #e9e9e7 0%, #dfdfdf 100%)" }}
                  type="button"
                >
                  <div className={styles.emojiContainer}>
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={category.title || "Category"}
                        style={{ width: 24, height: 24, objectFit: "cover", borderRadius: 4 }}
                      />
                    ) : (
                      <span className={styles.emoji}>🏷️</span>
                    )}
                  </div>
                  
                  <div className={styles.info}>
                    <h3 className={styles.name}>{category.title}</h3>
                    <span className={styles.count}>{category.products?.length || 0} Items</span>
                  </div>

                  <div className={styles.arrowButton}>
                    <ChevronRight size={18} className={styles.arrowIcon} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
