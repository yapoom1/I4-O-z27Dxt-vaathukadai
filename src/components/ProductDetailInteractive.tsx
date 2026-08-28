"use client";

import React, { useState } from "react";
import Image from "next/image";
import FavoriteButton from "@/components/FavoriteButton";
import DetailsAddToCart from "@/components/DetailsAddToCart";
import styles from "@/app/product/[id]/page.module.css";
import { extractProductImage } from "@/lib/imageHelper";
import { getProductVariants, getProductPrice } from "@/lib/portionHelper";

interface ProductDetailInteractiveProps {
  product: any;
}

export default function ProductDetailInteractive({ product }: ProductDetailInteractiveProps) {
  const [imgError, setImgError] = useState(false);
  const fallbackImg = "/images/placeholder.png";
  const mainImage = extractProductImage(product, fallbackImg);
  const displayImg = imgError ? fallbackImg : mainImage;

  // Build variants list for product (database children or smart portion options)
  const variants = React.useMemo(() => {
    return getProductVariants(product);
  }, [product]);

  const basePrice = getProductPrice(product);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
  const activeVariant = variants && variants.length > 0 && selectedVariantIndex !== null ? variants[selectedVariantIndex] : null;

  const currentPrice = activeVariant ? activeVariant.price : basePrice;
  const currentTitle = product.title;
  const currentId = activeVariant ? activeVariant.id : product.id;
  const currentLabel = activeVariant ? activeVariant.label : "Standard";
  const displayPrice = `₹${currentPrice}`;

  return (
    <main className={styles.mainContent}>
      {/* Left Column - Product Image */}
      <div className={styles.imageBlock}>
        <div className={styles.imageCard}>
          <Image
            src={displayImg}
            alt={product.title || "Product"}
            width={400}
            height={420}
            className={styles.productImage}
            style={{
              viewTransitionName: `product-image-${product.id}`,
            } as React.CSSProperties}
            onError={() => setImgError(true)}
            unoptimized
            priority
          />
          {product.limited && (
            <span className={styles.limitedBadge}>LIMITED</span>
          )}
          <FavoriteButton productId={product.id} />
        </div>
      </div>

      {/* Right Column - Product details */}
      <div className={styles.infoBlock}>
        <div className={styles.titlePriceRow}>
          <h1 className={styles.title}>{product.title}</h1>
          <span className={styles.price}>{displayPrice}</span>
        </div>

        {(product.description || product.subtitle) && (
          <p className={styles.description}>
            {product.description || product.subtitle}
          </p>
        )}

        {/* Real Parent-Children Options Selector */}
        {variants && variants.length > 1 && (
          <div style={{ marginTop: "16px", marginBottom: "8px" }}>
            <h4 style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Select Portion:
            </h4>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {variants.map((v, idx) => (
                <button
                  key={v.id || idx}
                  type="button"
                  style={{
                    padding: "8px 16px",
                    borderRadius: "20px",
                    fontSize: "13px",
                    fontWeight: 750,
                    border: selectedVariantIndex === idx ? "1.5px solid var(--accent)" : "1px solid var(--input-bg)",
                    backgroundColor: selectedVariantIndex === idx ? "var(--accent)" : "var(--card-bg)",
                    color: selectedVariantIndex === idx ? "#ffffff" : "var(--text-primary)",
                    cursor: "pointer",
                    boxShadow: selectedVariantIndex === idx ? "0 4px 12px rgba(10, 66, 52, 0.2)" : "none",
                    transition: "all 0.2s ease"
                  }}
                  onClick={() => setSelectedVariantIndex(idx)}
                >
                  {v.label} • ₹{v.price}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Checkout Action Button */}
        <div className={styles.actionContainer} style={{ marginTop: "24px" }}>
          <DetailsAddToCart 
            product={{ 
              id: currentId,
              title: currentTitle,
              subtitle: product.subtitle,
              price: displayPrice, 
              numericPrice: currentPrice,
              selectedSize: currentLabel,
              image: displayImg,
              thumbnail: product.thumbnail
            }} 
          />
        </div>
      </div>
    </main>
  );
}
