"use client";

import React from "react";
import ProductCard, { hasValidImage } from "./ProductCard";
import styles from "./ProductGrid.module.css";
import { Product } from "@/data/products";
import { useQuery } from "@apollo/client/react";
import { GET_PRODUCTS } from "@/lib/queries";
import { filterAndDeduplicateProducts } from "@/lib/productHelper";

interface ProductGridProps {
  products?: Product[];
  searchQuery?: string;
  selectedCategory?: string;
  sortBy?: "popular" | "price-asc" | "price-desc" | "rating";
  dietaryFilter?: "all" | "non-veg" | "veg" | "special";
}

export function matchesCategory(product: any, selectedCategory?: string): boolean {
  if (!selectedCategory || selectedCategory === "all" || selectedCategory === "All" || selectedCategory === "") return true;

  const catLower = selectedCategory.toLowerCase().trim();
  const prodTitleLower = (product.title || "").toLowerCase().trim();
  const isParottaDish = prodTitleLower.includes("parotta") || prodTitleLower.includes("veechu");

  // 1. Check API category array (Matches by ID or Category Title)
  if (Array.isArray(product.categories) && product.categories.length > 0) {
    const matchedInArray = product.categories.some((c: any) => {
      const cTitle = (c.title || c.name || "").toLowerCase().trim();
      const cId = (c.id || "").toLowerCase().trim();

      if (!cTitle && !cId) return false;
      if (cId === catLower) return true;
      if (cTitle === catLower) return true;
      if (cTitle.includes(catLower) || catLower.includes(cTitle)) return true;

      // Parotta Category: match ONLY parotta categories / dishes
      if (catLower === "parotta" || catLower.includes("parotta")) {
        return cTitle.includes("parotta") || cId.includes("parotta") || isParottaDish;
      }

      // Breakfast / Dinner / Dosa Category: match breakfast/dinner/dosa categories, but REMOVE parotta dishes
      if (catLower.includes("breakfast") || catLower.includes("dinner") || catLower.includes("dosa") || catLower.includes("idli")) {
        if (isParottaDish) return false;
        return cTitle.includes("breakfast") || cTitle.includes("dinner") || cTitle.includes("dosa") || cTitle.includes("idli") || cId.includes("breakfast") || cId.includes("dinner") || cId.includes("dosa");
      }

      // Synonym & category keyword matching
      if ((catLower.includes("bird") || catLower.includes("live")) && (cTitle.includes("bird") || cTitle.includes("live") || cId.includes("bird") || cId.includes("live"))) return true;
      if (catLower.includes("meat") && (cTitle.includes("meat") || cId.includes("meat"))) return true;
      if (catLower.includes("egg") && (cTitle.includes("egg") || cId.includes("egg"))) return true;
      if ((catLower.includes("fry") || catLower.includes("roast")) && (cTitle.includes("fry") || cTitle.includes("roast") || cId.includes("fry"))) return true;
      if ((catLower.includes("gravy") || catLower.includes("curry")) && (cTitle.includes("gravy") || cTitle.includes("curry") || cTitle.includes("kulambu"))) return true;
      if ((catLower.includes("briyani") || catLower.includes("biryani")) && (cTitle.includes("briyani") || cTitle.includes("biryani"))) return true;
      if ((catLower.includes("meal") || catLower.includes("meals")) && (cTitle.includes("meal") || cTitle.includes("meals"))) return true;
      if ((catLower.includes("rice") || catLower.includes("noodle")) && (cTitle.includes("rice") || cTitle.includes("noodle"))) return true;
      if (catLower.includes("soup") && cTitle.includes("soup")) return true;
      if (catLower.includes("starter") && cTitle.includes("starter")) return true;

      return false;
    });

    // If product has category tags assigned from the Admin Panel, strictly respect the match result
    return matchedInArray;
  }

  // 2. Fallback matching strictly on Product Title if product has no categories assigned
  if (catLower.includes("bird") || catLower.includes("live")) {
    return prodTitleLower.includes("live") || prodTitleLower.includes("bird") || (prodTitleLower.includes("duck") && !prodTitleLower.includes("fry") && !prodTitleLower.includes("gravy") && !prodTitleLower.includes("biryani"));
  }
  if (catLower.includes("egg")) {
    return prodTitleLower.includes("egg") || prodTitleLower.includes("muttai") || prodTitleLower.includes("kalakki");
  }
  if (catLower.includes("meat") || catLower.includes("fresh")) {
    if (prodTitleLower.includes("egg") || prodTitleLower.includes("muttai")) return false;
    return prodTitleLower.includes("mutton") || prodTitleLower.includes("meat") || prodTitleLower.includes("chicken") || prodTitleLower.includes("nattukozhi") || prodTitleLower.includes("kudal") || prodTitleLower.includes("1kg");
  }
  if (catLower.includes("fry")) {
    return prodTitleLower.includes("fry") || prodTitleLower.includes("roast") || prodTitleLower.includes("65");
  }
  if (catLower.includes("gravy") || catLower.includes("curry")) {
    return prodTitleLower.includes("gravy") || prodTitleLower.includes("kulambu");
  }
  if (catLower.includes("meal")) {
    return prodTitleLower.includes("meals") || prodTitleLower.includes("meal");
  }
  if (catLower.includes("briyani") || catLower.includes("biryani")) {
    return prodTitleLower.includes("briyani") || prodTitleLower.includes("biryani");
  }
  if (catLower.includes("noodle") || catLower.includes("rice")) {
    return prodTitleLower.includes("noodle") || prodTitleLower.includes("rice");
  }
  if (catLower.includes("starter")) {
    return prodTitleLower.includes("manchurian") || prodTitleLower.includes("soup") || prodTitleLower.includes("65");
  }
  if (catLower === "parotta" || catLower.includes("parotta")) {
    return prodTitleLower.includes("parotta") || prodTitleLower.includes("veechu");
  }
  if (catLower.includes("dosa") || catLower.includes("idli") || catLower.includes("breakfast") || catLower.includes("dinner")) {
    if (isParottaDish) return false;
    return prodTitleLower.includes("dosa") || prodTitleLower.includes("idli") || prodTitleLower.includes("uthappam") || prodTitleLower.includes("poori") || prodTitleLower.includes("appam") || prodTitleLower.includes("idiyappam") || prodTitleLower.includes("vadai") || prodTitleLower.includes("pongal");
  }

  return prodTitleLower.includes(catLower);
}

