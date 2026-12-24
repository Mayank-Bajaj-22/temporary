
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Upload,
  X,
  AlertCircle,
  Loader2,
  ImagePlus,
} from "lucide-react";

import { useProducts } from "../../context/ProductContext";
import { uploadProductImage } from "../../services/productService";
import Button from "../../components/ui/Button";

// Convert product name into URL-friendly slug
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const VALID_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

// Support both frontend and database category structures
const getParentId = (category) =>
  category?.parentId || category?.parent_id || null;

const isActiveCategory = (category) =>
  category.isActive !== false &&
  category.is_active !== false;

const INITIAL_FORM_DATA = {
  name: "",
  slug: "",
  categoryId: "",
  description: "",
  featured: false,
  isNewArrival: true,
  available: true,
};

export default function AdminProductNew() {
  const {
    categories,
    addProduct,
    products,
  } = useProducts();

  // Product form state
  const [formData, setFormData] = useState({
    ...INITIAL_FORM_DATA,
  });

  // Selected parent collection
  const [selectedCollectionId, setSelectedCollectionId] =
    useState("");

  // Image state
  const [selectedImages, setSelectedImages] = useState([]);

  // Form states
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] =
    useState(false);

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  const imageUrlsRef = useRef(new Set());

  // ==========================================
  // CATEGORY HIERARCHY
  // ==========================================

  // Get active categories only
  const activeCategories = categories.filter(isActiveCategory);

  // Find root category: Collections
  const rootCategory = activeCategories.find(
    (category) =>
      category.name?.trim().toLowerCase() === "collections" &&
      !getParentId(category)
  );

  // Get collections under root
  // Solid Wood, Hand Painted & Resin, Marble & Stone
  const collections = rootCategory
    ? activeCategories
        .filter(
          (category) =>
            getParentId(category) === rootCategory.id
        )
        .sort(
          (a, b) =>
            (a.sortOrder ?? a.sort_order ?? 0) -
            (b.sortOrder ?? b.sort_order ?? 0)
        )
    : [];

  // Get product categories under selected collection
  const productCategories = selectedCollectionId
    ? activeCategories
        .filter(
          (category) =>
            getParentId(category) === selectedCollectionId
        )
        .sort(
          (a, b) =>
            (a.sortOrder ?? a.sort_order ?? 0) -
            (b.sortOrder ?? b.sort_order ?? 0)
        )
    : [];

  // ==========================================
  // CLEANUP IMAGE PREVIEW URLS
  // ==========================================

  useEffect(() => {
    const imageUrls = imageUrlsRef.current;

    return () => {
      imageUrls.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      imageUrls.clear();
    };
  }, []);

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  // Handle collection change
  const handleCollectionChange = (e) => {
    const collectionId = e.target.value;

    setSelectedCollectionId(collectionId);

    // Reset product category when collection changes
    setFormData((prev) => ({
      ...prev,
      categoryId: "",
    }));

    setErrors((prev) => ({
      ...prev,
      collection: "",
      category: "",
    }));
  };

  // Handle product category change
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      categoryId,
    }));

    setErrors((prev) => ({
      ...prev,
      category: "",
    }));
  };

  // Product name and automatic slug generation
  const handleNameChange = (e) => {
    const newName = e.target.value;

    setFormData((prev) => ({
      ...prev,
      name: newName,
      slug: isSlugManuallyEdited
        ? prev.slug
        : slugify(newName),
    }));

    setErrors((prev) => ({
      ...prev,
      name: "",
      ...(!isSlugManuallyEdited ? { slug: "" } : {}),
    }));
  };

  // Manual slug editing
  const handleSlugChange = (e) => {
    setIsSlugManuallyEdited(true);

    setFormData((prev) => ({
      ...prev,
      slug: slugify(e.target.value),
    }));

    setErrors((prev) => ({
      ...prev,
      slug: "",
    }));
  };

  // Description change
  const handleDescriptionChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      description: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      description: "",
    }));
  };

  // ==========================================
  // IMAGE HANDLERS
  // ==========================================

  // Select multiple images
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    setGeneralError("");

    const validFiles = [];

    for (const file of files) {
      // Validate image format
      if (!VALID_TYPES.includes(file.type)) {
        setGeneralError(
          `${file.name}: Please select JPEG, PNG, WebP or AVIF images.`
        );

        continue;
      }

      // Validate image size
      if (file.size > MAX_FILE_SIZE) {
        setGeneralError(
          `${file.name}: Image must be smaller than 5 MB.`
        );

        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length) {
      const newImages = validFiles.map((file) => {
        const previewUrl = URL.createObjectURL(file);

        imageUrlsRef.current.add(previewUrl);

        return {
          file,
          previewUrl,
        };
      });

      setSelectedImages((prev) => [
        ...prev,
        ...newImages,
      ]);
    }

    // Allow selecting the same image again
    e.target.value = "";
  };

  // Remove selected image
  const removeImage = (index) => {
    const imageToRemove = selectedImages[index];

    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.previewUrl);

      imageUrlsRef.current.delete(
        imageToRemove.previewUrl
      );
    }

    setSelectedImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // ==========================================
  // FORM VALIDATION
  // ==========================================

  const validate = () => {
    const errs = {};

    // Collection validation
    if (!selectedCollectionId) {
      errs.collection = "Please select a collection";
    } else if (
      !collections.some(
        (collection) =>
          collection.id === selectedCollectionId
      )
    ) {
      errs.collection = "Please select a valid collection";
    }

    // Product category validation
    if (!formData.categoryId) {
      errs.category = "Please select a product category";
    } else if (
      !productCategories.some(
        (category) =>
          category.id === formData.categoryId
      )
    ) {
      errs.category =
        "Please select a valid product category";
    }

    // Product name validation
    if (!formData.name.trim()) {
      errs.name = "Product name is required";
    }

    // Slug validation
    if (!formData.slug.trim()) {
      errs.slug = "Slug is required";
    }

    // Description validation
    if (!formData.description.trim()) {
      errs.description = "Description is required";
    }

    // Duplicate slug validation
    const duplicate = products.some(
      (product) =>
        product.slug?.toLowerCase() ===
        formData.slug.trim().toLowerCase()
    );

    if (duplicate) {
      errs.slug = `Slug "/${formData.slug}" is already in use.`;
    }

    setErrors(errs);

    return Object.keys(errs).length === 0;
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    // Revoke preview URLs
    imageUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    imageUrlsRef.current.clear();

    // Reset all form fields
    setFormData({
      ...INITIAL_FORM_DATA,
    });

    setSelectedCollectionId("");
    setSelectedImages([]);
    setIsSlugManuallyEdited(false);
    setErrors({});
    setGeneralError("");
  };

  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setGeneralError("");

    if (!validate()) return;

    try {
      setSaving(true);

      // Find selected child category by UUID
      const matchedCategory = productCategories.find(
        (category) =>
          String(category.id) ===
          String(formData.categoryId)
      );

      if (!matchedCategory) {
        throw new Error(
          "Please select a valid product category."
        );
      }

      // Default image if no image is selected
      let imageUrls = [
        "/images/buddhahome/walnut-scalloped-serving-collection.png",
      ];

      // Upload selected images to Supabase Storage
      if (selectedImages.length > 0) {
        imageUrls = await Promise.all(
          selectedImages.map(({ file }) =>
            uploadProductImage(file)
          )
        );
      }

      // Prepare product payload
      const productPayload = {
        name: formData.name.trim(),

        slug: formData.slug.trim(),

        // Save leaf category, not parent collection
        category: matchedCategory.name,

        categorySlug: matchedCategory.slug,

        categoryId: matchedCategory.id,

        description: formData.description.trim(),

        images: imageUrls,

        featured: formData.featured,

        isNewArrival: formData.isNewArrival,

        available: formData.available,
      };

      // Save product to Supabase
      await addProduct(productPayload);

      // Reset form after successful creation
      resetForm();

      alert("Product successfully uploaded!");
    } catch (err) {
      console.error("Failed to save product:", err);

      setGeneralError(
        err.message || "Failed to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // REUSABLE STYLES
  // ==========================================

  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-[#29251F] mb-1";

  const getInputClass = (error) =>
    `w-full px-3.5 py-2.5 bg-[#F7F5F0] border rounded-sm text-sm text-[#29251F] focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
      error
        ? "border-rose-500 bg-rose-50/30"
        : "border-[#E8E3D9] focus:border-[#76501F]"
    }`;

  const errorClass = "text-xs text-rose-600 mt-1";

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* ================================ */}
      {/* PAGE HEADER */}
      {/* ================================ */}

      <div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#76501F] hover:text-[#281A10] transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" />

          <span>Back to Products</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-serif text-[#281A10]">
          Add New Portfolio Product
        </h1>

        <p className="text-xs sm:text-sm text-[#777166] mt-1">
          Create a new handcrafted piece in the
          BuddhaHome studio catalogue.
        </p>
      </div>

      {/* ================================ */}
      {/* GENERAL ERROR */}
      {/* ================================ */}

      {generalError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2.5">

          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />

          <div>
            <strong className="block font-semibold">
              Could not save product
            </strong>

            <p>{generalError}</p>
          </div>

        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* ================================ */}
        {/* CORE DETAILS */}
        {/* ================================ */}

        <div className="bg-white p-6 rounded-xl border border-[#E8E3D9] shadow-xs space-y-5">

          <h2 className="font-serif text-lg text-[#281A10] border-b border-[#E8E3D9] pb-3">
            Core Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">

            {/* ============================ */}
            {/* ROW 1 - LEFT */}
            {/* COLLECTION NAME */}
            {/* ============================ */}

            <div>
              <label
                htmlFor="collection"
                className={labelClass}
              >
                Collection Name{" "}
                <span className="text-rose-600">*</span>
              </label>

              <select
                id="collection"
                value={selectedCollectionId}
                onChange={handleCollectionChange}
                disabled={saving}
                className={getInputClass(
                  errors.collection
                )}
              >
                <option value="">
                  Select a collection
                </option>

                {collections.map((collection) => (
                  <option
                    key={collection.id}
                    value={collection.id}
                  >
                    {collection.name}
                  </option>
                ))}
              </select>

              {errors.collection ? (
                <p className={errorClass}>
                  {errors.collection}
                </p>
              ) : (
                <p className="text-[11px] text-[#777166] mt-1">
                  Select the main collection.
                </p>
              )}
            </div>

            {/* ============================ */}
            {/* ROW 1 - RIGHT */}
            {/* URL SLUG */}
            {/* ============================ */}

            <div>
              <label
                htmlFor="slug"
                className={labelClass}
              >
                URL Slug{" "}
                <span className="text-rose-600">*</span>
              </label>

              <input
                type="text"
                id="slug"
                value={formData.slug}
                onChange={handleSlugChange}
                placeholder="e.g. scalloped-teak-platter"
                disabled={saving}
                className={getInputClass(errors.slug)}
              />

              {errors.slug ? (
                <p className={errorClass}>
                  {errors.slug}
                </p>
              ) : (
                <p className="text-[11px] text-[#777166] mt-1 break-all">
                  Public URL: /products/
                  {formData.slug || "piece-slug"}
                </p>
              )}
            </div>

            {/* ============================ */}
            {/* ROW 2 - LEFT */}
            {/* PRODUCT CATEGORY */}
            {/* ============================ */}

            <div>
              <label
                htmlFor="category"
                className={labelClass}
              >
                Product Category{" "}
                <span className="text-rose-600">*</span>
              </label>

              <select
                id="category"
                value={formData.categoryId}
                onChange={handleCategoryChange}
                disabled={
                  !selectedCollectionId || saving
                }
                className={getInputClass(
                  errors.category
                )}
              >
                <option value="">
                  {!selectedCollectionId
                    ? "Select a collection first"
                    : productCategories.length === 0
                      ? "No categories available"
                      : "Select product category"}
                </option>

                {productCategories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              {errors.category ? (
                <p className={errorClass}>
                  {errors.category}
                </p>
              ) : (
                <p className="text-[11px] text-[#777166] mt-1">
                  Select a category within the collection.
                </p>
              )}
            </div>

            {/* ============================ */}
            {/* ROW 2 - RIGHT */}
            {/* PRODUCT NAME */}
            {/* ============================ */}

            <div>
              <label
                htmlFor="name"
                className={labelClass}
              >
                Product Name{" "}
                <span className="text-rose-600">*</span>
              </label>

              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g. Scalloped Teak Platter"
                disabled={saving}
                className={getInputClass(errors.name)}
              />

              {errors.name ? (
                <p className={errorClass}>
                  {errors.name}
                </p>
              ) : (
                <p className="text-[11px] text-[#777166] mt-1">
                  Enter the name of the handcrafted piece.
                </p>
              )}
            </div>

            {/* ============================ */}
            {/* ROW 3 - FULL WIDTH */}
            {/* DESCRIPTION */}
            {/* ============================ */}

            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className={labelClass}
              >
                Description{" "}
                <span className="text-rose-600">*</span>
              </label>

              <textarea
                id="description"
                rows={4}
                value={formData.description}
                onChange={handleDescriptionChange}
                placeholder="Describe the craftsmanship, tactile character, and story of this creation..."
                disabled={saving}
                className={getInputClass(
                  errors.description
                )}
              />

              {errors.description && (
                <p className={errorClass}>
                  {errors.description}
                </p>
              )}
            </div>

          </div>
        </div>

        {/* ================================ */}
        {/* PRODUCT IMAGERY */}
        {/* ================================ */}

        <div className="bg-white p-6 rounded-xl border border-[#E8E3D9] shadow-xs space-y-5">

          <div className="border-b border-[#E8E3D9] pb-3">

            <h2 className="font-serif text-lg text-[#281A10]">
              Product Imagery
            </h2>

            <p className="text-xs text-[#777166] mt-1">
              Add multiple product photos from
              different angles.
            </p>

          </div>

          {/* Image Previews */}

          {selectedImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">

              {selectedImages.map((image, index) => (
                <div
                  key={image.previewUrl}
                  className="relative group aspect-square rounded-xl overflow-hidden border border-[#E8E3D9] bg-[#F7F5F0]"
                >
                  <img
                    src={image.previewUrl}
                    alt={`Product preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    disabled={saving}
                    className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-[#281A10] text-white hover:bg-rose-600 transition-colors disabled:opacity-50"
                    aria-label={`Remove image ${index + 1}`}
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <span className="absolute bottom-2 left-2 text-[10px] font-semibold bg-white/90 text-[#281A10] px-2 py-1 rounded">
                    {index === 0
                      ? "Cover Image"
                      : `Image ${index + 1}`}
                  </span>

                </div>
              ))}

            </div>
          )}

          {/* Upload Input */}

          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-[#D8CEBB] rounded-xl bg-[#F7F5F0]/60">

            <div className="w-12 h-12 rounded-full bg-[#76501F]/10 flex items-center justify-center mb-3">

              <ImagePlus className="w-6 h-6 text-[#76501F]" />

            </div>

            <label
              htmlFor="imageInput"
              className={`inline-flex items-center gap-2 px-5 py-3 bg-[#281A10] hover:bg-[#76501F] text-white text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors ${
                saving
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              <Upload className="w-4 h-4" />

              Select Multiple Images
            </label>

            <input
              type="file"
              id="imageInput"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={handleImageChange}
              disabled={saving}
              className="hidden"
            />

            <p className="text-xs text-[#777166] mt-3">
              Select multiple photos at once or add
              more later.
            </p>

            <p className="text-[11px] text-[#777166] mt-1">
              JPEG, PNG, WebP, AVIF · Maximum 5 MB
              per image
            </p>

          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">

            <p className="text-xs text-[#76501F]">
              {selectedImages.length} image(s) selected
            </p>

            {selectedImages.length > 0 && (
              <p className="text-[11px] text-[#777166]">
                First image will be used as the cover.
              </p>
            )}

          </div>

        </div>

        {/* ================================ */}
        {/* VISIBILITY & BADGES */}
        {/* ================================ */}

        <div className="bg-white p-6 rounded-xl border border-[#E8E3D9] shadow-xs space-y-4">

          <h2 className="font-serif text-lg text-[#281A10] border-b border-[#E8E3D9] pb-3">
            Visibility & Badges
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Available */}

            <label className="flex items-center gap-3 p-3 bg-[#F7F5F0] rounded-lg border border-[#E8E3D9] cursor-pointer">

              <input
                type="checkbox"
                checked={formData.available}
                disabled={saving}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    available: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#76501F] rounded-xs"
              />

              <div>
                <span className="text-xs font-semibold text-[#29251F] block">
                  Available to Commission
                </span>

                <span className="text-[10px] text-[#777166]">
                  Visible in active studio catalogue
                </span>
              </div>

            </label>

            {/* Featured */}

            <label className="flex items-center gap-3 p-3 bg-[#F7F5F0] rounded-lg border border-[#E8E3D9] cursor-pointer">

              <input
                type="checkbox"
                checked={formData.featured}
                disabled={saving}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    featured: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#76501F] rounded-xs"
              />

              <div>
                <span className="text-xs font-semibold text-[#29251F] block">
                  Portfolio Highlight
                </span>

                <span className="text-[10px] text-[#777166]">
                  Display in featured sections
                </span>
              </div>

            </label>

            {/* New Arrival */}

            <label className="flex items-center gap-3 p-3 bg-[#F7F5F0] rounded-lg border border-[#E8E3D9] cursor-pointer">

              <input
                type="checkbox"
                checked={formData.isNewArrival}
                disabled={saving}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isNewArrival: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#76501F] rounded-xs"
              />

              <div>
                <span className="text-xs font-semibold text-[#29251F] block">
                  New Turning
                </span>

                <span className="text-[10px] text-[#777166]">
                  Display with 'New' banner
                </span>
              </div>

            </label>

          </div>
        </div>

        {/* ================================ */}
        {/* ACTION BUTTONS */}
        {/* ================================ */}

        <div className="flex items-center justify-end gap-3 pt-2">

          <Button
            to="/admin/products"
            variant="ghost"
            size="md"
            disabled={saving}
          >
            Cancel
          </Button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#281A10] text-[#F7F5F0] hover:bg-[#76501F] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />

                <span>
                  Uploading Images & Saving...
                </span>
              </>
            ) : (
              <span>
                Save Product to Portfolio
              </span>
            )}
          </button>

        </div>

      </form>
    </div>
  );
}
