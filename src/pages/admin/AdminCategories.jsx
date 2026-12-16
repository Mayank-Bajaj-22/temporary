
import { useCallback, useEffect, useMemo, useState } from "react";
import { useProducts } from "../../context/ProductContext";

import {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
  buildCategoryTree,
  createSlug,
} from "../../services/categoryService";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  parentId: "",
  sortOrder: 0,
  featured: false,
  isActive: true,
  imagePath: "",
};

function getDescendantIds(categoryId, categories) {
  const descendants = new Set();

  function visit(parentId) {
    categories
      .filter((category) => String(category.parentId) === String(parentId))
      .forEach((child) => {
        descendants.add(String(child.id));
        visit(child.id);
      });
  }

  visit(categoryId);
  return descendants;
}

function getCategoryDepth(category, categories) {
  let depth = 0;
  let current = category;

  while (current?.parentId) {
    depth++;

    current = categories.find(
      (item) => String(item.id) === String(current.parentId)
    );

    if (depth > 3) break;
  }

  return depth;
}

function CategoryNode({
  category,
  depth = 0,
  onEdit,
  onAddChild,
  onToggle,
  onDelete,
}) {
  const [expanded, setExpanded] = useState(true);

  const hasChildren = category.children?.length > 0;
  const canHaveChildren = depth < 2;

  return (
    <div className="space-y-2">
      <article
        className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E8E0D5] bg-white p-4"
        style={{ marginLeft: `${depth * 20}px` }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#F6F2EC] text-sm"
            aria-label={expanded ? "Collapse category" : "Expand category"}
          >
            {hasChildren ? (expanded ? "−" : "+") : "·"}
          </button>

          {category.image_path && (
            <img
              src={category.image_path}
              alt={category.name}
              className="h-12 w-12 rounded-md border object-cover"
            />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium text-[#30271E]">
                {category.name}
              </h3>

              <span className="rounded bg-[#F3EBDD] px-2 py-0.5 text-xs text-[#76501F]">
                Level {depth + 1}
              </span>

              {!category.isActive && (
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                  Inactive
                </span>
              )}
            </div>

            <p className="mt-1 truncate text-sm text-gray-500">
              /{category.slug}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Order: {category.sortOrder}
              {category.featured ? " · Featured" : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {canHaveChildren && (
            <button
              type="button"
              onClick={() => onAddChild(category)}
              className="rounded border border-[#B69A63] px-3 py-1.5 text-sm text-[#76501F] hover:bg-[#F8F4ED]"
            >
              + Add child
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(category)}
            className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => onToggle(category)}
            className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            {category.isActive ? "Deactivate" : "Activate"}
          </button>

          <button
            type="button"
            onClick={() => onDelete(category)}
            className="rounded border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </article>

      {hasChildren && expanded && (
        <div className="space-y-2">
          {category.children.map((child) => (
            <CategoryNode
              key={child.id}
              category={child}
              depth={depth + 1}
              onEdit={onEdit}
              onAddChild={onAddChild}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminCategories() {
  const { refreshCategories } = useProducts();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const categoryTree = useMemo(
    () => buildCategoryTree(categories),
    [categories]
  );

  const parentOptions = useMemo(() => {
    const excluded = editingId
      ? getDescendantIds(editingId, categories)
      : new Set();

    return categories.filter((category) => {
      const depth = getCategoryDepth(category, categories);

      return (
        depth < 2 &&
        String(category.id) !== String(editingId) &&
        !excluded.has(String(category.id))
      );
    });
  }, [categories, editingId]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedFile(null);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" && !current.slug
        ? { slug: createSlug(value) }
        : {}),
    }));
  }

  function startCreate(parentId = "") {
    setEditingId(null);
    setSelectedFile(null);
    setForm({
      ...emptyForm,
      parentId: parentId || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEdit(category) {
    setEditingId(category.id);
    setSelectedFile(null);

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      parentId: category.parentId || "",
      sortOrder: category.sortOrder ?? 0,
      featured: Boolean(category.featured),
      isActive: Boolean(category.isActive),
      imagePath: category.image_path || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      let imagePath = form.imagePath;

      if (selectedFile) {
        imagePath = await uploadCategoryImage(selectedFile);
      }

      const payload = {
        ...form,
        slug: form.slug.trim() || createSlug(form.name),
        parentId: form.parentId || null,
        imagePath: imagePath || null,
      };

      if (editingId) {
        await updateCategory(editingId, payload);
        setSuccess("Category updated successfully.");
      } else {
        await createCategory(payload);
        setSuccess("Category created successfully.");
      }

      resetForm();

      await loadCategories();
      await refreshCategories();
    } catch (err) {
      setError(err.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteCategory(category.id);

      setSuccess(`"${category.name}" deleted successfully.`);

      if (String(editingId) === String(category.id)) {
        resetForm();
      }

      await loadCategories();
      await refreshCategories();
    } catch (err) {
      setError(err.message || "Could not delete category.");
    }
  }

  async function toggleActive(category) {
    setError("");
    setSuccess("");

    try {
      await updateCategory(category.id, {
        ...category,
        parentId: category.parentId,
        imagePath: category.image_path,
        isActive: !category.isActive,
      });

      setSuccess(
        category.isActive
          ? "Category hidden from storefront."
          : "Category made visible."
      );

      await loadCategories();
      await refreshCategories();
    } catch (err) {
      setError(err.message || "Could not update category.");
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif text-[#30271E]">
            Category Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage collections and their product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startCreate()}
          className="rounded bg-[#76501F] px-5 py-2.5 text-sm text-white hover:bg-[#604019]"
        >
          + New Category
        </button>
      </header>

      {error && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl space-y-5 rounded-lg border border-[#E8E0D5] bg-white p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#30271E]">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>

          {editingId && (
            <span className="text-xs text-gray-500">Editing existing record</span>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Category Name *
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded border p-2.5"
            placeholder="e.g. Serving Bowls"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Parent Category
          </label>

          <select
            name="parentId"
            value={form.parentId}
            onChange={handleChange}
            className="w-full rounded border bg-white p-2.5"
          >
            <option value="">No parent (Root category)</option>

            {parentOptions.map((category) => {
              const depth = getCategoryDepth(category, categories);

              return (
                <option key={category.id} value={category.id}>
                  {"— ".repeat(depth)}
                  {category.name}
                </option>
              );
            })}
          </select>

          <p className="mt-1 text-xs text-gray-500">
            Select Collections to create a collection, or select a collection
            to create a product category inside it.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Slug
          </label>

          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            className="w-full rounded border p-2.5"
            placeholder="serving-bowls"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full rounded border p-2.5"
            placeholder="Describe this category..."
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Category Image
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(event) =>
              setSelectedFile(event.target.files?.[0] || null)
            }
            className="w-full rounded border p-2"
          />

          {form.imagePath && (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={form.imagePath}
                alt="Current category"
                className="h-16 w-16 rounded border object-cover"
              />
              <span className="text-xs text-gray-500">
                Current category image
              </span>
            </div>
          )}

          {selectedFile && (
            <p className="mt-2 text-xs text-green-700">
              Selected: {selectedFile.name}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Sort Order
          </label>

          <input
            type="number"
            name="sortOrder"
            value={form.sortOrder}
            onChange={handleChange}
            className="w-full rounded border p-2.5"
          />
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
            />
            Featured category
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
            />
            Active / visible
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-[#76501F] px-5 py-2.5 text-white disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Create Category"}
          </button>

          <button
            type="button"
            onClick={resetForm}
            className="rounded border px-5 py-2.5"
          >
            {editingId ? "Cancel Edit" : "Clear Form"}
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#30271E]">
              Category Hierarchy
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Expand collections to manage their product categories.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {categories.length} categories
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Loading categories...</p>
        ) : categoryTree.length === 0 ? (
          <p className="rounded border p-5 text-sm text-gray-500">
            No categories found.
          </p>
        ) : (
          <div className="space-y-3">
            {categoryTree.map((category) => (
              <CategoryNode
                key={category.id}
                category={category}
                onEdit={startEdit}
                onAddChild={(parent) => startCreate(parent.id)}
                onToggle={toggleActive}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
