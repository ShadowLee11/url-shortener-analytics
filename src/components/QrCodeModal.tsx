'use client'

import { QRCodeSVG } from 'qrcode.react'
import { X, Download, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { ShortUrl } from '@/types/url'

interface QrCodeModalProps {
  link: ShortUrl | null
  onClose: () => void
}

export default function QrCodeModal({ link, onClose }: QrCodeModalProps) {
  const [copied, setCopied] = useState(false)

  if (!link) return null

  const getFullShortUrl = (code: string) => {
    if (typeof window === 'undefined') return `http://localhost:3000/r/${code}`
    return `${window.location.origin}/r/${code}`
  }

  const shortUrl = getFullShortUrl(link.shortCode)

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const svgElement = document.getElementById('qr-code-svg')
    if (!svgElement) return

    const svgData = new XMLSerializer().serializeToString(svgElement)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const URL_API = window.URL || window.webkitURL || window
    const blobURL = URL_API.createObjectURL(svgBlob)

    const downloadLink = document.createElement('a')
    downloadLink.href = blobURL
    downloadLink.download = `qrcode-${link.shortCode}.svg`
    document.body.appendChild(downloadLink)
    downloadLink.click()
    document.body.removeChild(downloadLink)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl text-white relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold mb-1">QR Code Generator</h3>
        <p className="text-sm text-slate-400 mb-6 truncate">Scan or download QR code for {shortUrl}</p>

        <div className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl mb-6 shadow-inner">
          <div id="qr-code-svg">
            <QRCodeSVG
              value={shortUrl}
              size={200}
              level={'H'}
              includeMargin={true}
              bgColor={'#ffffff'}
              fgColor={'#0f172a'}
            />
          </div>
          <span className="text-xs text-slate-500 font-mono mt-3">{link.shortCode}</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleCopy}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors flex items-center justify-center space-x-2 border border-slate-700"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
            <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/20"
          >
            <Download className="w-4 h-4" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </div>
  )
}
