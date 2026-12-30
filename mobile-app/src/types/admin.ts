// Mirrors ProLink.Application.DTOs (PlatformDtos.cs) — admin panel.
import type { AccountType, BillingInterval, PaymentPurpose, PaymentStatus, PlanTier, SubscriptionStatus, TemplateCategory } from './api'

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface AdminTemplate {
  id: number
  key: string
  name: string
  description: string
  category: TemplateCategory
  audience: 'Personal' | 'Business'
  requiredTier: PlanTier
  features: string[]
  previewImageUrl: string | null
  isActive: boolean
  isArchived: boolean
  sortOrder: number
  usageCount: number
  hasRenderer: boolean
}

export type AdminTemplateRequest = Omit<AdminTemplate, 'id' | 'isArchived' | 'usageCount' | 'hasRenderer'>

export interface AdminPlan {
  id: number
  code: string
  name: string
  description: string
  price: number
  promoPrice: number | null
  promoLabel: string | null
  currency: string
  billingInterval: BillingInterval
  durationDays: number
  tier: PlanTier
  maxModes: number
  maxBusinesses: number
  features: string[]
  highlights: string[]
  isActive: boolean
  isFeatured: boolean
  sortOrder: number
  activeSubscribers: number
}

export type AdminPlanRequest = Omit<AdminPlan, 'id' | 'activeSubscribers'>

export interface FeatureOption {
  key: string
  label: string
}

export interface AdminUser {
  id: string
  email: string
  fullName: string
  accountType: AccountType
  role: 'User' | 'Admin'
  createdAt: string
  lastLoginAt: string | null
  planName: string | null
  subscriptionStatus: SubscriptionStatus | null
  expiresAt: string | null
}

export interface AdminSubscription {
  id: string
  userId: string
  userEmail: string
  planCode: string
  planName: string
  status: SubscriptionStatus
  startsAt: string | null
  expiresAt: string | null
  cancelledAt: string | null
  cancelReason: string | null
  suspendedAt: string | null
  suspendedReason: string | null
  createdAt: string
}

export interface AdminPayment {
  id: string
  userId: string
  userEmail: string
  planName: string
  amountInPaise: number
  currency: string
  status: PaymentStatus
  purpose: PaymentPurpose
  razorpayOrderId: string
  razorpayPaymentId: string | null
  receiptNumber: string | null
  failureReason: string | null
  createdAt: string
  paidAt: string | null
}

export interface AdminAnalytics {
  totalUsers: number
  personalUsers: number
  businessUsers: number
  activeSubscriptions: number
  premiumUsers: number
  freeUsers: number
  revenueInPaise: number
  revenueLast30DaysInPaise: number
  failedPaymentsLast30Days: number
  profileViews: number
  profileDirectOpens: number
  businessQrScans: number
  totalProfiles: number
  totalBusinesses: number
  popularTemplates: { key: string; name: string; requiredTier: PlanTier; count: number }[]
  subscriptionsByPlan: { name: string; count: number }[]
  revenue: { day: string; amountInPaise: number; payments: number }[]
}

export interface AuditLogEntry {
  id: string
  adminUserId: string
  action: string
  entityType: string
  entityId: string
  details: string | null
  createdAt: string
}
