import { api } from './client'
import type {
  AccountType,
  AuthResponse,
  CreateOrderResponse,
  CurrentUser,
  DashboardOverview,
  EnquiryRequest,
  ModeDetail,
  ModeSummary,
  ModeUpsertRequest,
  PaymentRecord,
  Plan,
  Profile,
  PublicProfile,
  PublicSettings,
  QrCodeInfo,
  RegisterRequest,
  SubscriptionStatusInfo,
  TemplateInfo,
  UpdateProfileRequest,
  UsernameAvailability,
  VerifyPaymentRequest,
  CheckoutQuote,
  ModeAppearance,
  ProfileAnalytics,
  ProfileEventType,
} from '../types/api'
import type {
  AdminAnalytics,
  AdminPayment,
  AdminPlan,
  AdminPlanRequest,
  AdminSubscription,
  AdminTemplate,
  AdminTemplateRequest,
  AdminUser,
  AuditLogEntry,
  FeatureOption,
  Paged,
} from '../types/admin'

const data = <T>(p: Promise<{ data: T }>) => p.then((r) => r.data)

export const authApi = {
  register: (body: RegisterRequest) => data(api.post<AuthResponse>('/auth/register', body)),
  login: (email: string, password: string) => data(api.post<AuthResponse>('/auth/login', { email, password })),
  /** accountType is only used if this Google sign-in creates a new account. */
  google: (idToken: string, accountType?: AccountType) => data(api.post<AuthResponse>('/auth/google', { idToken, accountType })),
  forgotPassword: (email: string) => data(api.post<{ message: string }>('/auth/forgot-password', { email })),
  resetPassword: (email: string, token: string, newPassword: string) =>
    data(api.post<{ message: string }>('/auth/reset-password', { email, token, newPassword })),
  me: () => data(api.get<CurrentUser>('/auth/me')),
  changePassword: (currentPassword: string | null, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
  logout: () => api.post('/auth/logout'),
  usernameAvailable: (username: string) =>
    data(api.get<UsernameAvailability>('/auth/username-available', { params: { username } })),
}

export const profileApi = {
  get: () => data(api.get<Profile>('/profile')),
  update: (body: UpdateProfileRequest) => data(api.put<Profile>('/profile', body)),
  uploadPhoto: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return data(api.post<Profile>('/profile/photo', form))
  },
  removePhoto: () => data(api.delete<Profile>('/profile/photo')),
}

export const modesApi = {
  list: () => data(api.get<ModeSummary[]>('/modes')),
  get: (id: string) => data(api.get<ModeDetail>(`/modes/${id}`)),
  create: (body: ModeUpsertRequest) => data(api.post<ModeDetail>('/modes', body)),
  update: (id: string, body: ModeUpsertRequest) => data(api.put<ModeDetail>(`/modes/${id}`, body)),
  remove: (id: string) => api.delete(`/modes/${id}`),
  setPublished: (id: string, isPublished: boolean) =>
    data(api.patch<ModeSummary>(`/modes/${id}/publish`, { isPublished })),
  setDefault: (id: string) => data(api.post<ModeSummary[]>(`/modes/${id}/default`)),
  assignTemplate: (id: string, templateId: number) =>
    data(api.put<ModeSummary>(`/modes/${id}/template`, { templateId })),
  preview: (id: string) => data(api.get<PublicProfile>(`/modes/${id}/preview`)),
  updateAppearance: (id: string, appearance: ModeAppearance) =>
    data(api.put<ModeDetail>(`/modes/${id}/appearance`, { appearance })),
  uploadMedia: (id: string, kind: 'cover' | 'background', file: File) => {
    const form = new FormData()
    form.append('file', file)
    return data(api.post<{ url: string }>(`/modes/${id}/media`, form, { params: { kind } }))
  },
}

export const templatesApi = {
  list: () => data(api.get<TemplateInfo[]>('/templates')),
  get: (idOrKey: string | number) => data(api.get<TemplateInfo>(`/templates/${encodeURIComponent(String(idOrKey))}`)),
  /** Business storefront templates (Business plan). Pass null to go back to the built-in theme. */
  assignToBusiness: (businessId: string, templateId: number | null) =>
    data(api.put<{ templateKey: string | null }>(`/businesses/${businessId}/template`, { templateId })),
}

export const analyticsApi = {
  profile: (days = 30) => data(api.get<ProfileAnalytics>('/analytics/profile', { params: { days } })),
}

export const qrApi = {
  info: () => data(api.get<QrCodeInfo>('/qr')),
  png: (size = 600) => data(api.get<Blob>('/qr/png', { params: { size }, responseType: 'blob' })),
  svg: () => data(api.get<Blob>('/qr/svg', { responseType: 'blob' })),
}

