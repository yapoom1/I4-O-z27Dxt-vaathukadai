"use client";

import React, { useState } from "react";
import MobileContainer from "@/components/MobileContainer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategorySlider from "@/components/CategorySlider";
import ProductGrid from "@/components/ProductGrid";
import BottomNav from "@/components/BottomNav";
import styles from "./page.module.css";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const handleSelectCategory = (id: string, name: string) => {
    setSelectedCategory((prev) => (prev === id || prev === name ? "all" : name));
    setSearchQuery("");
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
  };

  return (
    <MobileContainer>
      <Header searchQuery={searchQuery} onSearchChange={handleSearchChange} />
      <main className={styles.mainContent}>
        {/* Hero Banner Section */}
        <Hero 
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onSelectCategory={handleSelectCategory}
        />
        
        {/* Swiggy "Order our best food options" Category Carousel */}
        <div className={styles.categorySliderWrapper}>
          <CategorySlider 
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
          />
        </div>

        {/* Product Grid Section */}
        <div id="product-grid-section">
          <ProductGrid 
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
          />
        </div>
      </main>
      <BottomNav />
    </MobileContainer>
  );
}
