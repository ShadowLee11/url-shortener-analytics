'use client'

import Navbar from '@/components/Navbar'
import AnalyticsDashboard from '@/components/AnalyticsDashboard'
import { getStoredLinks, getStoredClicks } from '@/lib/storage'
import { useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'

function AnalyticsContent() {
  const links = getStoredLinks()
  const clicks = getStoredClicks()
  const searchParams = useSearchParams()
  const initialCode = searchParams.get('code') || 'all'

  return <AnalyticsDashboard links={links} clicks={clicks} initialSelectedCode={initialCode} />
}

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense fallback={<div className="text-slate-500 py-12 text-center">Loading analytics...</div>}>
          <AnalyticsContent />
        </Suspense>
      </main>
    </div>
  )
}
