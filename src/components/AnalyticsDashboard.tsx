'use client'

import { useState } from 'react'
import { Globe, Monitor, Compass, TrendingUp, Link2 } from 'lucide-react'
import { ShortUrl, ClickEvent, AnalyticsSummary } from '@/types/url'
import { aggregateAnalytics } from '@/lib/shortener'

interface AnalyticsDashboardProps {
  links: ShortUrl[]
  clicks: ClickEvent[]
  initialSelectedCode?: string
}

export default function AnalyticsDashboard({ links, clicks, initialSelectedCode }: AnalyticsDashboardProps) {
  const [selectedCode, setSelectedCode] = useState<string>(initialSelectedCode || 'all')

  const filteredClicks =
    selectedCode === 'all' ? clicks : clicks.filter((c) => c.shortCode === selectedCode)
  const filteredLinks =
    selectedCode === 'all' ? links : links.filter((l) => l.shortCode === selectedCode || l.customAlias === selectedCode)

  const summary: AnalyticsSummary = aggregateAnalytics(filteredLinks, filteredClicks)

  // Helper for country code to flag emoji
  const getFlagEmoji = (countryCode: string) => {
    if (!countryCode || countryCode.length !== 2) return '🌐'
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map((char) => 127397 + char.charCodeAt(0))
    return String.fromCodePoint(...codePoints)
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-sm text-slate-400">Detailed click metrics, geographic distribution, and device breakdowns.</p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Filter Link:</span>
          <select
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Links ({links.length})</option>
            {links.map((link) => (
              <option key={link.id} value={link.shortCode}>
                /r/{link.shortCode} ({link.originalUrl.substring(0, 30)}...)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Clicks</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono tracking-tight">{summary.totalClicks}</div>
          <p className="text-xs text-slate-500 mt-1">Across selected links</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Links</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Link2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono tracking-tight">{summary.activeLinksCount}</div>
          <p className="text-xs text-slate-500 mt-1">Currently active</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Expired Links</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Link2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono tracking-tight">{summary.expiredLinksCount}</div>
          <p className="text-xs text-slate-500 mt-1">Expired or disabled</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Countries</span>
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Globe className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono tracking-tight">{summary.topCountries.length}</div>
          <p className="text-xs text-slate-500 mt-1">Unique geo regions</p>
        </div>
      </div>

      {/* Charts & Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geographic Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Geographic Distribution</h3>
              <p className="text-xs text-slate-400">Clicks by country</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {summary.topCountries.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No geo data recorded yet.</p>
            ) : (
              summary.topCountries.map((item: { code: string; country: string; count: number }) => {
                const percentage = Math.round((item.count / (summary.totalClicks || 1)) * 100)
                return (
                  <div key={item.code} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center space-x-2 font-medium">
                        <span className="text-lg">{getFlagEmoji(item.code)}</span>
                        <span>{item.country}</span>
                      </span>
                      <span className="font-mono text-slate-300">
                        {item.count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Device & Browser Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Device Breakdown</h3>
                <p className="text-xs text-slate-400">Desktop, mobile, tablet</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {summary.topDevices.map((dev: { device: string; count: number }) => (
                <div key={dev.device} className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <div className="text-xl font-bold font-mono text-indigo-400">{dev.count}</div>
                  <div className="text-xs text-slate-400 mt-1">{dev.device}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Top Browsers</h3>
                <p className="text-xs text-slate-400">Chrome, Safari, Firefox, Edge</p>
              </div>
            </div>

            <div className="space-y-2">
              {summary.topBrowsers.map((bro: { browser: string; count: number }) => {
                const percentage = Math.round((bro.count / (summary.totalClicks || 1)) * 100)
                return (
                  <div key={bro.browser} className="flex items-center justify-between text-sm bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800">
                    <span className="font-medium">{bro.browser}</span>
                    <span className="font-mono text-slate-300">
                      {bro.count} ({percentage}%)
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Referrers Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold">Top Traffic Sources (Referrers)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {summary.topReferrers.map((ref: { referrer: string; count: number }) => (
            <div key={ref.referrer} className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">{ref.referrer}</span>
              <div className="text-2xl font-bold font-mono text-white mt-1">{ref.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
