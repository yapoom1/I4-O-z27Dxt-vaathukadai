"use client";

import React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import styles from "./SearchBar.module.css";

interface SearchBarProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  onFilterClick?: () => void;
}

export default function SearchBar({ value = "", onChange, placeholder = "Search dishes, meats, biryani, parotta...", onFilterClick }: SearchBarProps) {
  return (
    <div className={styles.container}>
      <div className={styles.searchWrapper}>
        <Search size={20} className={styles.searchIcon} strokeWidth={2} />
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className={styles.searchInput}
        />
        {value && (
          <button 
            type="button" 
            onClick={() => onChange?.("")}
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', marginRight: '6px' }}
            aria-label="Clear search"
          >
            <X size={16} color="var(--text-secondary)" />
          </button>
        )}
      </div>
      <button className={styles.filterButton} onClick={onFilterClick} aria-label="Filter products">
        <SlidersHorizontal size={20} className={styles.filterIcon} strokeWidth={2} />
      </button>
    </div>
  );
}
