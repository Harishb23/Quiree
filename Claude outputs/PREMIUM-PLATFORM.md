# Quireee Premium Digital Identity Platform — Implementation Report

This report covers the upgrade of the existing project. The work extends the ProLink .NET 8 solution and the React/Vite frontend; no new projects were created.

## 1. Features implemented

**Design system & templates**
- Added premium display fonts (Cormorant Garamond, Space Grotesk) alongside the existing purple/gold tokens.
- 13 new full-page templates. They are lazy-loaded, mobile-first and built with container queries, so thumbnails and previews render at their true width.
  - Free: Minimal Personal, Professional Profile, Basic Business (fixed call/WhatsApp dock), Social Media (link-in-bio), Simple Portfolio, Personal Contact Card (flip card with QR).
  - Pro: Executive Elite (black/gold, stats, timeline), Creator Studio, Creative Portfolio, Luxury Personal.
  - Business (storefronts): Business Signature, Restaurant Pro (photo hero, offers carousel + poster modal, sticky menu categories, WhatsApp ordering, reservation form, hours, map), Corporate Enterprise.
- The original 10 templates are kept and re-categorised.

**Marketplace**
- `/dashboard/templates` has the hero "Create Your Digital Identity", search, and 10 category filters with counts.
- Each card shows a live thumbnail with a mobile/desktop toggle, a Free/Premium badge, View Details, Live Preview and Use Template. Locked templates show "Unlock with Pro/Business".
- `/dashboard/templates/:key` is the details page: desktop/mobile preview, features, plan requirement and "Use This Template".
- Locked templates open the upgrade modal ("Unlock Your Premium Digital Identity"). They never show an error page.

**Customization**
- Appearance editor per profile mode: primary/secondary colour, font, button style, radius, section visibility, cover/background upload and video.
- Profile data is stored once and shared by every template.
- Premium settings are enforced server-side. They are hidden from visitors if the owner's plan lapses.

**Subscriptions**
- Plans live in the DB: Free, Pro monthly/yearly, Business monthly/yearly. Admins can edit prices, features, highlights and promo prices.
- Monthly/yearly toggle; upgrade (prorated credit, starts now); renewal (stacked); downgrade (scheduled after the current period); cancel (access until period end).
- 3-day grace period, renewal reminder e-mails, expiry job, payment history and printable receipts (`QR-yyyy-xxxxxxxx`).
- Statuses: Free, Pending, Active, Expired, Cancelled, Payment Failed, Suspended.
- One backend entitlement service (`SubscriptionService.GetEntitlementsAsync` + `PlanFeatures`/`TemplateAccess`). The frontend reads entitlements from `useSubscription` / `lib/entitlements.ts` only.

**QR & sharing**
- The permanent URL is unchanged.
- PNG/SVG download and print, plus WhatsApp share and copy link.
- Premium QR designer (colours, logo) behind `premium_qr`.

**Public profile**
- SEO/OG meta tags, mode tabs, empty sections hidden.
- Privacy-friendly analytics events: views, direct opens, contact/vCard/social clicks and shares.
  - Bots and the owner's own visits are skipped.
  - Views are de-duplicated per visitor per day.

**Dashboard**
- Quick actions, active template, renewal date, subscription status.
- Real analytics (views, direct opens, contact clicks, channels, trend). The detailed series needs Pro.

**Admin panel** (`/dashboard/admin`, Admin role only)
- Overview analytics from real data.
- Templates: create/edit/archive/restore/reorder/preview image, with usage counts.
- Plans: price and feature editing.
- Subscriptions: filters, suspend/reactivate with a mandatory reason.
- Payments, users and audit log.

## 2. Files

Backend (`backend/src`):
- Domain enums/entities: Billing, Templates, ProfileMode, Business, new ProfileAnalytics.
- EF configurations, AppDbContext, SeedData and Repositories, plus a new AdminRepository.
- Application:
  - Options, new PlanFeatures/TemplateAccess, DTOs (new PlatformDtos) and new AppearanceMapper.
  - Rewritten SubscriptionService and TemplateService.
  - ProfileModeService, PublicProfileService, BusinessProfileService, new ProfileAnalyticsService and new AdminService.
- API: OwnerControllers, PublicControllers, BusinessControllers, new AdminControllers.
- Tests: new `tests/ProLink.Tests/Api/PremiumPlatformTests.cs`; SubscriptionApiTests updated.

Frontend (`frontend/src`):
- New:
  - `templates/kit/*` and 10 personal template folders; `templates/business/*` (3 storefronts).
  - `components/templates/*`, `components/subscription/*`, `components/analytics/*`, `components/qr/PremiumQrDesigner*`, `components/business/storefront/StorefrontRenderer.tsx`.
  - `pages/admin/*`, `pages/dashboard/TemplateDetailsPage*`.
  - `hooks/useSubscription.ts`, `hooks/useTemplateWorkspace.ts`, `lib/entitlements.ts`, `content/templateSamples.ts`, `types/admin.ts`.
  - New tests.
- Modified: registry, TemplateRenderer, PublicProfilePage, PublicBusinessPage, TemplatesPage, SubscriptionPage, OverviewPage, QrCodePage, ModePreviewModal, DashboardLayout, App routes, marketing PlanGrid, api types/endpoints, index.html.

`git status` in the project shows the exact list.

## 3. Database migration (must be generated locally)

