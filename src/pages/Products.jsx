import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import Container from "../components/ui/Container";
import ProductGrid from "../components/products/ProductGrid";
import ProductFilters from "../components/products/ProductFilters";

import { useProducts } from "../context/ProductContext";
import { filterAndSortProducts } from "../utils/productFilters";

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const { products = [], categories = [], getCategoryPath } = useProducts();

  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "all";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const [sortBy, setSortBy] = useState("featured");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyNewArrivals, setOnlyNewArrivals] = useState(false);

  // Sync filters when URL changes.
  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
    setSelectedCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  // Update search query in URL.
  const handleSearchChange = (query) => {
    setSearchQuery(query);

    const newParams = new URLSearchParams(searchParams);

    if (query.trim()) {
      newParams.set("q", query);
    } else {
      newParams.delete("q");
    }

    setSearchParams(newParams, { replace: true });
  };

  // Update category filter in URL.
  const handleCategoryChange = (categorySlug) => {
    setSelectedCategory(categorySlug);

    const newParams = new URLSearchParams(searchParams);

    if (categorySlug && categorySlug !== "all") {
      newParams.set("category", categorySlug);
    } else {
      newParams.delete("category");
    }

    setSearchParams(newParams, { replace: true });
  };

  // Clear all filters.
  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("featured");
    setOnlyFeatured(false);
    setOnlyNewArrivals(false);

    setSearchParams({}, { replace: true });
  };

  // Match products against category and collection hierarchy.
  const searchableProducts = useMemo(() => {
    return products.map((product) => {
      let category = null;

      if (product.categoryId) {
        category = categories.find(
          (item) => String(item.id) === String(product.categoryId),
        );
      }

      // Fallback for older products without categoryId.
      if (!category && product.categorySlug) {
        category = categories.find(
          (item) => item.slug === product.categorySlug,
        );
      }

      const categoryPath =
        category && getCategoryPath ? getCategoryPath(category.id) : [];

      const categoryName = category?.name || product.category || "";

      const collection =
        categoryPath.length >= 2 ? categoryPath[categoryPath.length - 2] : null;

      const collectionName = collection?.name || "";

      return {
        ...product,

        // Searchable metadata.
        _searchCategoryName: categoryName,
        _searchCollectionName: collectionName,

        _searchText: [
          product.name,
          product.slug,
          product.description,
          product.category,
          product.categorySlug,
          categoryName,
          collectionName,
          ...categoryPath.map((item) => item.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      };
    });
  }, [products, categories, getCategoryPath]);

  // Apply category filter and search.
  const filteredProducts = useMemo(() => {
    let result = filterAndSortProducts(searchableProducts, {
      searchQuery: "",
      categorySlug: selectedCategory,
      categories,
      sortBy,
      onlyFeatured,
      onlyNewArrivals,
    });

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((product) => product._searchText?.includes(query));
    }

    return result;
  }, [
    searchableProducts,
    searchQuery,
    selectedCategory,
    sortBy,
    onlyFeatured,
    onlyNewArrivals,
  ]);

  return (
    <div className="py-10 sm:py-16">
      <Container>
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#76501F] uppercase">
            Artisanal Portfolio
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#281A10] mt-2 mb-4 tracking-tight">
            Explore BuddhaHome Collection
          </h1>

          <p className="text-sm sm:text-base text-[#777166] leading-relaxed font-sans">
            Discover handcrafted wooden serveware, hand-painted creations, and
            natural stone accessories made for mindful living spaces. Connect
            directly with our studio for quotes and bespoke commissions.
          </p>
        </div>

        {/* Dynamic Filters */}
        <ProductFilters
          categories={categories}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onlyFeatured={onlyFeatured}
          onFeaturedChange={setOnlyFeatured}
          onlyNewArrivals={onlyNewArrivals}
          onNewArrivalsChange={setOnlyNewArrivals}
          onClearFilters={handleClearFilters}
          totalResults={filteredProducts.length}
        />

        {/* Product Grid */}
        <ProductGrid
          products={filteredProducts}
          columns={4}
          emptyTitle={
            searchQuery
              ? `No results for "${searchQuery}"`
              : "No matching handcrafted pieces"
          }
          emptyDescription="Try clearing your filters or exploring another collection."
          onResetFilters={handleClearFilters}
        />
      </Container>
    </div>
  );
}
