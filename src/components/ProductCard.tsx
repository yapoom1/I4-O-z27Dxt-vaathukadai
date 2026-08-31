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
import PortionModal from "./PortionModal";

export { hasValidImage };

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { cartItems, addToCart, updateQuantity, removeFromCart, isLoggedIn, setLoginModalOpen } = useCart();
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

  // Portion selection modal state
  const [isPortionModalOpen, setPortionModalOpen] = useState(false);

  const basePrice = getProductPrice(product);
  const displayPrice = `₹${basePrice}`;

  // Check if any portion of this product is in cart
  const cartItemCountForProduct = cartItems
    .filter((item) => item.id.startsWith(product.id) || item.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    if (variants && variants.length > 1) {
      setPortionModalOpen(true);
    } else {
      addToCart({
        id: product.id,
        name: product.title,
        subtitle: product.subtitle || "",
        price: displayPrice,
        numericPrice: basePrice,
        image: displayImg,
        size: "Standard",
        color: "Default",
      });
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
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
    <>
      <div className={styles.card}>
        <Link 
          href={`/product/${product.id}`} 
          className={styles.cardLink}
          onClick={handleNavigate}
        >
          <div className={styles.imageWrapper}>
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

              <div className={styles.priceRow}>
                <span className={styles.price}>{displayPrice}</span>
              </div>
            </div>
          </div>
        </Link>
        
        {/* Floating Like Action */}
        <button
          type="button"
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
          <button
            type="button"
            className={styles.cartButton}
            onClick={handleAddToCartClick}
            aria-label="Add to cart"
          >
            <ShoppingCart size={15} className={styles.cartIcon} strokeWidth={2.5} />
            {cartItemCountForProduct > 0 && (
              <span className={styles.cartBadge}>{cartItemCountForProduct}</span>
            )}
          </button>
        </div>
      </div>

      <PortionModal
        isOpen={isPortionModalOpen}
        onClose={() => setPortionModalOpen(false)}
        product={product}
        variants={variants}
      />
    </>
  );
}
