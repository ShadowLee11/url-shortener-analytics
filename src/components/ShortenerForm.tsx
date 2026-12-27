'use client'

import React, { useState } from 'react'
import { Link2, Sparkles, Calendar, Tag, FileText, Check, AlertCircle } from 'lucide-react'
import { ShortUrl } from '@/types/url'
import { isValidUrl, isValidAlias, generateShortCode } from '@/lib/shortener'
import { getStoredLinks, saveStoredLinks } from '@/lib/storage'

interface ShortenerFormProps {
  onLinkCreated?: (newLink: ShortUrl) => void
}

export default function ShortenerForm({ onLinkCreated }: ShortenerFormProps) {
  const [originalUrl, setOriginalUrl] = useState('')
  const [customAlias, setCustomAlias] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [successLink, setSuccessLink] = useState<ShortUrl | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessLink(null)

    const trimmedUrl = originalUrl.trim()
    if (!isValidUrl(trimmedUrl)) {
      setError('Please enter a valid HTTP or HTTPS URL (e.g. https://example.com)')
      return
    }

    const trimmedAlias = customAlias.trim()
    if (trimmedAlias && !isValidAlias(trimmedAlias)) {
      setError('Custom alias must be 3-30 characters long and contain only letters, numbers, hyphens, and underscores.')
      return
    }

    const links = getStoredLinks()

    // Check alias uniqueness
    const shortCode = trimmedAlias || generateShortCode(6)
    const exists = links.some((l) => l.shortCode === shortCode || l.customAlias === shortCode)
    if (exists) {
      setError(`The short code or alias "${shortCode}" is already taken. Please choose another.`)
      return
    }

    const tags = tagsInput
      ? tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      : []

    const newLink: ShortUrl = {
      id: 'link_' + Math.random().toString(36).substring(2, 9),
      originalUrl: trimmedUrl,
      shortCode,
      customAlias: trimmedAlias || undefined,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      tags,
      notes: notes.trim() || undefined,
      isActive: true,
      clicksCount: 0,
    }

    links.unshift(newLink)
    saveStoredLinks(links)
    setSuccessLink(newLink)
    if (onLinkCreated) {
      onLinkCreated(newLink)
    }

    // Reset form
    setOriginalUrl('')
    setCustomAlias('')
    setExpiresAt('')
    setTagsInput('')
    setNotes('')
  }

  const getFullShortUrl = (code: string) => {
    if (typeof window === 'undefined') return `http://localhost:3000/r/${code}`
    return `${window.location.origin}/r/${code}`
  }

  const handleCopy = (code: string) => {
    const url = getFullShortUrl(code)
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-white">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Create Short Link</h2>
          <p className="text-sm text-slate-400">Shorten long URLs instantly with optional custom aliases and expiration.</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/50 border border-red-500/30 flex items-center space-x-3 text-red-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {successLink && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-between text-emerald-300 text-sm">
          <div className="flex items-center space-x-3 truncate">
            <Check className="w-5 h-5 shrink-0 text-emerald-400" />
            <div className="truncate">
              <span className="font-semibold">Successfully created: </span>
              <a
                href={getFullShortUrl(successLink.shortCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline truncate hover:text-emerald-200 ml-1"
              >
                {getFullShortUrl(successLink.shortCode)}
              </a>
            </div>
          </div>
          <button
            onClick={() => handleCopy(successLink.shortCode)}
            className="ml-3 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shrink-0 transition-colors flex items-center space-x-1"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Destination URL <span className="text-indigo-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Link2 className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/very-long-url-path"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Custom Alias (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 text-xs font-mono">
                /r/
              </div>
              <input
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="my-custom-link"
                className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Expiration Date (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Calendar className="w-4 h-4" />
              </div>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Tags (Comma separated)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Tag className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="marketing, social, campaign"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Notes / Description
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <FileText className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Campaign Q1 launch promo"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 transition-all transform active:scale-[0.99] flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Shorten URL</span>
          </button>
        </div>
      </form>
    </div>
  )
}