export function matchesSearch(product: any, query?: string): boolean {
  if (!query || query.trim() === "") return true;
  const q = query.toLowerCase().trim();
  const title = (product.title || "").toLowerCase();
  const subtitle = (product.subtitle || "").toLowerCase();
  const description = (product.description || "").toLowerCase();

  // Search in category titles as well
  const categoryNames = Array.isArray(product.categories)
    ? product.categories.map((c: any) => (c.title || c.name || "").toLowerCase()).join(" ")
    : "";

  // Handle common Tamil food terms and transliterations
  const normQ = q
    .replace(/briyani/g, "biryani")
    .replace(/parota/g, "parotta")
    .replace(/kozhi/g, "chicken");

  const normTitle = title
    .replace(/briyani/g, "biryani")
    .replace(/parota/g, "parotta")
    .replace(/kozhi/g, "chicken");

  const normDesc = description
    .replace(/briyani/g, "biryani")
    .replace(/parota/g, "parotta")
    .replace(/kozhi/g, "chicken");

  return (
    title.includes(q) ||
    subtitle.includes(q) ||
    description.includes(q) ||
    categoryNames.includes(q) ||
    normTitle.includes(normQ) ||
    normDesc.includes(normQ)
  );
}

export default function ProductGrid({
  products,
  searchQuery = "",
  selectedCategory = "all",
  sortBy = "popular",
  dietaryFilter = "all"
}: ProductGridProps) {
  const { data, loading, error } = useQuery<any>(GET_PRODUCTS, {
    skip: !!products && products.length > 0,
    fetchPolicy: "network-only",
    errorPolicy: "ignore"
  });

  const rawProducts: Product[] = (products && products.length > 0)
    ? products
    : (data?.products || []);

  const deduplicated = filterAndDeduplicateProducts(rawProducts);

  // Filter out child products (parentId != null) and filter by search + category + dietary
  let displayProducts = deduplicated.filter((p) => {
    if (p.parentId) return false;

    const titleLower = (p.title || "").toLowerCase();

    // Dietary filter
    if (dietaryFilter === "veg") {
      const isVeg = (titleLower.includes("veg") && !titleLower.includes("non-veg")) || titleLower.includes("dosa") || titleLower.includes("idli") || titleLower.includes("parotta") || titleLower.includes("rice");
      if (!isVeg) return false;
    } else if (dietaryFilter === "non-veg") {
      const isNonVeg = titleLower.includes("duck") || titleLower.includes("vaathu") || titleLower.includes("chicken") || titleLower.includes("mutton") || titleLower.includes("nattukozhi") || titleLower.includes("kudal") || titleLower.includes("egg") || titleLower.includes("fish") || titleLower.includes("fry") || titleLower.includes("gravy") || titleLower.includes("biryani");
      if (!isNonVeg) return false;
    } else if (dietaryFilter === "special") {
      const isSpecial = titleLower.includes("duck") || titleLower.includes("nattukozhi") || titleLower.includes("kudal") || titleLower.includes("vaathu");
      if (!isSpecial) return false;
    }

    const matchesSearchQuery = matchesSearch(p, searchQuery);
    if (!matchesSearchQuery) return false;

    // If an explicit search query is typed by user, prioritize search across all categories
    if (searchQuery.trim().length > 0) {
      return true;
    }

    return matchesCategory(p, selectedCategory);
  });

  // Apply sorting logic
  if (sortBy === "price-asc") {
    displayProducts = [...displayProducts].sort((a: any, b: any) => {
      const pA = Number(a.price || a.effectivePrice || 180);
      const pB = Number(b.price || b.effectivePrice || 180);
      return pA - pB;
    });
  } else if (sortBy === "price-desc") {
    displayProducts = [...displayProducts].sort((a: any, b: any) => {
      const pA = Number(a.price || a.effectivePrice || 180);
      const pB = Number(b.price || b.effectivePrice || 180);
      return pB - pA;
    });
  } else if (sortBy === "rating") {
    displayProducts = [...displayProducts].sort((a: any, b: any) => {
      const rA = Number(a.rating || 4.5);
      const rB = Number(b.rating || 4.5);
      return rB - rA;
    });
  }

  if (loading && (!products || products.length === 0)) {
    return (
      <div className={styles.gridContainer}>
        <p style={{ textAlign: "center", padding: "20px", color: "var(--text-secondary)" }}>
          Loading products...
        </p>
      </div>
    );
  }

  if (error && (!products || products.length === 0)) {
    return (
      <div className={styles.gridContainer}>
        <p style={{ textAlign: "center", padding: "20px", color: "var(--text-secondary)" }}>
          Unable to load products.
        </p>
      </div>
    );
  }

  if (displayProducts.length === 0) {
    return (
      <div className={styles.gridContainer}>
        <p style={{ textAlign: "center", padding: "30px", color: "var(--text-secondary)", fontSize: "14px", fontWeight: 500 }}>
          No products found matching your search or category filter.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.gridContainer}>
      <div className={styles.grid}>
        {displayProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
