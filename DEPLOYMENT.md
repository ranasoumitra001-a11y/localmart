# LocalMart Deployment Guide

This guide covers the deployment of the LocalMart platform to Vercel (Frontend/API) and Supabase (Database/Auth/Storage).

## 1. Supabase Setup (Backend)

1. Create a new project on [Supabase](https://supabase.com).
2. Go to **SQL Editor** in the Supabase Dashboard.
3. Execute the SQL files from the `supabase/migrations/` folder in this order:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
   - `003_functions.sql`
   - `004_seed.sql` (Optional: Adds initial categories and test users)
   - `005_storage.sql` (Sets up the public bucket for images)
4. Go to **Authentication > URL Configuration** and add your production Vercel URL to the Site URL and Redirect URLs.
5. Go to **Project Settings > API** and copy your `Project URL` and `anon public` key.
6. Under **Project Settings > API**, also copy the `service_role` secret (for admin webhooks).

## 2. Razorpay Setup (Payments)

1. Create an account on [Razorpay](https://razorpay.com).
2. Go to **Settings > API Keys** and generate a new key pair (Test mode for development, Live mode for production).
3. Set up a Webhook in Razorpay pointing to: `https://your-domain.com/api/payments/webhook`
4. Select the events: `payment.captured`, `payment.failed`, `refund.processed`.
5. Create a Webhook Secret and keep it handy.

## 3. Google Maps Setup (Location)

1. Go to the [Google Cloud Console](https://console.cloud.google.com).
2. Create a new project and enable the **Maps JavaScript API** and **Places API**.
3. Generate an API key.
4. Restrict the API key to your production domain for security.

## 4. Vercel Deployment (Frontend)

1. Push your code to a GitHub repository.
2. Log in to [Vercel](https://vercel.com) and create a new project.
3. Import your GitHub repository.
4. The framework preset should automatically detect `Next.js`.
5. Add the following Environment Variables in the Vercel dashboard:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Site config
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

6. Click **Deploy**. Vercel will build and deploy your application.
7. The `vercel.json` is configured to deploy to the `bom1` (Mumbai, India) region to minimize latency since the target audience is in India.

## 5. Post-Deployment Verification

1. **Auth Test**: Try registering a new customer account.
2. **Database Test**: Check if categories loaded on the homepage.
3. **Storage Test**: Register a seller account and try uploading a product with an image.
4. **Payments Test**: Add a product to the cart and complete a test checkout (using Razorpay test cards).

---
*Built with Next.js 15, Tailwind CSS v4, and Supabase.*
