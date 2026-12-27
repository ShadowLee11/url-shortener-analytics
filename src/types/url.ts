export interface ShortUrl {
  id: string
  originalUrl: string
  shortCode: string
  customAlias?: string
  createdAt: string // ISO string
  expiresAt?: string | null // ISO string or null
  tags: string[]
  notes?: string
  isActive: boolean
  clicksCount: number
}

export interface ClickEvent {
  id: string
  shortCode: string
  timestamp: string // ISO string
  country: string
  countryCode: string // e.g., 'US', 'GB', 'DE', 'FR', 'JP', 'BR'
  browser: string // 'Chrome', 'Safari', 'Firefox', 'Edge', etc.
  device: string // 'Desktop', 'Mobile', 'Tablet'
  referrer: string // 'Direct', 'Google', 'Twitter', 'GitHub', 'LinkedIn', etc.
}

export interface AnalyticsSummary {
  totalClicks: number
  activeLinksCount: number
  expiredLinksCount: number
  topCountries: { country: string; code: string; count: number }[]
  topDevices: { device: string; count: number }[]
  topBrowsers: { browser: string; count: number }[]
  topReferrers: { referrer: string; count: number }[]
  clicksOverTime: { date: string; count: number }[]
}
