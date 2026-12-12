
import { useCallback, useEffect, useState } from "react";
import { useProducts } from "../../context/ProductContext";

import {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
  featured: false,
  isActive: true,
};

export default function AdminCategories() {
  const { refreshCategories } = useProducts();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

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

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function startEdit(category) {
    setEditingId(category.id);

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      sortOrder: category.sortOrder ?? 0,
      featured: Boolean(category.featured),
      isActive: Boolean(category.isActive),
    });

    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await updateCategory(editingId, form);
        setSuccess("Category updated successfully.");
      } else {
        await createCategory(form);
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
      `Delete category "${category.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteCategory(category.id);
      setSuccess("Category deleted.");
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
        isActive: !category.isActive,
      });

      await loadCategories();
      await refreshCategories();
      setSuccess(
        category.isActive
          ? "Category hidden from storefront."
          : "Category made visible."
      );
    } catch (err) {
      setError(err.message || "Could not update category.");
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-serif">Category Management</h1>
        <p className="mt-2 text-sm text-gray-500">
          Create and manage the collections shown across your storefront.
        </p>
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
        className="max-w-2xl space-y-4 rounded border border-gray-200 p-5"
      >
        <h2 className="text-lg font-semibold">
          {editingId ? "Edit Category" : "Create Category"}
        </h2>

        <div>
          <label className="mb-1 block text-sm">Category Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded border p-2"
            placeholder="e.g. Handpainted Items"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">
            Slug (optional; generated from name if blank)
          </label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            className="w-full rounded border p-2"
            placeholder="handpainted-items"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full rounded border p-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">Sort Order</label>
          <input
            type="number"
            name="sortOrder"
            value={form.sortOrder}
            onChange={handleChange}
            className="w-full rounded border p-2"
          />
        </div>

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
          Active / visible on storefront
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-[#76501F] px-5 py-2 text-white disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Create Category"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded border px-5 py-2"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Existing Categories
        </h2>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories created yet.</p>
        ) : (
          <div className="space-y-3">
            {categories.map((category) => (
              <article
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded border p-4"
              >
                <div>
                  <h3 className="font-medium">{category.name}</h3>
                  <p className="text-sm text-gray-500">
                    /{category.slug}
                  </p>
                  <p className="text-xs text-gray-500">
                    Order: {category.sortOrder} ·{" "}
                    {category.isActive ? "Active" : "Inactive"}
                    {category.featured ? " · Featured" : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="rounded border px-3 py-1.5 text-sm"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleActive(category)}
                    className="rounded border px-3 py-1.5 text-sm"
                  >
                    {category.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
