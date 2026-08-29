"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import ProductDetailsHeader from "@/components/ProductDetailsHeader";
import ProductCard, { hasValidImage } from "@/components/ProductCard";
import CategorySlider from "@/components/CategorySlider";
import { matchesCategory, matchesSearch } from "@/components/ProductGrid";
import BottomNav from "@/components/BottomNav";
import { useQuery } from "@apollo/client/react";
import { GET_PRODUCTS } from "@/lib/queries";
import { Product } from "@/data/products";
import ProductGrid from "@/components/ProductGrid";
import { filterAndDeduplicateProducts } from "@/lib/productHelper";
import { Search, X, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import styles from "./page.module.css";

function ProductsContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams ? searchParams.get("category") : null;
  const searchParam = searchParams ? searchParams.get("search") : null;
  const [searchQuery, setSearchQuery] = useState(searchParam || "");
  const [selectedCategory, setSelectedCategory] = useState(catParam || "all");
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "rating">("popular");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | "non-veg" | "veg" | "special">("all");

  useEffect(() => {
    if (catParam) {
      setSelectedCategory(catParam);
    }
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [catParam, searchParam]);

  const { data, loading, error } = useQuery<any>(GET_PRODUCTS, {
    fetchPolicy: "network-only",
    errorPolicy: "ignore"
  });
  const products: Product[] = filterAndDeduplicateProducts(data?.products || []);

  return (
    <main className={styles.mainContent}>
      {/* Full-width Search Input */}
      <div className={styles.searchContainer}>
        <Search size={20} className={styles.searchIcon} strokeWidth={2} />
        <input
          type="text"
          placeholder="Search dishes, meats, biryani, parotta..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
            aria-label="Clear search"
          >
            <X size={18} color="var(--text-secondary)" />
          </button>
        )}
      </div>

      {/* Category Pills Slider */}
      <div style={{ margin: "8px 0" }}>
        <CategorySlider 
          selectedCategory={selectedCategory}
          onSelectCategory={(id, name) => setSelectedCategory((prev) => (prev === id || prev === name ? "all" : name))}
        />
      </div>

      {/* Dietary & Sorting Toolbar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", margin: "12px 0 16px 0", flexWrap: "wrap" }}>
        {/* Dietary Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
          {[
            { id: "all", label: "All" },
            { id: "non-veg", label: "🍗 Non-Veg" },
            { id: "veg", label: "🥬 Veg" },
            { id: "special", label: "⭐ SDS Specials" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDietaryFilter(item.id as any)}
              style={{
                padding: "6px 14px",
                borderRadius: "18px",
                fontSize: "12px",
                fontWeight: 750,
                border: dietaryFilter === item.id ? "1.5px solid var(--accent)" : "1px solid var(--input-bg)",
                backgroundColor: dietaryFilter === item.id ? "var(--accent)" : "var(--card-bg)",
                color: dietaryFilter === item.id ? "#ffffff" : "var(--text-primary)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s ease"
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "var(--input-bg)", padding: "4px 10px", borderRadius: "14px" }}>
          <ArrowUpDown size={13} color="var(--text-secondary)" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            style={{
              border: "none",
              background: "transparent",
              fontSize: "12px",
              fontWeight: 700,
              color: "var(--text-primary)",
              outline: "none",
              cursor: "pointer"
            }}
          >
            <option value="popular">Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid with Filters applied */}
      <ProductGrid 
        products={products}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        sortBy={sortBy}
        dietaryFilter={dietaryFilter}
      />
    </main>
  );
}

export default function ExploreProductsPage() {
  return (
    <MobileContainer>
      <ProductDetailsHeader title="Explore Products" />
      <Suspense fallback={<div style={{ padding: 20 }}>Loading catalog...</div>}>
        <ProductsContent />
      </Suspense>
      <BottomNav />
    </MobileContainer>
  );
}
