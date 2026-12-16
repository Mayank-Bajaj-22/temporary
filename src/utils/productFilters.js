// /**
//  * Filter and sort products according to current criteria
//  * Minimalist portfolio showcase (no pricing)
//  */
// export const filterAndSortProducts = (products, {
//   searchQuery = '',
//   categorySlug = '',
//   sortBy = 'featured', // 'featured' | 'newest' | 'name-asc' | 'name-desc'
//   onlyFeatured = false,
//   onlyNewArrivals = false,
// } = {}) => {
//   if (!Array.isArray(products)) return [];

//   let result = [...products];

//   // 1. Text Search Filter (name, category, description, woodType)
//   if (searchQuery && searchQuery.trim()) {
//     const q = searchQuery.trim().toLowerCase();
//     result = result.filter(product => {
//       const nameMatch = product.name?.toLowerCase().includes(q);
//       const catMatch = product.category?.toLowerCase().includes(q);
//       const descMatch = product.description?.toLowerCase().includes(q);
//       const woodMatch = product.details?.woodType?.toLowerCase().includes(q);
//       return nameMatch || catMatch || descMatch || woodMatch;
//     });
//   }

//   // 2. Category Filter
//   if (categorySlug && categorySlug !== 'all') {
//     result = result.filter(product => product.categorySlug === categorySlug);
//   }

//   // 3. Featured Filter
//   if (onlyFeatured) {
//     result = result.filter(product => Boolean(product.featured));
//   }

//   // 4. New Arrivals Filter
//   if (onlyNewArrivals) {
//     result = result.filter(product => Boolean(product.isNewArrival));
//   }

//   // 5. Sorting
//   switch (sortBy) {
//     case 'name-asc':
//       result.sort((a, b) => a.name.localeCompare(b.name));
//       break;
//     case 'name-desc':
//       result.sort((a, b) => b.name.localeCompare(a.name));
//       break;
//     case 'newest':
//       result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
//       break;
//     case 'featured':
//     default:
//       // Featured first, then newest
//       result.sort((a, b) => {
//         if (a.featured === b.featured) {
//           return new Date(b.createdAt) - new Date(a.createdAt);
//         }
//         return a.featured ? -1 : 1;
//       });
//       break;
//   }

//   return result;
// };


/**
 * Filter and sort products for the BuddhaHome portfolio.
 *
 * Supports:
 * - Product category filtering
 * - Collection-level filtering
 * - Legacy categorySlug filtering
 * - Search across product/category/collection metadata
 * - Featured and new-arrival filters
 */

export const filterAndSortProducts = (
  products,
  {
    searchQuery = "",
    categorySlug = "",
    categories = [],
    sortBy = "featured",
    onlyFeatured = false,
    onlyNewArrivals = false,
  } = {}
) => {
  if (!Array.isArray(products)) return [];

  let result = [...products];

  const categoryList = Array.isArray(categories) ? categories : [];

  const getParentId = (category) =>
    category?.parentId ?? category?.parent_id ?? null;

  const selectedCategory =
    categorySlug && categorySlug !== "all"
      ? categoryList.find(
          (category) => category.slug === categorySlug
        )
      : null;

  // Identify whether the selected category is a collection.
  const rootCategory = categoryList.find(
    (category) =>
      !getParentId(category) &&
      category.name?.trim().toLowerCase() === "collections"
  );

  const isCollection =
    selectedCategory &&
    rootCategory &&
    String(getParentId(selectedCategory)) ===
      String(rootCategory.id);

  // 1. Text search.
  if (searchQuery && searchQuery.trim()) {
    const query = searchQuery.trim().toLowerCase();

    result = result.filter((product) => {
      const searchableText = [
        product.name,
        product.slug,
        product.category,
        product.categorySlug,
        product.description,
        product.details?.woodType,
        product._searchText,
        product._searchCategoryName,
        product._searchCollectionName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }

  // 2. Category or collection filtering.
  if (categorySlug && categorySlug !== "all") {
    result = result.filter((product) => {
      let productCategory = null;

      if (product.categoryId) {
        productCategory = categoryList.find(
          (category) =>
            String(category.id) === String(product.categoryId)
        );
      }

      // Backward compatibility for older products.
      if (!productCategory && product.categorySlug) {
        productCategory = categoryList.find(
          (category) =>
            category.slug === product.categorySlug
        );
      }

      if (isCollection) {
        // Collection selection: match products whose category
        // belongs directly to the selected collection.
        if (productCategory) {
          return (
            String(getParentId(productCategory)) ===
            String(selectedCategory.id)
          );
        }

        // Legacy fallback when categoryId/category record is absent.
        return (
          product._searchCollectionName?.toLowerCase() ===
          selectedCategory.name?.toLowerCase()
        );
      }

      if (selectedCategory) {
        // Product category selection: exact category ID.
        if (productCategory) {
          return (
            String(productCategory.id) ===
            String(selectedCategory.id)
          );
        }

        return product.categorySlug === selectedCategory.slug;
      }

      // Unknown URL slug: retain legacy slug filtering.
      return product.categorySlug === categorySlug;
    });
  }

  // 3. Featured filter.
  if (onlyFeatured) {
    result = result.filter((product) =>
      Boolean(product.featured)
    );
  }

  // 4. New arrivals filter.
  if (onlyNewArrivals) {
    result = result.filter((product) =>
      Boolean(product.isNewArrival)
    );
  }

  // 5. Sorting.
  switch (sortBy) {
    case "name-asc":
      result.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
      break;

    case "name-desc":
      result.sort((a, b) =>
        (b.name || "").localeCompare(a.name || "")
      );
      break;

    case "newest":
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
      break;

    case "featured":
    default:
      result.sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) {
          return a.featured ? -1 : 1;
        }

        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });
      break;
  }

  return result;
};
