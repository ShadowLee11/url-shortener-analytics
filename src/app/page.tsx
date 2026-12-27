'use client'

import { useState } from 'react'
import Navbar from '@/components/Navbar'
import ShortenerForm from '@/components/ShortenerForm'
import LinksTable from '@/components/LinksTable'
import { ShortUrl } from '@/types/url'
import { getStoredLinks } from '@/lib/storage'
import { Link2, Sparkles, BarChart3, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const [links, setLinks] = useState<ShortUrl[]>(() => getStoredLinks())

  const handleLinksUpdate = (updated: ShortUrl[]) => {
    setLinks(updated)
    if (typeof window !== 'undefined') {
      localStorage.setItem('url_shortener_links_v1', JSON.stringify(updated))
    }
  }

  const totalClicks = links.reduce((sum, l) => sum + (l.clicksCount || 0), 0)
  const activeCount = links.filter((l) => l.isActive && (!l.expiresAt || new Date(l.expiresAt) > new Date())).length

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/40 via-violet-900/30 to-slate-900 border border-indigo-500/20 p-8 sm:p-12 shadow-2xl">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen URL Shortener & Analytics</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Shorten links. <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Track everything.</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              Create lightning-fast short links, generate QR codes, and monitor geo-distribution, devices, browsers, and referrers in real-time.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <Link
                href="/analytics"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                <span>View Analytics</span>
              </Link>
              <Link
                href="/links"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700 transition-all"
              >
                <span>Manage Links</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Short Links</p>
              <h4 className="text-3xl font-bold font-mono mt-1 text-white">{links.length}</h4>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Link2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Links</p>
              <h4 className="text-3xl font-bold font-mono mt-1 text-emerald-400">{activeCount}</h4>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Clicks Tracked</p>
              <h4 className="text-3xl font-bold font-mono mt-1 text-violet-400">{totalClicks}</h4>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Shortener Form */}
        <ShortenerForm
          onLinkCreated={(newLink) => {
            setLinks([newLink, ...links])
          }}
        />

        {/* Recent Links Table */}
        <LinksTable links={links} onLinksUpdate={handleLinksUpdate} />
      </main>

      <footer className="mt-16 border-t border-slate-800 bg-slate-900/50 py-8 text-center text-xs text-slate-500">
        <p>LinkPulse URL Shortener & Analytics • Local-First & Privacy Focused</p>
      </footer>
    </div>
  )
}