export const publicApi = {
  get: (slug: string) => data(api.get<PublicProfile>(`/public/${encodeURIComponent(slug)}`)),
  vcardUrl: (slug: string, modeId?: string) =>
    `${api.defaults.baseURL}/public/${encodeURIComponent(slug)}/vcard${modeId ? `?modeId=${modeId}` : ''}`,
  manifestUrl: (slug: string) => `${api.defaults.baseURL}/public/${encodeURIComponent(slug)}/manifest.webmanifest`,
  qrManifestUrl: (slug: string) => `${api.defaults.baseURL}/public/${encodeURIComponent(slug)}/qr-manifest.webmanifest`,
  qrUrl: (slug: string) => `${api.defaults.baseURL}/public/${encodeURIComponent(slug)}/qr.png`,
  /** Fire-and-forget visitor analytics; never affects the viewer. */
  track: (slug: string, type: ProfileEventType, extra?: { modeId?: string; detail?: string; direct?: boolean }) => {
    api.post(`/public/${encodeURIComponent(slug)}/events`, { type, ...extra }).catch(() => {})
  },
}

export const subscriptionApi = {
  plans: () => data(api.get<Plan[]>('/subscription/plans')),
  status: () => data(api.get<SubscriptionStatusInfo>('/subscription')),
  createOrder: (planId: number) => data(api.post<CreateOrderResponse>('/subscription/orders', { planId })),
  verify: (body: VerifyPaymentRequest) => data(api.post<SubscriptionStatusInfo>('/subscription/verify', body)),
  payments: () => data(api.get<PaymentRecord[]>('/subscription/payments')),
  quote: (planId: number) => data(api.get<CheckoutQuote>(`/subscription/quote/${planId}`)),
  cancel: (reason?: string) => data(api.post<SubscriptionStatusInfo>('/subscription/cancel', { reason: reason || null })),
  /** Records a closed/failed checkout (marks the open order failed; never activates anything). */
  checkoutFailed: (orderId: string, reason?: string) =>
    api.post(`/subscription/orders/${encodeURIComponent(orderId)}/failed`, { reason: reason ?? null }).catch(() => {}),
}

export const adminApi = {
  analytics: () => data(api.get<AdminAnalytics>('/admin/analytics')),
  templates: () => data(api.get<AdminTemplate[]>('/admin/templates')),
  createTemplate: (body: AdminTemplateRequest) => data(api.post<AdminTemplate>('/admin/templates', body)),
  updateTemplate: (id: number, body: AdminTemplateRequest) => data(api.put<AdminTemplate>(`/admin/templates/${id}`, body)),
  archiveTemplate: (id: number) => data(api.delete<AdminTemplate>(`/admin/templates/${id}`)),
  restoreTemplate: (id: number) => data(api.post<AdminTemplate>(`/admin/templates/${id}/restore`)),
  reorderTemplates: (templateIds: number[]) => api.put('/admin/templates/order', { templateIds }),
  uploadTemplatePreview: (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return data(api.post<AdminTemplate>(`/admin/templates/${id}/preview`, form))
  },
  plans: () => data(api.get<AdminPlan[]>('/admin/plans')),
  features: () => data(api.get<FeatureOption[]>('/admin/plans/features')),
  createPlan: (body: AdminPlanRequest) => data(api.post<AdminPlan>('/admin/plans', body)),
  updatePlan: (id: number, body: AdminPlanRequest) => data(api.put<AdminPlan>(`/admin/plans/${id}`, body)),
  users: (params: { search?: string; page?: number; pageSize?: number }) => data(api.get<Paged<AdminUser>>('/admin/users', { params })),
  subscriptions: (params: { status?: string; view?: string; search?: string; page?: number; pageSize?: number }) =>
    data(api.get<Paged<AdminSubscription>>('/admin/subscriptions', { params })),
  suspend: (id: string, reason: string) => data(api.post<AdminSubscription>(`/admin/subscriptions/${id}/suspend`, { reason })),
  reactivate: (id: string, reason: string) => data(api.post<AdminSubscription>(`/admin/subscriptions/${id}/reactivate`, { reason })),
  payments: (params: { status?: string; search?: string; page?: number; pageSize?: number }) =>
    data(api.get<Paged<AdminPayment>>('/admin/payments', { params })),
  audit: () => data(api.get<AuditLogEntry[]>('/admin/audit')),
}

export const dashboardApi = {
  overview: () => data(api.get<DashboardOverview>('/dashboard')),
}

export const accountApi = {
  getPublicSettings: () => data(api.get<PublicSettings>('/account/public-settings')),
  updatePublicSettings: (isPublic: boolean, allowViewerModeSelection: boolean) =>
    data(api.put<PublicSettings>('/account/public-settings', { isPublic, allowViewerModeSelection })),
}

export const enquiryApi = {
  create: (body: EnquiryRequest) => data(api.post<{ id: string; message: string }>('/enquiries', body)),
}
