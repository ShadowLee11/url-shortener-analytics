import { ShortUrl, ClickEvent } from '@/types/url'

const STORAGE_KEYS = {
  LINKS: 'url_shortener_links_v1',
  CLICKS: 'url_shortener_clicks_v1',
}

const INITIAL_LINKS: ShortUrl[] = [
  {
    id: 'link_1',
    originalUrl: 'https://github.com/features/actions',
    shortCode: 'gh-actions',
    customAlias: 'gh-actions',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: null,
    tags: ['dev', 'ci'],
    notes: 'GitHub Actions landing page',
    isActive: true,
    clicksCount: 42,
  },
  {
    id: 'link_2',
    originalUrl: 'https://nextjs.org/docs/app/building-your-application/routing',
    shortCode: 'next-routing',
    customAlias: 'next-routing',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['docs', 'react'],
    notes: 'Next.js App router routing docs',
    isActive: true,
    clicksCount: 28,
  },
  {
    id: 'link_3',
    originalUrl: 'https://tailwindcss.com/docs/installation',
    shortCode: 'tw-docs',
    customAlias: 'tw-docs',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: null,
    tags: ['css', 'ui'],
    notes: 'Tailwind CSS installation guide',
    isActive: true,
    clicksCount: 15,
  },
]

const INITIAL_CLICKS: ClickEvent[] = [
  { id: 'c1', shortCode: 'gh-actions', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(), country: 'United States', countryCode: 'US', browser: 'Chrome', device: 'Desktop', referrer: 'Google' },
  { id: 'c2', shortCode: 'gh-actions', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), country: 'United Kingdom', countryCode: 'GB', browser: 'Safari', device: 'Mobile', referrer: 'Twitter' },
  { id: 'c3', shortCode: 'gh-actions', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), country: 'Germany', countryCode: 'DE', browser: 'Firefox', device: 'Desktop', referrer: 'Direct' },
  { id: 'c4', shortCode: 'next-routing', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), country: 'Japan', countryCode: 'JP', browser: 'Chrome', device: 'Desktop', referrer: 'GitHub' },
  { id: 'c5', shortCode: 'next-routing', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(), country: 'Brazil', countryCode: 'BR', browser: 'Edge', device: 'Mobile', referrer: 'Google' },
  { id: 'c6', shortCode: 'tw-docs', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), country: 'France', countryCode: 'FR', browser: 'Safari', device: 'Tablet', referrer: 'LinkedIn' },
]

export function getStoredLinks(): ShortUrl[] {
  if (typeof window === 'undefined') return INITIAL_LINKS
  try {
    const item = localStorage.getItem(STORAGE_KEYS.LINKS)
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(INITIAL_LINKS))
      return INITIAL_LINKS
    }
    return JSON.parse(item)
  } catch {
    return INITIAL_LINKS
  }
}

export function saveStoredLinks(links: ShortUrl[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(links))
  } catch (e) {
    console.error('Failed to save links to localStorage', e)
  }
}

export function getStoredClicks(): ClickEvent[] {
  if (typeof window === 'undefined') return INITIAL_CLICKS
  try {
    const item = localStorage.getItem(STORAGE_KEYS.CLICKS)
    if (!item) {
      localStorage.setItem(STORAGE_KEYS.CLICKS, JSON.stringify(INITIAL_CLICKS))
      return INITIAL_CLICKS
    }
    return JSON.parse(item)
  } catch {
    return INITIAL_CLICKS
  }
}

export function saveStoredClicks(clicks: ClickEvent[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.CLICKS, JSON.stringify(clicks))
  } catch (e) {
    console.error('Failed to save clicks to localStorage', e)
  }
}

export function recordClick(shortCode: string): void {
  const links = getStoredLinks()
  const link = links.find((l) => l.shortCode === shortCode || l.customAlias === shortCode)
  if (!link) return

  link.clicksCount = (link.clicksCount || 0) + 1
  saveStoredLinks(links)

  const clicks = getStoredClicks()
  // Random mock geo/device/referrer distribution for realistic analytics simulation
  const countries = [
    { name: 'United States', code: 'US' },
    { name: 'United Kingdom', code: 'GB' },
    { name: 'Germany', code: 'DE' },
    { name: 'Japan', code: 'JP' },
    { name: 'Brazil', code: 'BR' },
    { name: 'France', code: 'FR' },
    { name: 'Canada', code: 'CA' },
  ]
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge']
  const devices = ['Desktop', 'Mobile', 'Tablet']
  const referrers = ['Google', 'Twitter', 'GitHub', 'LinkedIn', 'Direct']

  const randomCountry = countries[Math.floor(Math.random() * countries.length)]
  const randomBrowser = browsers[Math.floor(Math.random() * browsers.length)]
  const randomDevice = devices[Math.floor(Math.random() * devices.length)]
  const randomReferrer = referrers[Math.floor(Math.random() * referrers.length)]

  const newClick: ClickEvent = {
    id: 'click_' + Math.random().toString(36).substring(2, 9),
    shortCode: link.shortCode,
    timestamp: new Date().toISOString(),
    country: randomCountry.name,
    countryCode: randomCountry.code,
    browser: randomBrowser,
    device: randomDevice,
    referrer: randomReferrer,
  }

  clicks.unshift(newClick)
  saveStoredClicks(clicks)
}
