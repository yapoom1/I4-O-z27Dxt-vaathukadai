"use client";

import React from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import styles from "./FavoriteButton.module.css";

export default function FavoriteButton({ productId, product }: { productId: string; product?: any }) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const liked = isInWishlist(productId);

  const toggleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product || { id: productId, title: "Product", price: 180 });
  };
  
  return (
    <button
      className={`${styles.button} ${liked ? styles.liked : ""}`}
      onClick={toggleLike}
      aria-label="Like product"
      type="button"
    >
      <Heart
        size={18}
        className={styles.icon}
        fill={liked ? "var(--like-active)" : "none"}
        stroke={liked ? "var(--like-active)" : "currentColor"}
        strokeWidth={2}
      />
    </button>
  );
}
