"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import styles from "./WishlistSidebar.module.css";

export default function WishlistSidebar() {
  const router = useRouter();
  const { wishlistItems, isWishlistOpen, setWishlistOpen, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart, setSidebarOpen: setCartOpen } = useCart();

  const handleMoveToCart = (item: any) => {
    const rawPrice = item.price;
    const numPrice = typeof rawPrice === "number" ? rawPrice : (parseFloat(String(rawPrice).replace(/[^\d.]/g, "")) || 180);
    const displayPriceStr = typeof rawPrice === "string" && rawPrice.startsWith("₹") ? rawPrice : `₹${numPrice}`;

    addToCart({
      id: item.id,
      name: item.title,
      subtitle: item.subtitle || "",
      price: displayPriceStr,
      numericPrice: numPrice,
      image: item.image || "/images/placeholder.png",
      size: "Standard",
      color: "Default"
    });

    removeFromWishlist(item.id);
  };

  const handleMoveAllToCart = () => {
    wishlistItems.forEach((item) => {
      handleMoveToCart(item);
    });
    setWishlistOpen(false);
    setCartOpen(true);
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`${styles.backdrop} ${isWishlistOpen ? styles.backdropVisible : ""}`}
        onClick={() => setWishlistOpen(false)}
      />

      {/* Slide-out Wishlist Sidebar */}
      <aside className={`${styles.sidebar} ${isWishlistOpen ? styles.sidebarOpen : ""}`}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <Heart size={20} className={styles.headerIcon} />
            <h2 className={styles.title}>My Wishlist</h2>
            <span className={styles.countBadge}>{wishlistItems.length} items</span>
          </div>
          <button
            className={styles.closeBtn}
            onClick={() => setWishlistOpen(false)}
            aria-label="Close Wishlist"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className={styles.content}>
          {wishlistItems.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIconCircle}>
                <Heart size={32} strokeWidth={1.5} />
              </div>
              <h3 className={styles.emptyTitle}>Your Wishlist is Empty</h3>
              <p className={styles.emptySub}>
                Explore authentic Tamil Nadu foods and tap the heart icon on your favorite dishes to save them for later.
              </p>
              <button
                className={styles.browseBtn}
                onClick={() => {
                  setWishlistOpen(false);
                  router.push("/products");
                }}
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div key={item.id} className={styles.itemCard}>
                <div className={styles.itemImageWrapper}>
                  <Image
                    src={item.image || "/images/placeholder.png"}
                    alt={item.title}
                    fill
                    className={styles.itemImage}
                    unoptimized
                  />
                </div>
                <div className={styles.itemDetails}>
                  <h4 className={styles.itemTitle}>{item.title}</h4>
                  {item.subtitle && <p className={styles.itemSubtitle}>{item.subtitle}</p>}
                  <span className={styles.itemPrice}>{typeof item.price === "number" ? `₹${item.price}` : item.price}</span>
                </div>
                <div className={styles.itemActions}>
                  <button
                    className={styles.moveToCartBtn}
                    onClick={() => handleMoveToCart(item)}
                    title="Move to Cart"
                  >
                    <ShoppingBag size={14} />
                    <span>Cart</span>
                  </button>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeFromWishlist(item.id)}
                    title="Remove from Wishlist"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {wishlistItems.length > 0 && (
          <div className={styles.footer}>
            <button className={styles.moveAllBtn} onClick={handleMoveAllToCart}>
              Move All to Cart ({wishlistItems.length})
            </button>
            <button className={styles.clearBtn} onClick={clearWishlist}>
              Clear Wishlist
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
