# Data Saver Dashboard

A dashboard that shows where mobile data goes, estimates what a compressing
proxy could save, and helps users stay inside a monthly data budget.

Built with React, TypeScript, Vite, and Tailwind CSS. Mobile-friendly, with an
English/Hausa toggle.

> Demo project: all usage figures are fictional and labelled as demo data in
> the app. Nothing is tracked, and no data leaves the browser.

## Features

- **Usage by site/app** — bar chart and donut chart of demo usage, switchable
  between the last 7 and 30 days, plus a daily-usage area chart.
- **Data-saver proxy simulator** — one toggle estimates usage after image
  compression and text-first loading, per app.
- **Data budget alerts** — set a monthly budget (saved in `localStorage`);
  the dashboard warns at 50%, 80%, and 100%.
- **Image compressor** — client-side only, using the Canvas API. Pick a photo
  or generate a sample image, adjust quality and max width, compare
  before/after size, and download the compressed JPEG. The image never
  leaves the device.
- **Low-data tips** — a checklist with an estimated monthly saving per tip.
- **English/Hausa** — full UI toggle.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Notes

A real version would read usage from the operating system or route traffic
through an actual compressing proxy. This demo focuses on the interface and
the client-side image compression, which works as-is.

By Ahmad Nasir Sadiq · MercuReal Tech Solutions.
