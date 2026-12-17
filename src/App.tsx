import { useEffect, useMemo, useRef, useState } from 'react'

type Lang = 'en' | 'ha'

const t = {
  en: {
    title: 'Data Saver Dashboard',
    tagline: 'See where your data goes — and keep more of it.',
    demo: 'Demo data — fictional usage for illustration. Nothing is tracked or uploaded.',
    days7: 'Last 7 days', days30: 'Last 30 days',
    total: 'Total used', saved: 'Could save with proxy', topApp: 'Biggest consumer',
    byApp: 'Data by site / app', daily: 'Daily usage (MB)',
    proxy: 'Data-saver proxy', proxyOn: 'Proxy on', proxyOff: 'Proxy off',
    proxyNote: 'Simulates image compression + text-first loading. Bars show estimated usage after saving.',
    budget: 'Monthly data budget', budgetNote: 'Set a budget. We warn you at 50%, 80% and 100%. Saved on this device only.',
    of: 'of', left: 'left', over: 'over budget',
    alert50: 'Half your budget is gone. Consider low-data mode.',
    alert80: '80% used — slow down on video and downloads.',
    alert100: 'Budget reached. Turn on the proxy and pause auto-downloads.',
    alertOk: 'You are within budget. Keep it up.',
    compressor: 'Image compressor', compNote: 'Runs 100% in your browser. Your photo never leaves this device.',
    pick: 'Choose an image', sample: 'Or use a sample image', quality: 'Quality', maxWidth: 'Max width',
    before: 'Before', after: 'After', download: 'Download compressed image', smaller: 'smaller',
    tips: 'Low-data tips', tipsNote: 'Tick what you will switch on. Estimated monthly saving:',
    footer: 'Built by Ahmad Nasir Sadiq · MercuReal Tech Solutions. Demo project — usage figures are fictional.',
  },
  ha: {
    title: 'Allon Ajiye Data',
    tagline: 'Duba inda datarka ke tafiya — ka ajiye ta da yawa.',
    demo: 'Bayanan gwaji ne — amfani na ƙirƙira don misali. Ba a bin diddigi ko loda komai.',
    days7: 'Kwanaki 7 da suka wuce', days30: 'Kwanaki 30 da suka wuce',
    total: 'Jimillar da aka yi amfani', saved: 'Abin da za a ajiye da proxy', topApp: 'Mafi cin data',
    byApp: 'Data ta shafi / manhaja', daily: 'Amfanin yau da kullum (MB)',
    proxy: 'Proxy mai ajiye data', proxyOn: 'Proxy a kunne', proxyOff: 'Proxy a kashe',
    proxyNote: 'Yana kwaikwayon matse hoto + loda rubutu da farko. Sandunan suna nuna kiyasin amfani bayan ajiyewa.',
    budget: 'Kasafin datar wata', budgetNote: 'Saita kasafi. Za mu gargade ka a 50%, 80% da 100%. Ana ajiyewa a wannan na’urar kawai.',
    of: 'na', left: 'ya rage', over: 'ya wuce kasafi',
    alert50: 'Rabin kasafinka ya ƙare. Yi la’akari da yanayin ƙarancin data.',
    alert80: 'An yi amfani da 80% — rage bidiyo da saukewa.',
    alert100: 'An kai kasafi. Kunna proxy ka dakatar da saukewa ta atomatik.',
    alertOk: 'Kana cikin kasafi. Ci gaba da haka.',
    compressor: 'Mai matse hoto', compNote: 'Yana aiki 100% a cikin burauzarka. Hotonka ba ya barin wannan na’urar.',
    pick: 'Zaɓi hoto', sample: 'Ko yi amfani da hoton misali', quality: 'Inganci', maxWidth: 'Matsakaicin faɗi',
    before: 'Kafin', after: 'Bayan', download: 'Sauke hoton da aka matse', smaller: 'ƙarami',
    tips: 'Shawarwarin ƙarancin data', tipsNote: 'Alama abin da za ka kunna. Kiyasin ajiyar wata:',
    footer: 'Ahmad Nasir Sadiq · MercuReal Tech Solutions ne ya gina. Aikin gwaji — lambobin amfani ƙirƙira ne.',
  },
} as const

// Fictional demo usage, MB per 30 days. `save` = share a compressing proxy can cut.
const APPS = [
  { name: 'YouTube', mb: 1840, save: 0.35, color: '#ef4444', icon: '▶️' },
  { name: 'WhatsApp', mb: 920, save: 0.45, color: '#22c55e', icon: '💬' },
  { name: 'Instagram', mb: 760, save: 0.55, color: '#ec4899', icon: '📸' },
  { name: 'TikTok', mb: 690, save: 0.3, color: '#a78bfa', icon: '🎵' },
  { name: 'Chrome browsing', mb: 540, save: 0.6, color: '#f59e0b', icon: '🌐' },
  { name: 'Facebook', mb: 430, save: 0.5, color: '#3b82f6', icon: '👍' },
  { name: 'App updates', mb: 310, save: 0.05, color: '#94a3b8', icon: '⬇️' },
  { name: 'Email & docs', mb: 120, save: 0.4, color: '#14b8a6', icon: '✉️' },
]

