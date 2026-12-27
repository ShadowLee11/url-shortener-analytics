'use client'

import { useEffect, useState, startTransition } from 'react'
import { useParams } from 'next/navigation'
import { getStoredLinks, recordClick } from '@/lib/storage'
import { AlertCircle, ArrowRight, ExternalLink, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function RedirectPage() {
  const params = useParams()
  const alias = params.alias as string
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'expired' | 'not_found'>('loading')
  const [destinationUrl, setDestinationUrl] = useState<string>('')

  useEffect(() => {
    if (!alias) return

    const links = getStoredLinks()
    const link = links.find((l) => l.shortCode === alias || l.customAlias === alias)

    if (!link) {
      startTransition(() => {
        setStatus('not_found')
      })
      return
    }

    const isExpired = link.expiresAt ? new Date(link.expiresAt) < new Date() : false
    if (!link.isActive || isExpired) {
      startTransition(() => {
        setStatus('expired')
      })
      return
    }

    // Record click
    recordClick(alias)
    startTransition(() => {
      setDestinationUrl(link.originalUrl)
      setStatus('redirecting')
    })

    // Perform redirect after short delay
    const timer = setTimeout(() => {
      window.location.href = link.originalUrl
    }, 1200)

    return () => clearTimeout(timer)
  }, [alias])

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto shadow-lg shadow-indigo-600/20">
          {status === 'loading' || status === 'redirecting' ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <AlertCircle className="w-8 h-8 text-rose-400" />
          )}
        </div>

        {status === 'loading' && (
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Resolving link...</h2>
            <p className="text-sm text-slate-400">Please wait while we locate your destination.</p>
          </div>
        )}

        {status === 'redirecting' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Redirecting you...</h2>
            <p className="text-sm text-slate-400 truncate max-w-xs mx-auto">
              Taking you to <span className="text-indigo-400 font-medium">{destinationUrl}</span>
            </p>
            <div className="pt-2">
              <a
                href={destinationUrl}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all"
              >
                <span>Click here if not redirected</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}

        {status === 'expired' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-rose-400">Link Expired or Inactive</h2>
            <p className="text-sm text-slate-400">
              This short link has either expired or been disabled by its creator.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-all border border-slate-700"
              >
                <span>Go to LinkPulse Home</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {status === 'not_found' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-rose-400">Link Not Found</h2>
            <p className="text-sm text-slate-400">
              The short link <span className="font-mono text-slate-300">/r/{alias}</span> does not exist.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-all border border-slate-700"
              >
                <span>Create a Short Link</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
