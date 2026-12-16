
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import {
  getProducts,
  createProduct as serviceCreateProduct,
  updateProduct as serviceUpdateProduct,
  deleteProduct as serviceDeleteProduct,
} from "../services/productService";

import {
  getCategories,
  buildCategoryTree,
} from "../services/categoryService";

import { isSupabaseConfigured } from "../lib/supabase";

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Build hierarchy while preserving the original flat categories array.
  const categoryTree = useMemo(
    () => buildCategoryTree(categories),
    [categories]
  );

  // Load categories independently.
  const loadCategories = useCallback(async () => {
    try {
      const loadedCategories = await getCategories();

      setCategories(loadedCategories);

      return loadedCategories;
    } catch (err) {
      console.error("Failed to load categories:", err);
      throw err;
    }
  }, []);

  // Load products and active categories.
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [loadedProducts, loadedCategories] = await Promise.all([
        getProducts({
          includeUnavailable: true,
          sortBy: "featured",
        }),
        getCategories(),
      ]);

      setProducts(loadedProducts);
      setCategories(loadedCategories);
    } catch (err) {
      console.error(
        "Failed to load products/categories in ProductProvider:",
        err
      );

      setError(err.message || "Failed to load product catalogue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Add product.
  const addProduct = useCallback(async (productData) => {
    try {
      const created = await serviceCreateProduct(productData);

      setProducts((prev) => [created, ...prev]);

      return created;
    } catch (err) {
      console.error("Error creating product:", err);
      throw err;
    }
  }, []);

  // Update product.
  const updateProduct = useCallback(async (id, updatedFields) => {
    try {
      const updated = await serviceUpdateProduct(id, updatedFields);

      setProducts((prev) =>
        prev.map((product) =>
          String(product.id) === String(id) || product.slug === id
            ? { ...product, ...updated }
            : product
        )
      );

      return updated;
    } catch (err) {
      console.error("Error updating product:", err);
      throw err;
    }
  }, []);

  // Delete product.
  const deleteProduct = useCallback(async (id) => {
    try {
      await serviceDeleteProduct(id);

      setProducts((prev) =>
        prev.filter(
          (product) =>
            String(product.id) !== String(id) && product.slug !== id
        )
      );

      return true;
    } catch (err) {
      console.error("Error deleting product:", err);
      throw err;
    }
  }, []);

  // Product lookup helpers.
  const getProductById = useCallback(
    (id) =>
      products.find(
        (product) =>
          String(product.id) === String(id) || product.slug === id
      ) || null,
    [products]
  );

  const getProductBySlug = useCallback(
    (slug) =>
      products.find(
        (product) =>
          product.slug === slug || String(product.id) === String(slug)
      ) || null,
    [products]
  );

  // Find category using its ID.
  const getCategoryById = useCallback(
    (id) =>
      categories.find(
        (category) => String(category.id) === String(id)
      ) || null,
    [categories]
  );

  // Get complete category path.
  // Example: Collections > Solid Wood > Serving Bowls
  const getCategoryPath = useCallback(
    (categoryId) => {
      const path = [];
      const visited = new Set();

      let current = getCategoryById(categoryId);

      while (current) {
        const currentId = String(current.id);

        // Prevent circular references.
        if (visited.has(currentId)) break;

        visited.add(currentId);
        path.unshift(current);

        if (!current.parentId) break;

        current = getCategoryById(current.parentId);

        // Maximum hierarchy depth is 3.
        if (path.length >= 3) break;
      }

      return path;
    },
    [getCategoryById]
  );

  // Categories without children.
  // These are the product-level categories.
  const leafCategories = useMemo(() => {
    const parentIds = new Set(
      categories
        .filter((category) => category.parentId)
        .map((category) => String(category.parentId))
    );

    return categories.filter(
      (category) => !parentIds.has(String(category.id))
    );
  }, [categories]);

  // Dashboard statistics.
  const stats = useMemo(() => {
    const total = products.length;

    const featured = products.filter(
      (product) => product.featured
    ).length;

    const available = products.filter(
      (product) => product.available
    ).length;

    const unavailable = total - available;

    const newArrivals = products.filter(
      (product) => product.isNewArrival
    ).length;

    return {
      totalProducts: total,
      featuredProducts: featured,
      availableProducts: available,
      unavailableProducts: unavailable,
      newArrivals,
    };
  }, [products]);

  const value = {
    products,

    // Flat categories.
    categories,

    // Hierarchical categories.
    categoryTree,
    leafCategories,
    getCategoryById,
    getCategoryPath,

    loading,
    error,

    // Refresh functions.
    refreshProducts: loadData,
    refreshCategories: loadCategories,

    // Product CRUD.
    addProduct,
    updateProduct,
    deleteProduct,

    // Product lookups.
    getProductById,
    getProductBySlug,

    // Dashboard.
    stats,

    isSupabaseLive: isSupabaseConfigured(),
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error("useProducts must be used within a ProductProvider");
  }

  return context;
}
