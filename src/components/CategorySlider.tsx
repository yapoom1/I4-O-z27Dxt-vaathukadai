"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./CategorySlider.module.css";
import { useQuery } from "@apollo/client/react";
import { GET_CATEGORIES } from "@/lib/queries";

interface CategorySliderProps {
  selectedCategory?: string;
  onSelectCategory?: (id: string, name: string) => void;
}
const CATEGORY_IMAGES: Record<string, string> = {
  "live birds": "/images/cat_live_birds.jpg",
  "eggs": "/images/cat_eggs.jpg",
  "fresh meat": "/images/cat_fresh_meat.jpg",
  "soups": "/images/cat_soups.jpg",
  "soup": "/images/cat_soups.jpg",
  "fry": "/images/cat_fry.jpg",
  "gravy": "/images/cat_gravy.jpg",
  "meals": "/images/cat_meals.jpg",
  "briyani": "/images/cat_biryani.png",
  "rice&noodles": "/images/cat_ricenoodles.jpg",
  "rice & noodles": "/images/cat_ricenoodles.jpg",
  "starter": "/images/cat_starter.jpg",
  "parotta": "/images/cat_parotta.jpg",
  "breakfast/dinner": "/images/cat_breakfast_dinner.jpg",
  "all": "/images/hero_dishes_swiggy.png"
};

function CategoryItem({ category, isActive, onClick }: { category: any; isActive: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  const key = (category.title || "").toLowerCase();
  const customImg = CATEGORY_IMAGES[key] || CATEGORY_IMAGES[Object.keys(CATEGORY_IMAGES).find(k => key.includes(k)) || ""];

  const [imgSrc, setImgSrc] = useState(category.image || customImg);
  const [hasError, setHasError] = useState(false);

  const fallback = customImg || "/images/hero_dishes_swiggy.png";

  return (
    <button
      type="button"
      className={`${styles.foodItem} ${isActive ? styles.activeItem : ""}`}
      onClick={onClick}
    >
      <div className={styles.imageCircle}>
        {!hasError ? (
          <Image
            src={imgSrc || fallback}
            alt={category.title}
            width={90}
            height={90}
            className={styles.foodImage}
            onError={() => {
              if (imgSrc !== fallback) {
                setImgSrc(fallback);
              } else {
                setHasError(true);
              }
            }}
          />
        ) : (
          <span style={{ fontSize: "28px" }}>🍛</span>
        )}
      </div>
      <span className={styles.foodName}>{category.title}</span>
    </button>
  );
}

export default function CategorySlider({ selectedCategory, onSelectCategory }: CategorySliderProps) {
  const [internalActiveCategory, setInternalActiveCategory] = useState("all");
  const sliderRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery<any>(GET_CATEGORIES);
  const apiCategories = data?.categories || [];

  const defaultCategories = [
    { id: "all", title: "All Dishes", image: "/images/hero_dishes_swiggy.png" },
    { id: "live birds", title: "Live Birds", image: "/images/cat_live_birds.jpg" },
    { id: "eggs", title: "Eggs", image: "/images/cat_eggs.jpg" },
    { id: "fresh meat", title: "Fresh Meat", image: "/images/cat_fresh_meat.jpg" },
    { id: "soups", title: "Nandu & Meat Soups", image: "/images/cat_soups.jpg" },
    { id: "fry", title: "Fry & Roast", image: "/images/cat_fry.jpg" },
    { id: "gravy", title: "Curries & Gravy", image: "/images/cat_gravy.jpg" },
    { id: "meals", title: "Traditional Meals", image: "/images/cat_meals.jpg" },
    { id: "briyani", title: "Biryani", image: "/images/cat_biryani.png" },
    { id: "rice&noodles", title: "Rice & Noodles", image: "/images/cat_ricenoodles.jpg" },
    { id: "starter", title: "Starters", image: "/images/cat_starter.jpg" },
    { id: "parotta", title: "Parotta Special", image: "/images/cat_parotta.jpg" },
    { id: "breakfast", title: "Breakfast & Dinner", image: "/images/cat_breakfast_dinner.jpg" }
  ];

  const categories = apiCategories.length > 0 ? [
    { id: "all", title: "All Dishes", image: "/images/hero_dishes_swiggy.png" },
    ...apiCategories.map((c: any) => {
      const key = (c.title || "").toLowerCase();
      const fallbackImg = CATEGORY_IMAGES[key] || "/images/hero_dishes_swiggy.png";
      const mediaImg = c.thumbnail?.mediaUrl || (typeof c.thumbnail === "string" ? c.thumbnail : null);
      return {
        id: c.id,
        title: c.title,
        image: mediaImg || fallbackImg
      };
    })
  ] : defaultCategories;

  const activeId = selectedCategory !== undefined ? selectedCategory : internalActiveCategory;

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -280, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 280, behavior: "smooth" });
    }
  };

  const handleCategoryClick = (e: React.MouseEvent<HTMLButtonElement>, catId: string, catName: string) => {
    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    if (selectedCategory === undefined) {
      setInternalActiveCategory(catId);
    }
    onSelectCategory?.(catId, catName);
  };

  return (
    <div className={styles.container}>
      {/* Header Row with Arrow Navigation */}
      <div className={styles.headerRow}>
        <h2 className={styles.title}>Order our best food options</h2>
        <div className={styles.arrowNav}>
          <button
            className={styles.arrowBtn}
            onClick={scrollLeft}
            aria-label="Scroll left"
            type="button"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            className={styles.arrowBtn}
            onClick={scrollRight}
            aria-label="Scroll right"
            type="button"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Horizontal Food Dish Circles Track */}
      <div className={styles.sliderTrack} ref={sliderRef}>
        {categories.map((category) => {
          const isActive = activeId === category.id || activeId.toLowerCase() === category.title?.toLowerCase();

          return (
            <CategoryItem
              key={category.id}
              category={category}
              isActive={isActive}
              onClick={(e) => handleCategoryClick(e, category.id, category.title)}
            />
          );
        })}
      </div>
    </div>
  );
}
