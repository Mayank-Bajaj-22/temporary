INSERT INTO public.products (
    id,
    name,
    slug,
    description,
    price,
    category_id,
    category_name,
    category_slug,
    images,
    details,
    featured,
    is_new_arrival,
    available,
    created_at,
    updated_at
  )
  SELECT
    id,
    name,
    slug,
    description,
    price,
    category_id,
    category_name,
    category_slug,
    images,
    details,
    featured,
    is_new_arrival,
    available,
    created_at,
    updated_at
  FROM jsonb_populate_recordset(
    NULL::public.products, '[{"id": "f7f063b6-33de-4cbd-81af-e87e6a0127cd", "name": "Botanical Black-Banded Wooden Bowl", "slug": "botanical-black-banded-wooden-bowl", "price": 0.00, "images": ["https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797438424799-Botanical_Black-Banded_Wooden_Bowl.png"], "details": {}, "featured": false, "available": true, "created_at": "2026-12-16T16:29:00.941943+00:00", "updated_at": "2026-12-16T16:29:00.941943+00:00", "category_id": "80e71350-4f3c-480d-bec6-a31748ca058b", "description": "serving wooden bowl hand painted", "category_name": "Serving Bowls", "category_slug": "serving-bowls", "is_new_arrival": true}, {"id": "c51d6904-c176-4269-8035-b643784019ba", "name": "Botanical Ceramic Canister with Wooden Lid", "slug": "botanical-ceramic-canister-with-wooden-lid", "price": 0.00, "images": ["https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797438799083-Botanical_Pattern_Jar_with_Wooden_Lid.png", "https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797438799084-Botanical_Wooden_Bowl_and_Lid.png"], "details": {}, "featured": false, "available": true, "created_at": "2026-12-16T16:35:18.558137+00:00", "updated_at": "2026-12-16T16:35:18.558137+00:00", "category_id": "5fdf2e5d-6bf6-4381-98e2-bf00644b3f03", "description": "botanical ceramic canister with wooden lid", "category_name": "Cookbook Stands", "category_slug": "hand-painted-resin-cookbook-stands", "is_new_arrival": true}, {"id": "bc417185-08af-4fb6-b599-6d0f6fdf5dba", "name": "Carved Stone Paddle Board", "slug": "carved-stone-paddle-board", "price": 0.00, "images": ["https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797442932114-Carved_Stone_Paddle_Board.png"], "details": {}, "featured": false, "available": true, "created_at": "2026-12-16T17:42:17.286086+00:00", "updated_at": "2026-12-16T17:42:17.286086+00:00", "category_id": "e387d10b-63fa-4aa2-838b-af9a28445cb1", "description": "marble and stone serving board", "category_name": "Platters & Serveware", "category_slug": "marble-stone-platters-serveware", "is_new_arrival": true}, {"id": "b610c450-eb85-4a9e-b822-61edacf01923", "name": "Rustic Carved Wooden Spoon with Geometric Handle", "slug": "rustic-carved-wooden-spoon-with-geometric-handle", "price": 0.00, "images": ["https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797443044402-Rustic_Carved_Wooden_Spoon_with_Geometric_Handle.png"], "details": {}, "featured": true, "available": true, "created_at": "2026-12-16T17:44:08.380108+00:00", "updated_at": "2026-12-16T17:44:08.380108+00:00", "category_id": "8e650173-5d78-49fd-bc68-77ce938e52a2", "description": "Rustic Carved Wooden Spoon with Geometric Handle", "category_name": "Kitchen Roll Holders", "category_slug": "solid-wood-kitchen-roll-holders", "is_new_arrival": false}, {"id": "74799711-1823-4bc6-a447-4677afe8e4e3", "name": "Scalloped Wooden Bowl with Geometric Glaze", "slug": "scalloped-wooden-bowl-with-geometric-glaze", "price": 0.00, "images": ["https://eyssjfwhhthvlrbjludk.supabase.co/storage/v1/object/public/product-images/products/1797443207706-Scalloped_Wooden_Bowl_with_Navy_Checkerboard_Glaze.png"], "details": {}, "featured": true, "available": true, "created_at": "2026-12-16T17:46:52.865013+00:00", "updated_at": "2026-12-16T17:46:52.865013+00:00", "category_id": "78e031e7-c28c-4ff1-97e1-8697932cadee", "description": "Scalloped Wooden Bowl with Geometric Glaze", "category_name": "Serving Bowls", "category_slug": "hand-painted-resin-serving-bowls", "is_new_arrival": false}]'::jsonb);