const DAILY = [142, 168, 121, 205, 188, 264, 231, 154, 176, 198, 143, 222, 287, 240]

const TIPS = [
  { en: 'Turn off auto-play videos', ha: 'Kashe bidiyo masu kunnawa da kansu', mb: 620 },
  { en: 'Download on Wi-Fi only', ha: 'Sauke ta Wi-Fi kawai', mb: 480 },
  { en: 'Set WhatsApp media auto-download to Wi-Fi', ha: 'Saita saukar kafofin WhatsApp zuwa Wi-Fi', mb: 390 },
  { en: 'Use Lite / Go versions of apps', ha: 'Yi amfani da nau’ikan Lite / Go na manhajoji', mb: 300 },
  { en: 'Compress photos before sending', ha: 'Matse hotuna kafin aikawa', mb: 210 },
  { en: 'Turn off background app refresh', ha: 'Kashe sabunta manhajoji a baya', mb: 160 },
]

const fmt = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${Math.round(mb)} MB`)
const fmtBytes = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const L = t[lang]
  const [range, setRange] = useState<7 | 30>(30)
  const [proxy, setProxy] = useState(false)
  const [budgetGB, setBudgetGB] = useState(() => Number(localStorage.getItem('dsd-budget') ?? 5))
  const [tipsOn, setTipsOn] = useState<boolean[]>(TIPS.map(() => false))

  useEffect(() => { localStorage.setItem('dsd-budget', String(budgetGB)) }, [budgetGB])

  const factor = range / 30
  const rows = useMemo(
    () =>
      APPS.map((a) => {
        const raw = a.mb * factor
        const used = proxy ? raw * (1 - a.save) : raw
        return { ...a, raw, used }
      }).sort((a, b) => b.used - a.used),
    [factor, proxy],
  )
  const totalRaw = rows.reduce((s, r) => s + r.raw, 0)
  const totalUsed = rows.reduce((s, r) => s + r.used, 0)
  const maxRow = rows[0]?.used ?? 1

  // Budget is monthly, so always compare against the 30-day total.
  const monthUsed = APPS.reduce((s, a) => s + a.mb * (proxy ? 1 - a.save : 1), 0)
  const budgetMB = budgetGB * 1024
  const pct = Math.min(100, (monthUsed / budgetMB) * 100)
  const alert = pct >= 100 ? L.alert100 : pct >= 80 ? L.alert80 : pct >= 50 ? L.alert50 : L.alertOk
  const alertColor = pct >= 100 ? 'bg-red-500/15 text-red-300' : pct >= 80 ? 'bg-orange-500/15 text-orange-300' : pct >= 50 ? 'bg-amber-500/15 text-amber-300' : 'bg-teal-500/15 text-teal-300'

  // Donut segments
  const R = 70
  const C = 2 * Math.PI * R
  let offset = 0
  const segments = rows.map((r) => {
    const frac = totalUsed ? r.used / totalUsed : 0
    const seg = { ...r, dash: frac * C, offset: -offset * C }
    offset += frac
    return seg
  })

  const daily = DAILY.slice(range === 7 ? -7 : undefined)
  const maxDaily = Math.max(...daily)
  const points = daily.map((v, i) => `${(i / (daily.length - 1)) * 100},${36 - (v / maxDaily) * 32}`).join(' ')

  const tipsSaving = TIPS.reduce((s, tip, i) => s + (tipsOn[i] ? tip.mb : 0), 0)

  // ---- Image compressor (client-side canvas) ----
  const [quality, setQuality] = useState(0.7)
  const [maxWidth, setMaxWidth] = useState(1280)
  const [img, setImg] = useState<{ url: string; size: number; w: number; h: number } | null>(null)
  const [out, setOut] = useState<{ url: string; size: number; w: number; h: number } | null>(null)
  const sourceRef = useRef<HTMLImageElement | null>(null)

  const compress = (image: HTMLImageElement, q: number, mw: number) => {
    const scale = Math.min(1, mw / image.naturalWidth)
    const w = Math.round(image.naturalWidth * scale)
    const h = Math.round(image.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d')!.drawImage(image, 0, 0, w, h)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        setOut((prev) => {
          if (prev) URL.revokeObjectURL(prev.url)
          return { url: URL.createObjectURL(blob), size: blob.size, w, h }
        })
      },
      'image/jpeg',
      q,
    )
  }

  const loadImage = (src: string, size: number) => {
    const image = new Image()
    image.onload = () => {
      sourceRef.current = image
      setImg({ url: src, size, w: image.naturalWidth, h: image.naturalHeight })
      compress(image, quality, maxWidth)
    }
    image.src = src
  }

  const onFile = (file: File | undefined) => {
    if (file) loadImage(URL.createObjectURL(file), file.size)
  }

  const loadSample = () => {
    // Generate a colourful sample photo-like image locally — no download needed.
    const canvas = document.createElement('canvas')
    canvas.width = 1920
    canvas.height = 1280
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createLinearGradient(0, 0, 1920, 1280)
    grad.addColorStop(0, '#0ea5e9')
    grad.addColorStop(0.5, '#14b8a6')
    grad.addColorStop(1, '#f59e0b')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1920, 1280)
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `hsla(${Math.random() * 360},80%,${40 + Math.random() * 40}%,0.5)`
      ctx.beginPath()
      ctx.arc(Math.random() * 1920, Math.random() * 1280, 4 + Math.random() * 60, 0, Math.PI * 2)
      ctx.fill()
    }
    canvas.toBlob((blob) => {
      if (blob) loadImage(URL.createObjectURL(blob), blob.size)
    }, 'image/png')
  }

  useEffect(() => {
    if (sourceRef.current) compress(sourceRef.current, quality, maxWidth)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, maxWidth])

  const card = 'rounded-3xl bg-slate-900/80 ring-1 ring-white/10 p-5 sm:p-6 shadow-xl'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-10 bg-slate-950/90 backdrop-blur ring-1 ring-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-lg">💧</span>
            <span className="hidden xs:inline sm:inline">{L.title}</span>
          </div>
          <div className="flex rounded-full bg-slate-800 p-1" role="group" aria-label="Language">
            {(['en', 'ha'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold ${lang === code ? 'bg-teal-600 text-white' : 'text-slate-300'}`}
              >
                {code === 'en' ? 'EN' : 'Hausa'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <section className="animate-fade-up">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{L.title}</h1>
          <p className="mt-1 text-slate-300">{L.tagline}</p>
          <p className="mt-3 inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">⚠ {L.demo}</p>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          {([7, 30] as const).map((d) => (
            <button
              key={d}
              onClick={() => setRange(d)}
              aria-pressed={range === d}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${range === d ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'}`}
            >
              {d === 7 ? L.days7 : L.days30}
            </button>
          ))}
          <button
            onClick={() => setProxy(!proxy)}
            aria-pressed={proxy}
            className={`ml-auto min-h-11 rounded-full px-4 text-sm font-bold ${proxy ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-200'}`}
          >
            🛡️ {proxy ? L.proxyOn : L.proxyOff}
          </button>
        </div>
        <p className="-mt-2 text-sm text-slate-400">{L.proxyNote}</p>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: L.total, value: fmt(totalUsed), icon: '📊' },
            { label: L.saved, value: fmt(totalRaw - totalUsed), icon: '💾' },
            { label: L.topApp, value: rows[0] ? `${rows[0].icon} ${rows[0].name}` : '—', icon: '🏆' },
          ].map((s) => (
            <div key={s.label} className={card}>
              <p className="text-sm text-slate-400">{s.icon} {s.label}</p>
              <p className="mt-1 text-2xl font-extrabold">{s.value}</p>
            </div>
          ))}
        </section>

        <section className={`${card} grid gap-6 md:grid-cols-[220px_1fr]`}>
          <div className="mx-auto">
            <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90" role="img" aria-label={L.byApp}>
              <circle cx="90" cy="90" r={R} fill="none" stroke="#1e293b" strokeWidth="26" />
              {segments.map((s) => (
                <circle
                  key={s.name}
                  cx="90" cy="90" r={R} fill="none"
                  stroke={s.color} strokeWidth="26"
                  strokeDasharray={`${Math.max(0, s.dash - 2)} ${C}`}
                  strokeDashoffset={s.offset}
                />
              ))}
            </svg>
            <p className="-mt-28 text-center text-xl font-extrabold">{fmt(totalUsed)}</p>
            <p className="mt-16 text-center text-xs text-slate-400">{range === 7 ? L.days7 : L.days30}</p>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold">{L.byApp}</h2>
            <ul className="space-y-2.5">
              {rows.map((r) => (
                <li key={r.name}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate">{r.icon} {r.name}</span>
                    <span className="shrink-0 font-semibold">
                      {fmt(r.used)}
                      {proxy && r.raw > r.used && (
                        <span className="ml-2 text-xs font-normal text-slate-500 line-through">{fmt(r.raw)}</span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(r.used / maxRow) * 100}%`, background: r.color }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold">{L.daily}</h2>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-32 w-full" role="img" aria-label={L.daily}>
            <polygon points={`0,40 ${points} 100,40`} fill="rgba(20,184,166,0.25)" />
            <polyline points={points} fill="none" stroke="#2dd4bf" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex justify-between text-xs text-slate-400">
            <span>{Math.min(...daily)} MB</span>
            <span>{Math.max(...daily)} MB</span>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">🎯 {L.budget}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.budgetNote}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="range" min={1} max={50} step={0.5} value={budgetGB}
              onChange={(e) => setBudgetGB(Number(e.target.value))}
              aria-label={L.budget}
              className="min-w-44 flex-1 accent-teal-500"
            />
            <label className="flex items-center gap-1 text-sm">
              <input
                type="number" min={0.5} max={500} step={0.5} value={budgetGB}
                onChange={(e) => setBudgetGB(Math.max(0.5, Number(e.target.value) || 0.5))}
                aria-label={`${L.budget} (GB)`}
                className="w-20 rounded-lg bg-slate-800 px-2 py-2 ring-1 ring-white/10"
              />
              GB
            </label>
          </div>
          <div className="mt-4 h-4 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-orange-500' : pct >= 50 ? 'bg-amber-500' : 'bg-teal-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 text-sm">
            <strong>{fmt(monthUsed)}</strong> {L.of} <strong>{budgetGB} GB</strong>
            {' · '}
            {monthUsed <= budgetMB ? `${fmt(budgetMB - monthUsed)} ${L.left}` : `${fmt(monthUsed - budgetMB)} ${L.over}`}
            {` (${Math.round(pct)}%)`}
          </p>
          <p className={`mt-3 rounded-2xl px-4 py-3 text-sm font-semibold ${alertColor}`} role="status">🔔 {alert}</p>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">🖼️ {L.compressor}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.compNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="grid min-h-11 cursor-pointer place-items-center rounded-full bg-teal-600 px-5 font-semibold text-white">
              {L.pick}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            <button onClick={loadSample} className="min-h-11 rounded-full bg-slate-800 px-5 font-semibold">{L.sample}</button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              {L.quality}: <strong>{Math.round(quality * 100)}%</strong>
              <input type="range" min={0.2} max={0.95} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-1 w-full accent-teal-500" />
            </label>
            <label className="text-sm">
              {L.maxWidth}: <strong>{maxWidth}px</strong>
              <input type="range" min={320} max={2560} step={160} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className="mt-1 w-full accent-teal-500" />
            </label>
          </div>
          {img && out && (
            <div className="mt-5">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: L.before, data: img },
                  { label: L.after, data: out },
                ].map(({ label, data }) => (
                  <figure key={label} className="overflow-hidden rounded-2xl bg-slate-800">
                    <img src={data.url} alt={label} className="h-36 w-full object-cover sm:h-48" />
                    <figcaption className="p-3 text-sm">
                      <strong>{label}</strong>
                      <br />
                      {fmtBytes(data.size)}
                      {` · ${data.w}×${data.h}`}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-3 text-sm font-semibold text-teal-300">
                {out.size < img.size
                  ? `✅ ${Math.round((1 - out.size / img.size) * 100)}% ${L.smaller} — ${fmtBytes(img.size - out.size)} saved`
                  : 'ℹ️ Already small — try lower quality or width.'}
              </p>
              <a
                href={out.url}
                download="compressed.jpg"
                className="mt-3 inline-grid min-h-11 place-items-center rounded-full bg-teal-600 px-5 font-semibold text-white"
              >
                ⬇️ {L.download}
              </a>
            </div>
          )}
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">💡 {L.tips}</h2>
          <p className="mt-1 text-sm text-slate-400">
            {L.tipsNote} <strong className="text-teal-300">{fmt(tipsSaving)}</strong>
          </p>
          <ul className="mt-4 space-y-2">
            {TIPS.map((tip, i) => (
              <li key={tip.en}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl bg-slate-800/70 px-4 py-2">
                  <input
                    type="checkbox"
                    checked={tipsOn[i]}
                    onChange={() => setTipsOn(tipsOn.map((v, j) => (j === i ? !v : v)))}
                    className="h-5 w-5 shrink-0 accent-teal-500"
                  />
                  <span className="flex-1 text-sm">{lang === 'en' ? tip.en : tip.ha}</span>
                  <span className="text-sm font-semibold text-teal-300">−{fmt(tip.mb)}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <footer className="pb-4 text-center text-xs text-slate-500">{L.footer}</footer>
      </main>
    </div>
  )
}
