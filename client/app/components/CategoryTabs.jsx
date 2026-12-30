"use client";
import SearchBar from "./customer/SearchBar";
import CategoryPill from "./customer/CategoryPill";
import styles from "./customer/customer.module.css";
export default function CategoryTabs({
  categories,
  activeCategory,
  onSelect,
  dietFilter = "ALL",
  onDietChange,
  dietFilterVisible = true,
  searchQuery,
  onSearchChange,
  searchInputRef,
}) {
  return (
    <section
      aria-label="Find menu items"
      className="max-w-[1200px] mx-auto w-full px-[var(--ss-page-gutter)] pt-4 space-y-3"
    >
      <SearchBar
        ref={searchInputRef}
        value={searchQuery}
        onChange={onSearchChange}
      />
      <div className={styles.categoryRail} role="group" aria-label="Menu categories">
        <CategoryPill active={!activeCategory} onClick={() => onSelect(null)}>All dishes</CategoryPill>
        {categories.map((category) => (
          <CategoryPill key={category.id} active={activeCategory === category.id} onClick={() => onSelect(category.id)}>
            {category.name}
          </CategoryPill>
        ))}
      </div>
        {dietFilterVisible && (
          <div
            role="group"
            aria-label="Food preference"
            className="flex flex-wrap gap-2 items-end"
          >
            {[
              ["ALL", "All food"],
              ["VEG", "Veg"],
              ["NON_VEG", "Non-veg"],
            ].map(([value, label]) => (
              <CategoryPill
                key={value}
                active={dietFilter === value}
                onClick={() => onDietChange(value)}
              >
                {label}
              </CategoryPill>
            ))}
          </div>
        )}
    </section>
  );
}
