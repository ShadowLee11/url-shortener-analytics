'use client'

import { useState } from 'react'
import Navbar from '@/components/Navbar'
import LinksTable from '@/components/LinksTable'
import ShortenerForm from '@/components/ShortenerForm'
import { ShortUrl } from '@/types/url'
import { getStoredLinks } from '@/lib/storage'
import { Plus } from 'lucide-react'

export default function LinksPage() {
  const [links, setLinks] = useState<ShortUrl[]>(() => getStoredLinks())
  const [showCreate, setShowCreate] = useState(false)

  const handleLinksUpdate = (updated: ShortUrl[]) => {
    setLinks(updated)
    if (typeof window !== 'undefined') {
      localStorage.setItem('url_shortener_links_v1', JSON.stringify(updated))
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">All Short Links</h1>
            <p className="text-slate-400 text-sm">Create, inspect, and manage all your generated short URLs.</p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{showCreate ? 'Hide Creator' : 'Create New Link'}</span>
          </button>
        </div>

        {showCreate && (
          <ShortenerForm
            onLinkCreated={(newLink) => {
              setLinks([newLink, ...links])
              setShowCreate(false)
            }}
          />
        )}

        <LinksTable links={links} onLinksUpdate={handleLinksUpdate} />
      </main>
    </div>
  )
}
