# 🚀 iMart Devices - Supabase Backend Setup Guide

This guide walks you through connecting your **Supabase** backend to replace all `localStorage` and `sessionStorage` with a scalable, persistent cloud database and storage system.

---

## 📋 1. Create your Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and log into your dashboard.
2. Click **New Project**, select your organization, give it a name (e.g. `iMart-Devices`), and set a secure database password.
3. Choose your closest region (e.g., `Europe (London)` or `West Africa` if available).

---

## 🗄️ 2. Run the SQL Migration Schema

1. In your Supabase project dashboard, navigate to the **SQL Editor** tab from the left sidebar.
2. Click **New Query**.
3. Open [`supabase/schema.sql`](file:///c:/Users/HP/Desktop/TWD-Devices/supabase/schema.sql) in this repository, copy all contents, and paste into the Supabase SQL Editor.
4. Click **Run** (or press `Ctrl+Enter`).

This will create:
- `products`: Complete device catalog with brand, model, storage options, condition, pricing, and live inventory status.
- `reviews`: Customer ratings, verified badges, moderation status (`pending`, `approved`, `rejected`), media attachments, and helpful votes.
- `review_helpful_votes`: Unique visitor voting tracking table.
- `swap_requests`: Incoming trade-in estimates and customer swap requests.
- `storage.buckets`: Public storage buckets for `product-images` and `review-media`.
- **Row-Level-Security (RLS)** policies for secure public reads, guest review submissions, and admin modifications.
- Initial seed data for products and verified customer reviews with photos and videos.

---

## 🔑 3. Copy API Keys to `.env`

1. In Supabase Dashboard, go to **Project Settings** > **API** (or **Data API**).
2. Copy:
   - **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public API Key** -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Update your `.env` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📦 What is Handled by Supabase Backend:

| Feature | Supabase Integration |
|---|---|
| **Device Catalog & Inventory** | Stored in `products` table. Real-time updates, price changes, and stock toggles are cloud-synced. |
| **Customer Reviews & Ratings** | Stored in `reviews` table. New guest reviews arrive as `pending` and are moderated in the Admin Portal. |
| **Review Helpful Votes** | Stored in `review_helpful_votes` & `reviews.helpful_count`. |
| **Device Swap Calculations** | Logged to `swap_requests` table directly from the Trade-in Estimator. |
| **Product & Review Media** | Uploaded directly to Supabase Storage buckets (`product-images`, `review-media`). |
| **Admin Access** | Supabase Auth sessions & PIN verification without reliance on `localStorage` / `sessionStorage`. |
