import { ShortUrl, ClickEvent, AnalyticsSummary } from '@/types/url'

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function isValidAlias(alias: string): boolean {
  // Alphanumeric, hyphens, underscores, 3-30 chars
  const regex = /^[a-zA-Z0-9_-]{3,30}$/
  return regex.test(alias)
}

export function generateShortCode(length = 6): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function aggregateAnalytics(links: ShortUrl[], clicks: ClickEvent[]): AnalyticsSummary {
  const totalClicks = clicks.length
  const activeLinksCount = links.filter((l) => l.isActive && (!l.expiresAt || new Date(l.expiresAt) > new Date())).length
  const expiredLinksCount = links.length - activeLinksCount

  // Country breakdown
  const countryMap: Record<string, { country: string; code: string; count: number }> = {}
  // Device breakdown
  const deviceMap: Record<string, number> = {}
  // Browser breakdown
  const browserMap: Record<string, number> = {}
  // Referrer breakdown
  const referrerMap: Record<string, number> = {}
  // Clicks over time (last 7 days)
  const dateMap: Record<string, number> = {}

  // Initialize last 7 days with 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    dateMap[dateStr] = 0
  }

  clicks.forEach((click) => {
    // Country
    const cKey = click.countryCode || 'UN'
    if (!countryMap[cKey]) {
      countryMap[cKey] = { country: click.country || 'Unknown', code: cKey, count: 0 }
    }
    countryMap[cKey].count++

    // Device
    const dev = click.device || 'Desktop'
    deviceMap[dev] = (deviceMap[dev] || 0) + 1

    // Browser
    const bro = click.browser || 'Chrome'
    browserMap[bro] = (browserMap[bro] || 0) + 1

    // Referrer
    const ref = click.referrer || 'Direct'
    referrerMap[ref] = (referrerMap[ref] || 0) + 1

    // Date
    const dateStr = click.timestamp.split('T')[0]
    if (dateMap[dateStr] !== undefined) {
      dateMap[dateStr]++
    }
  })

  const topCountries = Object.values(countryMap).sort((a, b) => b.count - a.count)
  const topDevices = Object.entries(deviceMap)
    .map(([device, count]) => ({ device, count }))
    .sort((a, b) => b.count - a.count)
  const topBrowsers = Object.entries(browserMap)
    .map(([browser, count]) => ({ browser, count }))
    .sort((a, b) => b.count - a.count)
  const topReferrers = Object.entries(referrerMap)
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
  const clicksOverTime = Object.entries(dateMap)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return {
    totalClicks,
    activeLinksCount,
    expiredLinksCount,
    topCountries,
    topDevices,
    topBrowsers,
    topReferrers,
    clicksOverTime,
  }
}
