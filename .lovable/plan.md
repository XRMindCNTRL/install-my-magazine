

# Rolling Stoner — Digital Magazine PWA

## Overview
Build an installable Progressive Web App called **Rolling Stoner** that presents Issue 6 as a beautiful, swipeable digital magazine with a PWA install prompt.

## Key Features

### 1. PWA Install Prompt
- On first visit, show a styled popup/modal encouraging users to install the app ("Add Rolling Stoner to your home screen for the best reading experience")
- Branded with the Rolling Stoner name and a cannabis-culture aesthetic
- Dismiss button + "Install" button that triggers the browser's native install flow
- Remember dismissal so it doesn't nag on every visit

### 2. Digital Magazine Viewer
- Full-screen page-by-page reading experience using the PDF page screenshots (all 50 pages)
- **Swipe navigation** (left/right) on mobile, arrow keys + click on desktop
- Page indicator showing current page / total pages
- Smooth transition animations between pages
- Pinch-to-zoom support for reading detail
- Table of contents / quick-jump overlay

### 3. Design & Branding
- Dark, moody color scheme fitting the cannabis culture aesthetic (deep greens, blacks, golds)
- App name: **Rolling Stoner**
- Tagline: "Higher Society and Culture"
- Full-bleed page images for an immersive reading feel
- Minimal chrome — the magazine content takes center stage

### 4. PWA Setup
- `manifest.json` with app name, icons, theme color, `display: standalone`
- No service worker (keeps things simple and avoids caching issues in the editor)
- Mobile-optimized meta tags in `index.html`
- Works as an installable web app on both Android and iOS

### Pages / Screens
1. **Magazine Reader** (main screen) — full-screen page viewer with navigation
2. **Install Prompt** — overlay modal on first visit encouraging PWA install