The NuGet feed wasn't reachable from the build environment, so **no migration file was generated**. Run these from `backend/`:

```bash
dotnet ef migrations add AddPremiumPlatform -p src/ProLink.Infrastructure -s src/ProLink.Api
dotnet ef migrations script --idempotent -p src/ProLink.Infrastructure -s src/ProLink.Api -o ../deploy/migrations.sql
```

The migration adds the following:
- New columns on SubscriptionPlans, Subscriptions, Payments, ProfileTemplates, ProfileModes (`AppearanceJson`) and Businesses (`TemplateKey`).
- New tables PaymentWebhookEvents (unique EventId), AdminAuditLogs and ProfileAnalyticsEvents.
- New indexes.
- Seed rows: templates 11–23, updated plans 1–3 and new plans 4–5.

Review the generated migration before applying it. Existing rows are kept, and no existing table is duplicated.

## 4. API endpoints

New:
- `GET api/templates/{idOrKey}` — anonymous.
- `PUT api/modes/{id}/appearance` and `POST api/modes/{id}/media?kind=cover|background`.
- `PUT api/businesses/{businessId}/template`.
- `GET api/analytics/profile?days=` and `POST api/public/{slug}/events` (always 204).
- Subscription: `GET api/subscription/quote/{planId}`, `POST api/subscription/orders/{orderId}/failed`, `POST api/subscription/cancel`.
- Admin, under `api/admin`:
  - `templates` (GET/POST), `templates/{id}` (PUT/DELETE), `templates/{id}/restore`, `templates/order`, `templates/{id}/preview`.
  - `plans` (GET/POST), `plans/{id}` (PUT), `plans/features`.
  - `users`, `subscriptions`, `subscriptions/{id}/suspend`, `subscriptions/{id}/reactivate`.
  - `payments`, `analytics`, `audit`.

Modified:
- Template list: tier and lock data, cached privately for 60 s.
- Subscription status/plans/payments return the richer DTOs.
- Order creation and verify are rate-limited, and the webhook passes `X-Razorpay-Event-Id`.

## 5. Razorpay status

- Amounts always come from the server-side plan (`ChargeInPaise`). The created order's amount and currency are checked against it.
- Verify checks the HMAC signature, then fetches the payment and checks status, amount and currency.
- The webhook checks the signature. It is idempotent by event id (or a payload hash), checks amount and currency, and records the outcome.
- The frontend callback never activates a plan on its own. A closed or failed checkout is marked Payment Failed. Ownership is checked on every order.
- The secret key stays server-side only.
- **Configure** the webhook in the Razorpay dashboard: `https://<api-host>/api/subscription/webhook` with events `payment.captured`, `order.paid` and `payment.failed`, and set `Razorpay:WebhookSecret`.
- Payments are one-off orders per period. Auto-debit through the Razorpay Subscriptions API is **not** implemented; renewals are user-initiated with reminder e-mails.

## 6. Tests executed (actual results)

| Check | Result |
|---|---|
| Frontend `npx vitest run` | **23 files, 221 tests passed** (baseline before the work: 19 files / 171 tests) |
| Frontend `npx tsc -b` | clean |
| Frontend `npx eslint src` | 0 errors, 25 warnings (react-refresh, mostly pre-existing) |
| Frontend `npm run build` | success |
| Visual check (Playwright, 390 px & 1360 px) | all 13 new templates, marketplace, details, subscription, dashboard, admin — no horizontal overflow, no page errors |
| Backend Domain + Application | compiled with the Roslyn compiler against reference assemblies: OK |
| Backend API controllers | compiled: OK apart from the expected missing SqlClient package reference (environment only) |
| Backend Infrastructure, `dotnet build`, `dotnet test` (incl. new PremiumPlatformTests) | **NOT run**, because NuGet packages couldn't be restored here |

Run locally: `cd backend && dotnet build && dotnet test`.

## 7. Remaining issues / not done

1. The EF migration and snapshot are not generated (see §3), and the backend build and tests are not executed. Fix any compile issues they surface before deploying.
2. `Subscription:UnlockAllFeatures` is still `true` in `appsettings.json`. While it's on, everything is free and purchases are blocked. Set it to `false` to launch paid plans.
3. The seeded Pro price stays at ₹199/month, the existing live price. Change it to ₹299 in Admin → Plans; no redeploy is needed.
4. Corporate Enterprise has no public employee directory, because there is no public team model yet.
5. "QR scans" for personal profiles are counted as direct opens without a referrer, which is an approximation and is labelled as such.
6. The customization panel covers personal profile modes. Business storefronts use the business brand colour and logo.
7. Plan prices are stored as integer paise; the admin API accepts rupees with two decimals.

## 8. Deployment

1. `cd backend && dotnet build && dotnet test`
2. Generate the migration and the idempotent script (§3), then apply `deploy/migrations.sql` to the database.
3. Set the config: `Razorpay:KeyId/KeySecret/WebhookSecret`, `Subscription:UnlockAllFeatures=false` (when ready), and optionally `Subscription:GracePeriodDays` (3) and `RenewalReminderDays` (5).
4. Give your account the `Admin` role to reach `/dashboard/admin`.
5. `cd frontend && npm ci && npm run build` and deploy `dist/` as before.
6. Add the Razorpay webhook (§5), then test one order end-to-end in Razorpay test mode.
