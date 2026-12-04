# STROVYN Painting Co. — Client Handover & Operations Guide

**Clean Staging Branch:** `staging/parity-and-light-mode-clean`  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (Auth, Postgres, Storage), Resend, Gemini AI, Netlify.

> **Security Notice:** Never store passwords, API keys, or Supabase secret keys in documentation or Git repositories. Manage all credentials exclusively in your hosting dashboard and Supabase Project Settings.

---

## 1. Accessing the Business CMS (`/admin`)
- Open the website footer (**FOR STROVYN STAFF → Staff Portal → Sign In**), the mobile navigation drawer (**For Strovyn Staff → Staff Portal**), or navigate directly to `/admin`.
- Sign in with your invited STROVYN staff email and password.
- Use **Forgot Password** on the sign-in screen to request a recovery email, or **Change Password** in the admin header once signed in.
- **Role-Based Access Control (RBAC):**
  - **Editor:** Create and edit drafts, upload media, and submit items for review (`Projects`, `Insights`, `Testimonials`, `Careers`, `AI Content Studio`).
  - **Publisher:** Approve, publish, unpublish, and manage `Quote Requests`, `Job Applications`, `Customer Feedback`, `Media Library`, and `Featured Connections`.
  - **Admin:** Full access including `Staff & Onboarding` (`/admin/staff`) and `Public Liability Insurance` (`/admin/insurance`).

---

## 2. Managing Projects & Galleries (`/admin/projects` & `/admin/photos`)
1. Open **Projects** (`/admin/projects`) to create a new project (`/admin/projects/new`) or edit an existing case study (`/admin/projects/[id]`).
2. Use the inline **Media Manager** (or **Photos** `/admin/photos`) to upload project photographs (JPEG/PNG/WebP), assign a cover image, reorder gallery images, and pair **Before & After** transformation photos.
3. Set visibility to **Published** to sync the project to `/projects` and the homepage **Fresh Coats, Real Streets** showcase.

---

## 3. Publishing Insights & Articles (`/admin/insights` & `/admin/ai-studio`)
1. Open **Insights** (`/admin/insights`) to create a new technical article or generate a draft in **AI Content Studio** (`/admin/ai-studio`).
2. Edit rich-text content, category, excerpt, and cover image, then click **Save Draft**.
3. Use **Preview** (`/admin/insights/preview/[id]`) to inspect the private unpublished article before release.
4. Click **Submit for Review** → a Publisher or Admin clicks **Approve** and **Publish** (or schedules a future publish time). Published articles appear on `/insights` and the homepage **Notes on Paint, Prep & Craft** band.

---

## 4. Managing Careers & Job Applications (`/admin/careers` & `/admin/applications`)
1. Open **Careers** (`/admin/careers`) to create (`/admin/careers/new`), edit (`/admin/careers/[id]`), reorder, open/close, or publish/unpublish job listings displayed on `/careers`.
2. Open **Applications** (`/admin/applications`) to review candidate submissions, update recruitment statuses, record internal notes, and download attached CVs/resumes via private signed links.

---

## 5. Reviewing Customer Feedback & Publishing Testimonials (`/admin/feedback` & `/admin/testimonials`)
1. Open **Feedback** (`/admin/feedback`) to review customer ratings (`1★`–`5★`) submitted from `/feedback`. Use the **Star Rating** filter, status filter, and search box to triage entries.
2. When a feedback entry has publication consent, click **Promote to Testimonial Draft**. This creates an **unpublished** draft in `/admin/testimonials` without exposing private email addresses, and marks the feedback item **Already Promoted** to prevent duplicates.
3. Open **Testimonials** (`/admin/testimonials`) to verify consent, edit display details if needed, approve, feature on the homepage, and **Publish**.

---

## 6. Managing Featured Connections (`/admin/connections`)
1. Open **Featured Connections** (`/admin/connections`) (Admin/Publisher access).
2. Add or edit builders, suppliers, and industry partners, upload an optional square badge/logo, reorder display priority, and confirm partner approval before toggling **Published** to display on the homepage.

---

## 7. Managing Staff Access (`/admin/staff`)
1. Only **Admins** can access **Staff & Onboarding** (`/admin/staff`).
2. Enter the employee's full name, email address, and role (`Editor`, `Publisher`, or `Admin`) to send a single-use expiring activation link (`/admin/activate`).
3. Deactivate departed staff, resend or revoke pending invitations, and inspect the staff access audit log directly on `/admin/staff`.

---

## 8. Reviewing Incoming Enquiries (`/admin/quotes` & `/admin/insurance`)
- **Quote Requests (`/admin/quotes`):** Review leads from the homepage 3-step Quote Builder (`/#quote`), full `/contact` form, and STRO AI `Quote Brief`. Assign staff owners, set follow-up dates, update pipeline status (`New` → `Reviewed` → `Quoted` → `Won`/`Closed`), and download attached architectural plans.
- **Insurance Enquiries (`/admin/insurance`):** Review commercial/builder insurance verification requests and manage the Public Liability Certificate of Currency.

---

## 9. Reporting Technical Issues
When reporting an issue to your engineering/support contact, please include:
1. The exact URL path (e.g., `/visualiser`, `/admin/projects/[id]`) and device/browser (e.g., iPhone Safari, Desktop Chrome).
2. Whether **Light Mode** or **Dark Mode** was active.
3. A screenshot and the approximate Adelaide local time the error occurred.
4. Any error banner message displayed on screen (do not share passwords or secret keys).

---

## 10. Environment & Operations Checklist
Required environment variables in Netlify / hosting (never commit to Git):
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only — rotate immediately in Supabase Dashboard → API Keys if ever exposed)*
- `NEXT_PUBLIC_SITE_URL`
- `GEMINI_API_KEY` (or `STROVYN_AI_API_KEY`)
- `RESEND_API_KEY` & `RESEND_FROM_EMAIL`
- `CRON_SECRET`
