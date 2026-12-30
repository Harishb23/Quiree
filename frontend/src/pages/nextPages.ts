/** The pages within reach from each layout (see usePreload). The routes themselves are in App.tsx. */

export const fromPublic = [
  () => import('./marketing/HomePage'),
  () => import('./marketing/AboutPage'),
  () => import('./marketing/FeaturesPage'),
  () => import('./marketing/PricingPage'),
  () => import('./marketing/ContactPage'),
  () => import('../layouts/AuthLayout'),
  () => import('./auth/LoginPage'),
  () => import('./auth/RegisterPage'),
]

export const fromAuth = [
  () => import('./auth/LoginPage'),
  () => import('./auth/RegisterPage'),
  () => import('./auth/ForgotPasswordPage'),
]

export const fromPersonal = [
  () => import('./dashboard/OverviewPage'),
  () => import('./dashboard/MyProfilePage'),
  () => import('./dashboard/ModesPage'),
  () => import('./dashboard/ModeEditorPage'),
  () => import('./dashboard/TemplatesPage'),
  () => import('./dashboard/QrCodePage'),
  () => import('./dashboard/SubscriptionPage'),
  () => import('./dashboard/SettingsPage'),
]

export const fromBusiness = [
  () => import('./business/BusinessListPage'),
  () => import('./business/BusinessShell'),
  () => import('./business/BusinessDashboardPage'),
  () => import('./business/BusinessWizardPage'),
  () => import('./business/ProductsPage'),
  () => import('./business/ProductEditorPage'),
  () => import('./business/ServicesPage'),
  () => import('./business/OffersPage'),
  () => import('./business/GalleryPage'),
  () => import('./business/BusinessQrPage'),
  () => import('./business/BusinessAnalyticsPage'),
  () => import('./business/EnquiriesPage'),
  () => import('./business/ReviewsPage'),
  () => import('./business/BusinessSettingsPage'),
  () => import('./dashboard/TemplatesPage'),
  () => import('./dashboard/SubscriptionPage'),
]

/** The admin sections are one page. */
export const fromAdmin = [() => import('./admin/AdminPage')]
