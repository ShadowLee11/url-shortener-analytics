# LinkPulse: URL Shortener & Analytics

LinkPulse is a lightning-fast, local-first URL Shortener and Analytics dashboard built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Features

- **Short Link Creation**: Shorten any HTTP/HTTPS URL instantly with custom aliases, expiration dates, tags, and notes.
- **Redirect Handling Mock**: Robust client-side redirect routing with automatic analytics tracking (click counts, geo regions, devices, browsers, and referrers).
- **Click Analytics Dashboard**: Comprehensive metrics including total clicks, active vs expired links, geographic distribution (with flag emojis), device/browser breakdowns, and traffic sources.
- **QR Code Generator**: Generate, preview, and download QR codes for any short link in SVG format or copy links instantly.
- **Search & Filter**: Search across links, tags, and notes; filter by status (All, Active, Expired).
- **Local-First**: Fully client-side persisted via `localStorage` with pre-populated demo data so you can explore analytics out of the box.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **QR Code**: qrcode.react
- **Testing**: Vitest & React Testing Library

## Getting Started

1. **Clone & Install Dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Run Unit Tests**:
   ```bash
   npm run test:ci
   ```

4. **Type Check & Lint**:
   ```bash
   npx tsc --noEmit
   npm run lint
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```
