# STROVYN — Hostinger cutover runbook

Do not replace strovyn.com until the new application passes its private preview and the client authorizes the cutover. Keep the existing website and database backups intact. This is a full-stack Next.js application, not a static export.

## 1. Hosting preflight
- Verify the client plan has a spare Node.js application slot, Node 22 (or a tested supported runtime), sufficient memory/disk and cron capacity. No purchase or plan change without approval.
- Connect only the STROVYN repository and the reviewed hardening/hostinger-preflight commit. Use Next.js preset, npm, npm run build and the platform's supported Next.js start method. Do not deploy the Netlify-generated output or copy node_modules/.next from Windows.
- Configure a protected preview or temporary hostname; require access control, not just robots.txt, and use staging Supabase. Disable production notifications and scheduled jobs. Never use production credentials for a preview.
- Follow https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/ and https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/ .

## 2. Configuration
Set secret values only in the host's private environment configuration. Never commit them or include them in screenshots, shell logs or handover documents. Rebuild when NEXT_PUBLIC_* values change.
- NEXT_PUBLIC_SITE_URL: preview URL first, https://strovyn.com only at cutover.
- PRODUCTION_DEPLOYMENT: false for preview, true only for final production build. Do not set Netlify CONTEXT on Hostinger.
- PRODUCTION_SUPABASE_REF: qktgxxbmdvmpyipltamo in both environments.
- NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable key), SUPABASE_SERVICE_ROLE_KEY (server-only secret key): staging project euhgtzblwyogmqdldmni for preview; production project qktgxxbmdvmpyipltamo for launch. Do not enable ALLOW_STAGING_IN_PRODUCTION or ALLOW_PROD_IN_PREVIEW.
- NEXT_PUBLIC_PHONE_NUMBER, NEXT_PUBLIC_WHATSAPP_NUMBER: approved business contact.
- CRON_SECRET: independent strong random secret, minimum 24 chars; STROVYN_CRON_ENABLED=false during preview and cutover; enable only after exclusive scheduler ownership confirmed.
- RESEND_API_KEY, RESEND_FROM_EMAIL, ADMIN_EMAIL, NOTIFICATION_EMAIL, optional RECRUITMENT_EMAIL: configure verified sender and approved recipient; verify actual inbox receipt. Resend sandbox delivery is not production evidence.
- AI_API_KEY / GEMINI_API_KEY and AI_MODEL: verify the application-supported key and current model. Keep private. Limit quota and test fallback.
- ADMIN_SESSION_SECRET and STROVYN_ADMIN_KEY only for required legacy functionality; avoid using legacy shared credentials as primary staff authentication.
- NEXT_PUBLIC_GA_MEASUREMENT_ID only after client approval; production analytics only.
- Compare the provider environment inventory and code consumers; this list is not a substitute for validating each runtime feature.

## 3. Production database gate
Back up production DB and storage first; verify restoration procedures and migration history. The latest read-only comparison found four migrations missing in prod:
- 20261204010000_lead_pipeline_workflow
- 20261204020000_featured_connections
- 20261204020100_featured_connections_grants
- 20261205010000_community_spotlight_fields

Use the authorized production DB session and confirm the exact project ref. Inspect migration SQL, then supabase db push --dry-run; only after reviewing the planned changes, apply the missing migrations. Verify 31 public tables, grants/RLS, 15 RPCs and six storage buckets against the intended schema. Recheck row counts and backup. Do not copy staging users, submissions or QA records into production. Load only approved public business content. Configure production Auth Site URL and specific redirect allowlist; configure verified SMTP and branded invite/recovery templates.

## 4. Preview acceptance and authorized security tests
Run full CI (type check, lint, build, CMS, AI, visualiser, formatting and request limits). On a protected staging preview, use disposable identities, synthetic submissions, bounded non-destructive test inputs; never target unrelated sites or real customer data.
- Public routes and assets 200; valid submissions 201, invalid bodies 400, oversized bodies 413, restricted resources 401/403, missing resources 404, throttled requests 429. A correct security gate is not HTTP 200.
- Verify IDOR/RBAC across staff roles, session and token expiry/replay, login/logout, password reset, CSRF, stored/reflected XSS handling, injection rejection, server-only secrets, RLS and storage privacy. Verify no secrets in browser bundles or network responses.
- Check file size/type/signature validation, private retrieval, attachment headers and expiration policy. Document lack of malware scanning unless a tested scanner is integrated.
- Verify TLS, headers including CSP and admin no-store, light/dark, responsive viewports, accessibility, AI fallback/quota and prompt injection resistance. Check first and repeat loads using comparable mobile/desktop performance tests.
- No destructive requests, credential guessing or unbounded load tests. Record reproducible evidence, remediate and retest any findings. Do not claim a formal independent penetration test.

## 5. Scheduled jobs on Hostinger
See https://www.hostinger.com/support/how-to-run-cron-jobs-for-node-js-websites-at-hostinger/ .
Use Node 22 and the deployment environment file in the host's private config directory, with the actual absolute path shown in hPanel. Example pattern (replace USER and DOMAIN; verify command length and paths):
    /opt/alt/alt-nodejs22/root/bin/node --env-file=/home/USER/domains/DOMAIN/hbuilds/config/.env /home/USER/domains/DOMAIN/hbuilds/current/nodejs/scripts/hostinger-cron.mjs publish-scheduled
Schedule publish-scheduled and process-email-outbox every 5 minutes and cleanup-uploads hourly if supported. Cron uses UTC. Never put secrets in URL query parameters or command arguments. The script intentionally refuses non-canonical URLs and disabled environments. Verify the actual script path and the scheduler output after deployment. Keep old Netlify scheduled jobs disabled before enabling these jobs. Rotate the production cron secret if necessary to invalidate earlier schedulers. Check authorized runs, rejected unauthenticated runs and actual queue processes, not simply HTTP 200.

## 6. Domain cutover and rollback
- Save DNS zone records and existing website files/configuration/backups; preserve mail MX/TXT/SPF/DKIM and unrelated records. Record old values and old hosting recovery steps.
- Get client approval of the preview. Configure the new site's canonical strovyn.com and www redirect, production environment and HTTPS using Hostinger's actual assigned DNS settings. Do not reuse Netlify's A/CNAME values for Hostinger.
- Only then switch website routing/records as appropriate to the client's plan. Verify root/www HTTPS, redirects, forms/DB persistence, notifications, staff auth, cron, robots, sitemap and client acceptance. Submit sitemap via Search Console after public launch.
- If blocking functionality fails: disable new cron, restore previous routing/configuration and preserve newly received data for reconciliation. Do not delete the previous site or Netlify deployment until the client accepts, rollback window ends and backups are validated.

## Status
This runbook is preparation, not evidence of a successful Hostinger deployment. Hosting access/plan verification, production database migration, real mail receipt, live security/functional QA and DNS change remain explicit gates.
