'use client'

import { useState } from 'react'
import { Search, Copy, Check, QrCode, Trash2, ExternalLink, BarChart3, Tag } from 'lucide-react'
import { ShortUrl } from '@/types/url'
import QrCodeModal from './QrCodeModal'
import Link from 'next/link'

interface LinksTableProps {
  links: ShortUrl[]
  onLinksUpdate: (updatedLinks: ShortUrl[]) => void
}

export default function LinksTable({ links, onLinksUpdate }: LinksTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired'>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [selectedLinkForQr, setSelectedLinkForQr] = useState<ShortUrl | null>(null)

  const getFullShortUrl = (code: string) => {
    if (typeof window === 'undefined') return `http://localhost:3000/r/${code}`
    return `${window.location.origin}/r/${code}`
  }

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(getFullShortUrl(code))
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this short link?')) return
    const updated = links.filter((l) => l.id !== id)
    onLinksUpdate(updated)
  }

  const handleToggleActive = (id: string) => {
    const updated = links.map((l) => (l.id === id ? { ...l, isActive: !l.isActive } : l))
    onLinksUpdate(updated)
  }

  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.shortCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (link.customAlias && link.customAlias.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (link.notes && link.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      link.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))

    const isExpired = link.expiresAt ? new Date(link.expiresAt) < new Date() : false
    const isActive = link.isActive && !isExpired

    if (statusFilter === 'active' && !isActive) return false
    if (statusFilter === 'expired' && isActive) return false

    return matchesSearch
  })

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl text-white overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight">Your Short Links</h3>
          <p className="text-sm text-slate-400">Manage, search, and track all your shortened URLs.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search links, tags, notes..."
              className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === 'active' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('expired')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === 'expired' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Expired
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
              <th className="py-3.5 px-6 font-semibold">Short Link & Destination</th>
              <th className="py-3.5 px-6 font-semibold">Tags & Notes</th>
              <th className="py-3.5 px-6 font-semibold">Clicks</th>
              <th className="py-3.5 px-6 font-semibold">Status</th>
              <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {filteredLinks.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  No short links found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredLinks.map((link) => {
                const isExpired = link.expiresAt ? new Date(link.expiresAt) < new Date() : false
                const isActive = link.isActive && !isExpired
                const shortUrl = getFullShortUrl(link.shortCode)

                return (
                  <tr key={link.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6 max-w-xs sm:max-w-md">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <a
                            href={shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-indigo-400 hover:underline flex items-center space-x-1"
                          >
                            <span>/r/{link.shortCode}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleCopy(link.id, link.shortCode)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Copy link"
                          >
                            {copiedId === link.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 truncate" title={link.originalUrl}>
                          {link.originalUrl}
                        </p>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        {link.tags && link.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {link.tags.map((tag: string) => (
                              <span
                                key={tag}
                                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300 text-xs font-medium border border-slate-700"
                              >
                                <Tag className="w-3 h-3" />
                                <span>{tag}</span>
                              </span>
                            ))}
                          </div>
                        )}
                        {link.notes && <p className="text-xs text-slate-400 truncate">{link.notes}</p>}
                      </div>
                    </td>

                    <td className="py-4 px-6 font-semibold font-mono text-slate-200">
                      {link.clicksCount || 0}
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          isActive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {isActive ? 'Active' : isExpired ? 'Expired' : 'Inactive'}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => setSelectedLinkForQr(link)}
                          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Generate QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <Link
                          href={`/analytics?code=${link.shortCode}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="View Analytics"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleToggleActive(link.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            link.isActive ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-slate-500 hover:bg-slate-800'
                          }`}
                          title={link.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <span className="text-xs font-semibold">{link.isActive ? 'On' : 'Off'}</span>
                        </button>
                        <button
                          onClick={() => handleDelete(link.id)}
                          className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <QrCodeModal link={selectedLinkForQr} onClose={() => setSelectedLinkForQr(null)} />
    </div>
  )
}
