"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Plus, Minus } from "lucide-react";
import styles from "./ProductCard.module.css";
import ProductDescription from "./ProductDescription";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { extractProductImage, hasValidImage } from "@/lib/imageHelper";
import { getProductVariants, getProductPrice } from "@/lib/portionHelper";

export { hasValidImage };

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  
  const liked = isInWishlist(product.id);
  const [imgError, setImgError] = useState(false);

  const fallbackImg = "/images/placeholder.png";
  const mainImage = extractProductImage(product, fallbackImg);
  const displayImg = imgError ? fallbackImg : mainImage;

  // Build variants list for product (database children or smart portion options)
  const variants = React.useMemo(() => {
    return getProductVariants(product);
  }, [product]);

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const activeVariant = variants && variants.length > 0 ? (variants[selectedVariantIndex] || variants[0]) : null;

  const currentPrice = activeVariant ? activeVariant.price : getProductPrice(product);
  const currentTitle = activeVariant ? activeVariant.title : product.title;
  const currentId = activeVariant ? activeVariant.id : product.id;
  const currentLabel = activeVariant ? activeVariant.label : "Standard";
  const displayPrice = `₹${currentPrice}`;

  // Live cart sync
  const currentCartItem = cartItems.find((item) => item.id === currentId);
  const quantity = currentCartItem ? currentCartItem.quantity : 0;

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (quantity === 0) {
      addToCart({
        id: currentId,
        name: currentTitle,
        subtitle: product.subtitle || "",
        price: displayPrice,
        numericPrice: currentPrice,
        image: displayImg,
        size: currentLabel,
        color: "Default",
      });
    } else {
      updateQuantity(currentId, currentLabel, "Default", quantity + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (quantity > 1) {
      updateQuantity(currentId, currentLabel, "Default", quantity - 1);
    } else if (quantity === 1) {
      removeFromCart(currentId, currentLabel, "Default");
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    toggleWishlist(product);
  };

  const handleNavigate = (e: React.MouseEvent) => {
    e.preventDefault();
    const doc = document as any;
    if (doc.startViewTransition) {
      doc.startViewTransition(() => {
        router.push(`/product/${product.id}`);
      });
    } else {
      router.push(`/product/${product.id}`);
    }
  };

  return (
    <div className={styles.card}>
      <Link 
        href={`/product/${product.id}`} 
        className={styles.cardLink}
        onClick={handleNavigate}
      >
        <div className={styles.imageWrapper}>
          {variants && variants.length > 1 && (
            <span className={styles.optionsBadge}>
              {variants.length} Portions
            </span>
          )}
          <Image
            src={displayImg}
            alt={product.title || "Product"}
            width={180}
            height={190}
            className={styles.productImage}
            style={{
              viewTransitionName: `product-image-${product.id}`,
            } as React.CSSProperties}
            onError={() => setImgError(true)}
            unoptimized
            priority
          />
        </div>
        <div className={styles.details}>
          <div className={styles.info}>
            <h3 className={styles.title}>{product.title}</h3>
            <ProductDescription
              description={product.description}
              subtitle={product.subtitle}
              maxLines={2}
            />

            {/* Parent-Children Options Pills */}
            {variants && variants.length > 1 && (
              <div className={styles.portionSection}>
                <span className={styles.portionTitle}>Portion Options:</span>
                <div className={styles.portionPillsRow}>
                  {variants.map((v, idx) => (
                    <button
                      key={v.id || idx}
                      type="button"
                      className={`${styles.portionBtn} ${selectedVariantIndex === idx ? styles.portionBtnActive : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setSelectedVariantIndex(idx);
                      }}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.priceRow}>
              <span className={styles.price}>{displayPrice}</span>
              {activeVariant && activeVariant.label !== "Standard" && (
                <span className={styles.activePortionBadge}>
                  {activeVariant.label}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
      
      {/* Floating Like Action */}
      <button
        className={`${styles.likeButton} ${liked ? styles.liked : ""}`}
        onClick={handleLike}
        aria-label={liked ? "Unlike product" : "Like product"}
      >
        <Heart
          size={14}
          className={styles.heartIcon}
          fill={liked ? "var(--like-active)" : "none"}
          stroke={liked ? "var(--like-active)" : "currentColor"}
          strokeWidth={2}
        />
      </button>

      {/* Floating Cart Action */}
      <div className={styles.cartActionWrapper}>
        <div className={`${styles.cartWrapper} ${quantity > 0 ? styles.expanded : ""}`}>
          <button
            className={styles.cartButton}
            onClick={handleIncrement}
            aria-label="Add to cart"
            style={{
              opacity: quantity === 0 ? 1 : 0,
              pointerEvents: quantity === 0 ? "auto" : "none",
              transform: quantity === 0 ? "scale(1)" : "scale(0.7)",
            }}
          >
            <ShoppingCart size={15} className={styles.cartIcon} strokeWidth={2.5} />
          </button>
          
          <div
            className={styles.quantitySelector}
            style={{
              opacity: quantity > 0 ? 1 : 0,
              pointerEvents: quantity > 0 ? "auto" : "none",
              transform: quantity > 0 ? "scale(1)" : "scale(0.8)",
            }}
          >
            <button
              className={styles.qtyButton}
              onClick={handleDecrement}
              aria-label="Decrease quantity"
            >
              <Minus size={11} strokeWidth={2.5} />
            </button>
            <span className={styles.quantityText}>{quantity}</span>
            <button
              className={styles.qtyButton}
              onClick={handleIncrement}
              aria-label="Increase quantity"
            >
              <Plus size={11} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
