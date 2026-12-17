# MercuReal Data Saver

A functional data-saving toolkit for everyday mobile internet users: track
real usage by app, stay inside a monthly budget, estimate usage from habits,
test connection speed, and compress photos on-device before sending.

Live: https://mercurealdatasaver.gt.tc

Built with React, TypeScript, Vite, and Tailwind CSS. Mobile-first, with an
English/Hausa toggle. Installable as a PWA (works offline after first load)
and packaged as an Android app with Capacitor.

> Privacy: all entries and settings are stored only on the user's device
> (`localStorage`). Nothing is tracked or uploaded. The speed test downloads
> a user-chosen amount from Cloudflare's public speed endpoint and logs that
> amount into the usage log. Sample entries are clearly labelled and can be
> removed in one tap.

## Features

- **Real usage log** — add usage by app/activity (MB or GB, any date),
  quick-add buttons, delete, CSV export, JSON backup export/import.
- **Overview charts** — totals, daily average, biggest consumer, donut +
  bars by app, daily-usage chart; 7 days / 30 days / current billing cycle.
- **Monthly budget tracker** — plan size + cycle start day, progress with
  50/80/100% alerts, safe-per-day allowance, projected cycle total, optional
  browser notifications.
- **Usage estimator** — hours/day sliders for video (144p–1080p rates),
  social, browsing, music, video calls, gaming → estimated monthly total
  checked against your plan.
- **Speed & data test** — latency, real download (1/5/10/25 MB, user
  chooses), upload, connection type / Data Saver status, time to download
  1 GB. Test data is added to the usage log automatically.
- **Batch image compressor** — up to 20 photos, quality/width/format
  (JPEG/WebP), before/after sizes, total saved, per-image download. 100%
  on-device via Canvas.
- **Low-data tips** — checklist with estimated monthly savings, persisted.
- **PWA** — manifest, icons (incl. maskable), service worker offline shell,
  install prompt.
- **Android app** — Capacitor project in `android/` (see `ANDROID.md`).
- **English/Hausa** — full UI toggle, persisted.

## Run locally

```bash
npm install
npm run dev
```

## Build (web / PWA)

```bash
npm run build      # outputs dist/
npm run preview
```

Deploy `dist/` to any static host (currently InfinityFree:
`mercurealdatasaver.gt.tc/htdocs`).

## Android

```bash
npm run build
npx cap sync android
# then build the APK/AAB — see ANDROID.md
```

By Ahmad Nasir Sadiq · MercuReal Tech Solutions.
