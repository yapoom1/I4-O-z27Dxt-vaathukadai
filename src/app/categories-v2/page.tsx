"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import ProductDetailsHeader from "@/components/ProductDetailsHeader";
import BottomNav from "@/components/BottomNav";
import { ArrowUpRight } from "lucide-react";
import styles from "./page.module.css";

import { useQuery } from "@apollo/client/react";
import { GET_CATEGORIES } from "@/lib/queries";

import { extractProductImage } from "@/lib/imageHelper";

const GRID_CLASSES = [styles.heroCard, styles.tallCard, styles.squareCard1, styles.tallCard2];

function CollectionCard({ col, gridClass, onSelect }: { col: any; gridClass: string; onSelect: () => void }) {
  const [imgError, setImgError] = React.useState(false);
  const fallback = "/images/placeholder.png";
  const imageSrc = imgError ? fallback : extractProductImage(col, fallback);

  return (
    <button
      className={`${styles.card} ${gridClass}`}
      onClick={onSelect}
      type="button"
    >
      <div className={styles.imageWrapper}>
        <Image
          src={imageSrc}
          alt={col.title || "Category"}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={styles.bgImage}
          onError={() => setImgError(true)}
          unoptimized
          priority
        />
        <div className={styles.overlay} />
      </div>

      <div className={styles.cardHeader}>
        <span className={styles.itemCount}>{col.products?.length || 0} Items</span>
        <div className={styles.arrowIconWrapper}>
          <ArrowUpRight size={16} strokeWidth={2.5} className={styles.arrowIcon} />
        </div>
      </div>

      <div className={styles.cardFooter}>
        <h3 className={styles.collectionName}>{col.title}</h3>
      </div>
    </button>
  );
}

export default function CategoriesV2Page() {
  const router = useRouter();

  const { data, loading, error } = useQuery<any>(GET_CATEGORIES);
  const collections = data?.categories || [];

  const handleSelect = (id: string, title?: string) => {
    const target = title || id;
    router.push(`/products?category=${encodeURIComponent(target)}`);
  };

  return (
    <MobileContainer>
      <ProductDetailsHeader title="Collections" />

      <main className={styles.mainContent}>
        <div className={styles.masonryGrid}>
          {loading ? (
            <p>Loading...</p>
          ) : error ? (
            <p>Error loading</p>
          ) : (
            collections.map((col: any, index: number) => {
              const gridClass = GRID_CLASSES[index % GRID_CLASSES.length];
              return (
                <CollectionCard
                  key={col.id}
                  col={col}
                  gridClass={gridClass}
                  onSelect={() => handleSelect(col.id, col.title)}
                />
              );
            })
          )}
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
