## Goal
Build a Shopify-grade admin panel with proper variants, orders, customers, categories, and a dashboard. Restructure the existing single-file `/admin` into a multi-section admin with sidebar nav.

## 1. Database schema (one migration)

New tables (RLS: admins manage all; customers see own data):

**Product variants**
- `product_options` — product_id, name (Size/Color), position
- `product_option_values` — option_id, value (S, Red), position
- `product_variants` — product_id, sku (unique), price, compare_at_price, stock, image_url, position, is_active
- `product_variant_options` — variant_id, option_value_id (links variant → its option values)

**Customers**
- `customers` — user_id (auth.users), email, full_name, phone, default_address_id
- `addresses` — customer_id, line1, line2, city, state, pincode, country, is_default

**Orders**
- `orders` — order_number (auto), customer_id, email, status (pending/paid/shipped/delivered/cancelled/refunded), fulfillment_status, subtotal, shipping, tax, total, currency, shipping_address (jsonb), billing_address (jsonb), notes, paid_at, shipped_at
- `order_items` — order_id, product_id, variant_id, name, sku, price, quantity, image_url

Helpers: trigger to auto-generate order_number, `updated_at` triggers.

Storage bucket `product-images` (create if missing) with admin write / public read.

## 2. Server functions (`src/lib/admin/*.functions.ts`)
All gated with `requireSupabaseAuth` + admin role check.

- `products.functions.ts` — listProducts, getProduct (with variants/options), upsertProduct, deleteProduct, duplicateProduct
- `variants.functions.ts` — saveVariants (bulk upsert from option matrix), updateStock
- `categories.functions.ts` — list/upsert/delete/reorder
- `orders.functions.ts` — listOrders (filters: status, search, date), getOrder, updateOrderStatus, addOrderNote
- `customers.functions.ts` — listCustomers, getCustomer (with orders)
- `dashboard.functions.ts` — revenue (today/7d/30d), order counts by status, top products, low-stock alerts

## 3. Admin UI structure

```text
src/routes/admin.tsx                    → layout: sidebar + <Outlet/>, auth+role gate
src/routes/admin/index.tsx              → Dashboard
src/routes/admin/products.tsx           → Product list (search, filters, bulk actions)
src/routes/admin/products.new.tsx       → Create product
src/routes/admin/products.$id.tsx       → Edit product (full Shopify-style editor)
src/routes/admin/orders.tsx             → Orders list
src/routes/admin/orders.$id.tsx         → Order detail (fulfill, refund, notes)
src/routes/admin/customers.tsx          → Customers list
src/routes/admin/customers.$id.tsx      → Customer detail + order history
src/routes/admin/categories.tsx         → Categories CRUD
```

Sidebar: Dashboard, Products, Orders, Customers, Categories, View store, Sign out. Collapsible on desktop, drawer on mobile.

## 4. Product editor (the key piece — Shopify-style)

Single page with sections:
- **Title & description** (rich-ish textarea with fabric / care fields)
- **Media** — drag-drop multi-upload, reorder, set as variant image
- **Pricing** — price, compare-at, cost (optional), tax toggle
- **Inventory** — track stock, SKU, stock count (when no variants)
- **Variants** — option editor:
  - Add option (Size / Color / Material)
  - Add values per option (chips)
  - Auto-generate variant matrix → table with editable price, stock, SKU, image per row
  - Toggle variant active/inactive
- **Organization** — category, tags, vendor
- **Status** — Active / Draft + flags (Featured, New arrival, Bestseller)
- **SEO** — slug (auto from name, editable), meta title, meta description

Save button uses one transactional server fn that upserts product + options + variants atomically.

## 5. Orders module

- List: order #, date, customer, total, payment status badge, fulfillment badge, search by # / email, status filter, date range
- Detail: line items with variant info, customer card, shipping/billing addresses, timeline (created → paid → shipped → delivered), action buttons (Mark paid, Mark shipped + tracking, Mark delivered, Cancel, Refund), private notes

## 6. Customers module

- List: name, email, # orders, total spent, last order date
- Detail: contact info, addresses, full order history, lifetime value

## 7. Dashboard

KPI cards (revenue today/7d/30d, orders today, AOV, conversion placeholder), recent orders table, top 5 products, low-stock alerts (variants with stock < 5), quick actions.

## 8. Cart/checkout adjustment (minimal)

Update cart to support `variant_id`. Add a simple `/checkout` page that creates an order via a server fn (guest checkout: email + shipping address, COD or "manual" payment for now — full Stripe wiring is out of scope here, can be added later).

## Approach

Because this is large, I'll ship in this order, verifying each before moving on:
1. Migration (schema + storage bucket + RLS)
2. Admin layout + auth gate + sidebar
3. Categories page (smallest, validates the pattern)
4. Products list + editor with variants
5. Orders list + detail
6. Customers list + detail
7. Dashboard
8. Cart variant support + minimal checkout that writes orders

I'll start with the migration. Once you approve it, I'll build the UI on top.

## Notes / out of scope (call out for later)
- Payment gateway integration (Razorpay/Stripe) — admin will support manually marking paid for now
- Email notifications (order confirmation etc.) — can add later via a server fn + Resend
- Discounts / coupons, gift cards, multi-currency, multi-location inventory — Shopify has these; not in this pass
- Bulk CSV import/export — can add after
