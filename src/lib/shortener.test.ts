import { describe, it, expect } from 'vitest'
import { isValidUrl, isValidAlias, generateShortCode, aggregateAnalytics } from './shortener'
import { ShortUrl, ClickEvent } from '@/types/url'

describe('shortener helpers', () => {
  it('validates URLs correctly', () => {
    expect(isValidUrl('https://example.com')).toBe(true)
    expect(isValidUrl('http://github.com/path?query=1')).toBe(true)
    expect(isValidUrl('ftp://example.com')).toBe(false)
    expect(isValidUrl('not-a-url')).toBe(false)
  })

  it('validates custom aliases correctly', () => {
    expect(isValidAlias('my-link')).toBe(true)
    expect(isValidAlias('abc')).toBe(true)
    expect(isValidAlias('a_b-1')).toBe(true)
    expect(isValidAlias('ab')).toBe(false) // too short
    expect(isValidAlias('toolongaliasnamethatiswaymorethanthirtycharacters')).toBe(false)
    expect(isValidAlias('invalid alias!')).toBe(false)
  })

  it('generates short codes of correct length', () => {
    const code = generateShortCode(8)
    expect(code).toHaveLength(8)
    expect(typeof code).toBe('string')
  })

  it('aggregates analytics accurately', () => {
    const mockLinks: ShortUrl[] = [
      {
        id: '1',
        originalUrl: 'https://example.com',
        shortCode: 'ex1',
        createdAt: new Date().toISOString(),
        tags: ['marketing'],
        isActive: true,
        clicksCount: 2,
      },
    ]

    const now = new Date().toISOString()
    const mockClicks: ClickEvent[] = [
      {
        id: 'c1',
        shortCode: 'ex1',
        timestamp: now,
        country: 'United States',
        countryCode: 'US',
        browser: 'Chrome',
        device: 'Desktop',
        referrer: 'Google',
      },
      {
        id: 'c2',
        shortCode: 'ex1',
        timestamp: now,
        country: 'United Kingdom',
        countryCode: 'GB',
        browser: 'Safari',
        device: 'Mobile',
        referrer: 'Twitter',
      },
    ]

    const summary = aggregateAnalytics(mockLinks, mockClicks)
    expect(summary.totalClicks).toBe(2)
    expect(summary.activeLinksCount).toBe(1)
    expect(summary.topCountries).toHaveLength(2)
    expect(summary.topCountries[0].count).toBe(1)
    expect(summary.topDevices).toHaveLength(2)
  })
})
