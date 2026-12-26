
-- ====================================================================
-- BUDDHAHOME SUPABASE DATABASE SCHEMA & SECURITY POLICIES
-- ====================================================================
-- Purpose:
-- 1. Create database tables
-- 2. Configure hierarchical categories
-- 3. Configure product-category relationships
-- 4. Configure admin authorization
-- 5. Enable Row Level Security
-- 6. Configure storage bucket and policies
-- 7. Create indexes and automatic timestamps
--
-- Run in the NEW Supabase project's SQL Editor.
-- ====================================================================

BEGIN;

-- ====================================================================
-- 1. EXTENSIONS
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ====================================================================
-- 2. ADMIN USERS TABLE
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY
    REFERENCES auth.users(id)
    ON DELETE CASCADE,

  email TEXT NOT NULL UNIQUE,

  created_at TIMESTAMPTZ
    DEFAULT now() NOT NULL
);

ALTER TABLE public.admin_users
ENABLE ROW LEVEL SECURITY;


-- ====================================================================
-- 3. ADMIN AUTHORIZATION FUNCTION
-- ====================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT
    COALESCE(
      auth.role() = 'service_role',
      false
    )
    OR
    COALESCE(
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
      false
    )
    OR
    EXISTS (
      SELECT 1
      FROM public.admin_users
      WHERE id = auth.uid()
    );
$$;


-- ====================================================================
-- 4. CATEGORIES TABLE
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY
    DEFAULT gen_random_uuid(),

  name TEXT NOT NULL,

  slug TEXT NOT NULL UNIQUE,

  description TEXT,

  image_path TEXT,

  sort_order INTEGER
    DEFAULT 0 NOT NULL,

  created_at TIMESTAMPTZ
    DEFAULT now() NOT NULL,

  updated_at TIMESTAMPTZ
    DEFAULT now() NOT NULL,

  parent_id UUID
    REFERENCES public.categories(id)
    ON DELETE RESTRICT,

  is_featured BOOLEAN
    DEFAULT false NOT NULL,

  is_active BOOLEAN
    DEFAULT true NOT NULL
);


-- ====================================================================
-- 5. CATEGORY INDEXES
-- ====================================================================

CREATE INDEX IF NOT EXISTS idx_categories_slug
ON public.categories(slug);

CREATE INDEX IF NOT EXISTS idx_categories_sort_order
ON public.categories(sort_order);

CREATE INDEX IF NOT EXISTS idx_categories_parent_id
ON public.categories(parent_id);

CREATE INDEX IF NOT EXISTS idx_categories_active
ON public.categories(is_active);


-- ====================================================================
-- 6. PRODUCTS TABLE
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY
    DEFAULT gen_random_uuid(),

  name TEXT NOT NULL,

  slug TEXT NOT NULL UNIQUE,

  description TEXT,

  price NUMERIC(10, 2)
    DEFAULT 0
    CHECK (price >= 0),

  category_id UUID
    REFERENCES public.categories(id)
    ON DELETE SET NULL,

  category_name TEXT,

  category_slug TEXT,

  images TEXT[]
    DEFAULT '{}'::TEXT[] NOT NULL,

  details JSONB
    DEFAULT '{}'::JSONB NOT NULL,

  featured BOOLEAN
    DEFAULT false NOT NULL,

  is_new_arrival BOOLEAN
    DEFAULT false NOT NULL,

  available BOOLEAN
    DEFAULT true NOT NULL,

  created_at TIMESTAMPTZ
    DEFAULT now() NOT NULL,

  updated_at TIMESTAMPTZ
    DEFAULT now() NOT NULL
);


-- ====================================================================
-- 7. PRODUCT INDEXES
-- ====================================================================

CREATE INDEX IF NOT EXISTS idx_products_slug
ON public.products(slug);

CREATE INDEX IF NOT EXISTS idx_products_category_id
ON public.products(category_id);

CREATE INDEX IF NOT EXISTS idx_products_category_slug
ON public.products(category_slug);

CREATE INDEX IF NOT EXISTS idx_products_featured
ON public.products(featured);

CREATE INDEX IF NOT EXISTS idx_products_available
ON public.products(available);

CREATE INDEX IF NOT EXISTS idx_products_created_at
ON public.products(created_at DESC);


-- ====================================================================
-- 8. AUTOMATIC UPDATED_AT FUNCTION
-- ====================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- ====================================================================
-- 9. AUTOMATIC UPDATED_AT TRIGGERS
-- ====================================================================

DROP TRIGGER IF EXISTS
trigger_categories_updated_at
ON public.categories;

CREATE TRIGGER trigger_categories_updated_at
BEFORE UPDATE ON public.categories
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


DROP TRIGGER IF EXISTS
trigger_products_updated_at
ON public.products;

CREATE TRIGGER trigger_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ====================================================================
-- 10. ENABLE ROW LEVEL SECURITY
-- ====================================================================

ALTER TABLE public.admin_users
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.categories
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products
ENABLE ROW LEVEL SECURITY;


-- ====================================================================
-- 11. ADMIN USERS POLICIES
-- ====================================================================

DROP POLICY IF EXISTS
"Admins can view admin_users list"
ON public.admin_users;

