
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { categories as fallbackCategories } from "../data/categories";

const DEFAULT_IMAGE =
  "/images/buddhahome/walnut-scalloped-serving-collection.png";

function requireSupabase() {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error(
      "Category management requires a configured Supabase connection."
    );
  }
}

function mapCategory(record) {
  if (!record) return null;

  return {
    ...record,
    image: record.image_path || DEFAULT_IMAGE,
    sortOrder: record.sort_order ?? 0,
    featured: Boolean(record.is_featured),
    isActive: Boolean(record.is_active),
    parentId: record.parent_id || null,
  };
}

export function createSlug(value = "") {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Builds a nested tree from a flat category array.
 *
 * Level 1: Collections
 * Level 2: Solid Wood / Hand Painted & Resin / Marble & Stone
 * Level 3: Serving Bowls / Platters / Trays etc.
 */
export function buildCategoryTree(categories = []) {
  const nodes = categories.map((category) => ({
    ...category,
    children: [],
  }));

  const nodeMap = new Map(
    nodes.map((category) => [String(category.id), category])
  );

  const roots = [];

  nodes.forEach((category) => {
    const parent = category.parentId
      ? nodeMap.get(String(category.parentId))
      : null;

    if (parent) {
      parent.children.push(category);
    } else {
      roots.push(category);
    }
  });

  const sortNodes = (items) => {
    items.sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a.name.localeCompare(b.name)
    );

    items.forEach((item) => sortNodes(item.children));
  };

  sortNodes(roots);

  return roots;
}

/**
 * Validates category hierarchy.
 * Maximum depth: 3 levels.
 */
async function validateParent(parentId, categoryId = null) {
  if (!parentId) return;

  if (String(parentId) === String(categoryId)) {
    throw new Error("A category cannot be its own parent.");
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, parent_id");

  if (error) throw new Error(error.message);

  const categories = data || [];

  const categoryMap = new Map(
    categories.map((item) => [String(item.id), item])
  );

  let current = categoryMap.get(String(parentId));

  if (!current) {
    throw new Error("Selected parent category does not exist.");
  }

  let depth = 0;

  while (current) {
    if (String(current.id) === String(categoryId)) {
      throw new Error(
        "This parent selection would create a category cycle."
      );
    }

    depth += 1;

    if (depth > 2) {
      throw new Error(
        "Categories can only have three levels: Collections, Collection, and Product Category."
      );
    }

    current = current.parent_id
      ? categoryMap.get(String(current.parent_id))
      : null;
  }
}

/**
 * Fetch active categories for storefront and general use.
 */
export async function getCategories() {
  if (!isSupabaseConfigured() || !supabase) {
    return fallbackCategories;
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);

  return (data || []).map(mapCategory);
}

/**
 * Fetch all categories for admin panel.
 */
export async function getAdminCategories() {
  requireSupabase();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);

  return (data || []).map(mapCategory);
}

/**
 * Fetch nested category tree.
 */
export async function getCategoryTree({
  includeInactive = false,
} = {}) {
  const categories = includeInactive
    ? await getAdminCategories()
    : await getCategories();

  return buildCategoryTree(categories);
}

/**
 * Upload category image.
 */
export async function uploadCategoryImage(file) {
  requireSupabase();

  if (!file) {
    throw new Error("Please select an image.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Upload JPEG, PNG, WebP, or AVIF images only.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase() || "png";

  const path = `categories/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(path);

  return data.publicUrl;
}

/**
 * Prepare database payload.
 */
function buildCategoryPayload(category) {
  const name = category.name?.trim();

  if (!name) {
    throw new Error("Category name is required.");
  }

  const slug = createSlug(category.slug || name);

  if (!slug) {
    throw new Error("A valid category slug is required.");
  }

  return {
    name,
    slug,
    description: category.description?.trim() || "",
    image_path:
      category.imagePath || category.image_path || null,
    parent_id:
      category.parentId || category.parent_id || null,
    sort_order: Number(
      category.sortOrder ?? category.sort_order ?? 0
    ),
    is_featured: Boolean(
      category.featured ?? category.is_featured
    ),
    is_active: Boolean(
      category.isActive ?? category.is_active ?? true
    ),
  };
}

function handleCategoryError(error) {
  if (error.code === "23505") {
    throw new Error(
      "A category with this slug already exists under the selected parent."
    );
  }

  throw new Error(error.message);
}

/**
 * Create category.
 */
export async function createCategory(category) {
  requireSupabase();

  const payload = buildCategoryPayload(category);

  await validateParent(payload.parent_id);

  const { data, error } = await supabase
    .from("categories")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    handleCategoryError(error);
  }

  return mapCategory(data);
}

/**
 * Update category.
 */
export async function updateCategory(id, category) {
  requireSupabase();

  if (!id) {
    throw new Error("Category ID is required.");
  }

  const payload = buildCategoryPayload(category);

  await validateParent(payload.parent_id, id);

  const { data, error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id)
    .select("*");

  if (error) {
    handleCategoryError(error);
  }

  if (!data || data.length === 0) {
    throw new Error(
      "No category was updated. Check category ID and Supabase UPDATE permissions/RLS."
    );
  }

  return mapCategory(data[0]);
}

/**
 * Delete category safely.
 */
export async function deleteCategory(id) {
  requireSupabase();

  if (!id) {
    throw new Error("Category ID is required.");
  }

  const { count: productCount, error: productError } =
    await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

  if (productError) {
    throw new Error(productError.message);
  }

  if ((productCount || 0) > 0) {
    throw new Error(
      "This category has products. Reassign them before deleting."
    );
  }

  const { count: childCount, error: childError } =
    await supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("parent_id", id);

  if (childError) {
    throw new Error(childError.message);
  }

  if ((childCount || 0) > 0) {
    throw new Error(
      "This category has child categories. Reassign them before deleting."
    );
  }

  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    throw new Error(
      "No category was deleted. Check category ID and Supabase DELETE permissions/RLS."
    );
  }

  return true;
}
