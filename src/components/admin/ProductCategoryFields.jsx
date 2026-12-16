import React, { useEffect, useMemo, useState } from "react";

export default function ProductCategoryFields({
  categories = [],
  categoryId = "",
  onChange,
  errors = {},
}) {
  const [selectedCollectionId, setSelectedCollectionId] = useState("");

  // Support both camelCase and snake_case parent IDs.
  const getParentId = (category) =>
    category?.parentId ?? category?.parent_id ?? null;

  // Find the root category: Collections.
  const rootCategory = useMemo(() => {
    return categories.find(
      (category) =>
        category.name?.trim().toLowerCase() === "collections" &&
        !getParentId(category)
    );
  }, [categories]);

  // Direct children of Collections are the collections.
  const collections = useMemo(() => {
    if (!rootCategory) return [];

    return categories.filter(
      (category) =>
        String(getParentId(category)) === String(rootCategory.id)
    );
  }, [categories, rootCategory]);

  // Product categories are children of the selected collection.
  const productCategories = useMemo(() => {
    if (!selectedCollectionId) return [];

    return categories.filter(
      (category) =>
        String(getParentId(category)) === String(selectedCollectionId)
    );
  }, [categories, selectedCollectionId]);

  // When editing, derive the collection from the saved product category.
  useEffect(() => {
    if (!categoryId || !categories.length) return;

    const selectedCategory = categories.find(
      (category) => String(category.id) === String(categoryId)
    );

    if (selectedCategory) {
      setSelectedCollectionId(
        getParentId(selectedCategory)
          ? String(getParentId(selectedCategory))
          : ""
      );
    }
  }, [categoryId, categories]);

  const handleCollectionChange = (e) => {
    const collectionId = e.target.value;

    setSelectedCollectionId(collectionId);

    // Clear the previous product category.
    onChange("");
  };

  const handleProductCategoryChange = (e) => {
    onChange(e.target.value);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 bg-[#F7F5F0] border border-[#E8E3D9] focus:border-[#76501F] rounded-sm text-sm text-[#29251F] focus:outline-none transition-colors";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Collection Dropdown */}
      <div>
        <label
          htmlFor="productCollection"
          className="block text-xs font-semibold uppercase tracking-wider text-[#29251F] mb-1"
        >
          Collection <span className="text-rose-600">*</span>
        </label>

        <select
          id="productCollection"
          value={selectedCollectionId}
          onChange={handleCollectionChange}
          className={inputClass}
        >
          <option value="">Select a collection</option>

          {collections.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </select>

        {!rootCategory && (
          <p className="text-xs text-rose-600 mt-1">
            Root category "Collections" was not found.
          </p>
        )}

        {rootCategory && collections.length === 0 && (
          <p className="text-xs text-[#777166] mt-1">
            No collections available. Add collections under "Collections".
          </p>
        )}
      </div>

      {/* Product Category Dropdown */}
      <div>
        <label
          htmlFor="productCategory"
          className="block text-xs font-semibold uppercase tracking-wider text-[#29251F] mb-1"
        >
          Product Category <span className="text-rose-600">*</span>
        </label>

        <select
          id="productCategory"
          value={categoryId || ""}
          onChange={handleProductCategoryChange}
          disabled={!selectedCollectionId || productCategories.length === 0}
          className={`${inputClass} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <option value="">
            {!selectedCollectionId
              ? "Select a collection first"
              : productCategories.length === 0
                ? "No categories in this collection"
                : "Select a product category"}
          </option>

          {productCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {errors.category && (
          <p className="text-xs text-rose-600 mt-1">
            {errors.category}
          </p>
        )}
      </div>
    </div>
  );
}