CREATE POLICY "Admins can view admin_users list"
ON public.admin_users
FOR SELECT
TO authenticated
USING (
  public.is_admin()
);


-- ====================================================================
-- 12. CATEGORY POLICIES
-- ====================================================================

-- Public users can view categories.
-- Existing application behavior is preserved.

DROP POLICY IF EXISTS
"Public can view categories"
ON public.categories;

CREATE POLICY "Public can view categories"
ON public.categories
FOR SELECT
TO public
USING (true);


-- Only admins can insert categories.

DROP POLICY IF EXISTS
"Admins can insert categories"
ON public.categories;

CREATE POLICY "Admins can insert categories"
ON public.categories
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_admin()
);


-- Only admins can update categories.

DROP POLICY IF EXISTS
"Admins can update categories"
ON public.categories;

CREATE POLICY "Admins can update categories"
ON public.categories
FOR UPDATE
TO authenticated
USING (
  public.is_admin()
)
WITH CHECK (
  public.is_admin()
);


-- Only admins can delete categories.

DROP POLICY IF EXISTS
"Admins can delete categories"
ON public.categories;

CREATE POLICY "Admins can delete categories"
ON public.categories
FOR DELETE
TO authenticated
USING (
  public.is_admin()
);


-- ====================================================================
-- 13. PRODUCT POLICIES
-- ====================================================================

-- Public users can only view available products.
-- Admins can view all products.

DROP POLICY IF EXISTS
"Public can view available products"
ON public.products;

CREATE POLICY "Public can view available products"
ON public.products
FOR SELECT
TO public
USING (
  available = true
  OR public.is_admin()
);


-- Only admins can insert products.

DROP POLICY IF EXISTS
"Admins can insert products"
ON public.products;

CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_admin()
);


-- Only admins can update products.

DROP POLICY IF EXISTS
"Admins can update products"
ON public.products;

CREATE POLICY "Admins can update products"
ON public.products
FOR UPDATE
TO authenticated
USING (
  public.is_admin()
)
WITH CHECK (
  public.is_admin()
);


-- Only admins can delete products.

DROP POLICY IF EXISTS
"Admins can delete products"
ON public.products;

CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING (
  public.is_admin()
);


-- ====================================================================
-- 14. TABLE ACCESS PERMISSIONS
-- ====================================================================

GRANT USAGE ON SCHEMA public
TO anon, authenticated;

GRANT SELECT ON public.categories
TO anon, authenticated;

GRANT SELECT ON public.products
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.categories
TO authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.products
TO authenticated;

GRANT SELECT
ON public.admin_users
TO authenticated;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE
ON public.admin_users
FROM anon, authenticated;

GRANT EXECUTE
ON FUNCTION public.is_admin()
TO anon, authenticated, service_role;


-- ====================================================================
-- 15. STORAGE BUCKET CONFIGURATION
-- ====================================================================

-- Bucket name: product-images
-- Visibility: Public
-- Maximum file size: 5 MB
--
-- This bucket stores both product and category images.

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml'
  ]
)
ON CONFLICT (id)
DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml'
  ];


-- ====================================================================
-- 16. STORAGE POLICIES
-- ====================================================================

-- Public users can view product and category images.

DROP POLICY IF EXISTS
"Public can view product images"
ON storage.objects;

CREATE POLICY "Public can view product images"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'product-images'
);


-- Only admins can upload images.

DROP POLICY IF EXISTS
"Admins can upload product images"
ON storage.objects;

CREATE POLICY "Admins can upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND public.is_admin()
);


-- Only admins can update images.

DROP POLICY IF EXISTS
"Admins can update product images"
ON storage.objects;

CREATE POLICY "Admins can update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.is_admin()
)
WITH CHECK (
  bucket_id = 'product-images'
  AND public.is_admin()
);


-- Only admins can delete images.

DROP POLICY IF EXISTS
"Admins can delete product images"
ON storage.objects;

CREATE POLICY "Admins can delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.is_admin()
);


COMMIT;


-- ====================================================================
-- 17. ADMIN ACCOUNT SETUP INSTRUCTIONS
-- ====================================================================
--
-- STEP 1:
-- Go to Supabase Dashboard
-- Authentication > Users > Add User
--
-- STEP 2:
-- Create the administrator's authentication account.
--
-- STEP 3:
-- Authorize the user using the following SQL.
-- Replace the example email with the actual admin email.
--
-- INSERT INTO public.admin_users (id, email)
-- SELECT id, email
-- FROM auth.users
-- WHERE email = 'admin@buddhahome.in'
-- ON CONFLICT (id) DO NOTHING;
--
-- STEP 4:
-- Assign the secure admin role.
--
-- UPDATE auth.users
-- SET raw_app_meta_data =
--   COALESCE(raw_app_meta_data, '{}'::jsonb)
--   || '{"role": "admin"}'::jsonb
-- WHERE email = 'admin@buddhahome.in';
--
-- STEP 5:
-- Log out and log in again to refresh the JWT.
--
-- ====================================================================
-- END OF BUDDHAHOME DATABASE SCHEMA
-- ====================================================================
