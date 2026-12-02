export type UserType = {
  id: string
  email: string
  lastReviewRequestedAt: string
  isManualSubscription?: boolean
  isScanningInstructionsShown?: boolean
}

export interface RevenueUserType {
  cookies: number
  items: Array<string>
  pro: boolean
}