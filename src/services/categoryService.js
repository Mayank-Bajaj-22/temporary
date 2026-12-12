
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

export async function getAdminCategories() {
  requireSupabase();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);

  return (data || []).map(mapCategory);
}

export async function uploadCategoryImage(file) {
  requireSupabase();

  if (!file) throw new Error("Please select an image.");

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

  const extension = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `categories/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(path);

  return data.publicUrl;
}

function buildCategoryPayload(category) {
  const name = category.name?.trim();

  if (!name) throw new Error("Category name is required.");

  return {
    name,
    slug: createSlug(category.slug || name),
    description: category.description?.trim() || "",
    image_path: category.imagePath || category.image_path || null,
    parent_id: category.parentId || category.parent_id || null,
    sort_order: Number(category.sortOrder ?? category.sort_order ?? 0),
    is_featured: Boolean(category.featured ?? category.is_featured),
    is_active: Boolean(category.isActive ?? category.is_active ?? true),
  };
}

export async function createCategory(category) {
  requireSupabase();

  const payload = buildCategoryPayload(category);

  const { data, error } = await supabase
    .from("categories")
    .insert(payload)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("A category with this slug already exists.");
    }
    throw new Error(error.message);
  }

  return mapCategory(data);
}

export async function updateCategory(id, category) {
  requireSupabase();

  if (!id) {
    throw new Error("Category ID is required.");
  }

  const payload = buildCategoryPayload(category);

  const { count, error } = await supabase
    .from("categories")
    .update(payload, { count: "exact" })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("A category with this slug already exists.");
    }

    throw new Error(error.message);
  }

  if (count === 0) {
    throw new Error(
      "No category was updated. Check category ID and Supabase UPDATE permissions/RLS."
    );
  }

  return {
    id,
    ...category,
    ...payload,
    sortOrder: payload.sort_order,
    isActive: payload.is_active,
    featured: payload.is_featured,
    parentId: payload.parent_id,
    image: payload.image_path || DEFAULT_IMAGE,
  };
}

export async function deleteCategory(id) {
  requireSupabase();

  const { count: productCount, error: productError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if (productError) throw new Error(productError.message);

  if ((productCount || 0) > 0) {
    throw new Error(
      "This category has products. Move or reassign them before deleting."
    );
  }

  const { count: childCount, error: childError } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("parent_id", id);

  if (childError) throw new Error(childError.message);

  if ((childCount || 0) > 0) {
    throw new Error(
      "This category has child categories. Reassign them before deleting."
    );
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  return true;
}
