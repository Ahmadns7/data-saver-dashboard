import { useEffect, useMemo, useRef, useState } from 'react'

type Lang = 'en' | 'ha'
type Entry = { id: string; date: string; app: string; mb: number; sample?: boolean }

const t = {
  en: {
    title: 'MercuReal Data Saver', tagline: 'Track your real data, stay in budget, save more.',
    real: 'Your data stays on this device. Nothing is uploaded.',
    install: 'Install app', installed: 'App installed / installable from browser menu',
    overview: 'Overview', log: 'Usage log', estimator: 'Estimator', speed: 'Speed test', compressor: 'Compressor', tips: 'Tips',
    days7: '7 days', days30: '30 days', cycle: 'This cycle', total: 'Total logged', dailyAvg: 'Daily average', topApp: 'Biggest consumer', entries: 'entries',
    byApp: 'Data by app / activity', daily: 'Daily usage', empty: 'No entries yet. Add your first usage below, or load sample entries to explore.',
    loadSample: 'Load sample entries', clearSample: 'Remove samples', clearAll: 'Clear all data',
    addEntry: 'Add usage', app: 'App / activity', amount: 'Amount', date: 'Date', add: 'Add', del: 'Delete',
    quick: 'Quick add (today)', exportCsv: 'Export CSV', importJson: 'Import backup', exportJson: 'Export backup',
    budget: 'Monthly data budget', budgetNote: 'Budget counts entries in your current cycle. Saved on this device only.',
    plan: 'Plan size (GB)', cycleDay: 'Cycle starts on day', of: 'of', left: 'left', over: 'over budget',
    perDayLeft: 'Safe per day for rest of cycle', projected: 'Projected cycle total', daysLeft: 'days left in cycle',
    alert50: 'Half your budget is gone. Consider low-data mode.', alert80: '80% used — slow down on video and downloads.',
    alert100: 'Budget reached. Pause auto-downloads and big downloads.', alertOk: 'You are within budget. Keep it up.',
    notify: 'Enable budget alerts', notifyOn: 'Alerts on',
    estTitle: 'Usage estimator', estNote: 'Estimate monthly data from your daily habits. Rates are typical averages — real use varies by app and quality.',
    hoursDay: 'hours/day', perMonth: 'per month', estTotal: 'Estimated monthly total', fits: 'Fits your plan', overPlan: 'Over your plan by',
    video: 'Video streaming', videoQ: 'Video quality', social: 'Social media scrolling', browsing: 'Web browsing', music: 'Music streaming', vcall: 'Video calls', gaming: 'Online gaming',
    speedTitle: 'Speed & data test', speedNote: 'Real download test. It uses the amount of data you choose — start small on mobile data.',
    testSize: 'Test size', runTest: 'Run speed test', running: 'Testing…', latency: 'Latency', download: 'Download', upload: 'Upload',
    conn: 'Your connection', connType: 'Type', downlink: 'Browser estimate', saveData: 'Data Saver (browser)', on: 'on', off: 'off', unknown: 'unknown',
    costNote: 'At this speed, 1 GB downloads in about', minutes: 'minutes',
    compNote: 'Batch compress photos 100% on-device. Nothing uploads. Great before WhatsApp/status posting.',
    pick: 'Choose images', sampleImg: 'Sample image', quality: 'Quality', maxWidth: 'Max width', format: 'Format',
    before: 'Before', after: 'After', downloadImg: 'Download', smaller: 'smaller', totalSaved: 'Total saved',
    tipsNote: 'Tick what you will switch on. Estimated monthly saving:',
    footer: 'Built by Ahmad Nasir Sadiq · MercuReal Tech Solutions · mercurealdatasaver.gt.tc',
    offlineReady: 'Works offline after first load.',
  },
  ha: {
    title: 'MercuReal Data Saver', tagline: 'Bi diddigin datarka na gaske, ka zauna cikin kasafi, ka ajiye da yawa.',
    real: 'Bayanan ka suna zama a wannan na’urar. Ba a loda komai.',
    install: 'Sanya manhaja', installed: 'An sanya / ana iya sanyawa daga menu na burauza',
    overview: 'Taƙaitawa', log: 'Rajistar amfani', estimator: 'Mai kiyasi', speed: 'Gwajin gudu', compressor: 'Mai matse hoto', tips: 'Shawarwari',
    days7: 'Kwanaki 7', days30: 'Kwanaki 30', cycle: 'Wannan zagaye', total: 'Jimillar da aka yi rajista', dailyAvg: 'Matsakaicin yau da kullum', topApp: 'Mafi cin data', entries: 'rajista',
    byApp: 'Data ta manhaja / aiki', daily: 'Amfanin yau da kullum', empty: 'Babu rajista tukuna. Ƙara amfani na farko a ƙasa, ko loda misalai don dubawa.',
    loadSample: 'Loda misalai', clearSample: 'Cire misalai', clearAll: 'Share duk bayanai',
    addEntry: 'Ƙara amfani', app: 'Manhaja / aiki', amount: 'Adadi', date: 'Kwanan wata', add: 'Ƙara', del: 'Share',
    quick: 'Ƙarawa da sauri (yau)', exportCsv: 'Fitar da CSV', importJson: 'Shigo da ajiya', exportJson: 'Fitar da ajiya',
    budget: 'Kasafin datar wata', budgetNote: 'Kasafi yana ƙidaya rajista a zagayen ka na yanzu. Ana ajiyewa a wannan na’urar kawai.',
    plan: 'Girman tsari (GB)', cycleDay: 'Zagaye yana farawa ranar', of: 'na', left: 'ya rage', over: 'ya wuce kasafi',
    perDayLeft: 'Abin da ya dace kowace rana har ƙarshen zagaye', projected: 'Kiyasin jimillar zagaye', daysLeft: 'kwanaki suka rage a zagaye',
    alert50: 'Rabin kasafinka ya ƙare. Yi la’akari da yanayin ƙarancin data.', alert80: 'An yi amfani da 80% — rage bidiyo da saukewa.',
    alert100: 'An kai kasafi. Dakatar da saukewa ta atomatik da manyan saukewa.', alertOk: 'Kana cikin kasafi. Ci gaba da haka.',
    notify: 'Kunna gargadin kasafi', notifyOn: 'Gargadi a kunne',
    estTitle: 'Mai kiyasin amfani', estNote: 'Kiyasta datar wata daga halayen ka na yau da kullum. Ƙimar matsakaici ce — amfani na gaske ya bambanta.',
    hoursDay: 'awanni/rana', perMonth: 'kowace wata', estTotal: 'Kiyasin jimillar wata', fits: 'Ya dace da tsarinka', overPlan: 'Ya wuce tsarinka da',
    video: 'Kallon bidiyo', videoQ: 'Ingancin bidiyo', social: 'Yawo a kafafen sada zumunta', browsing: 'Yawo a yanar gizo', music: 'Sauraron waƙa', vcall: 'Kiran bidiyo', gaming: 'Wasan yanar gizo',
    speedTitle: 'Gwajin gudu da data', speedNote: 'Gwajin saukewa na gaske. Yana amfani da adadin data da ka zaɓa — fara da ƙarami a datar waya.',
    testSize: 'Girman gwaji', runTest: 'Gudanar da gwajin gudu', running: 'Ana gwaji…', latency: 'Jinkiri', download: 'Saukewa', upload: 'Lodawa',
    conn: 'Haɗin ka', connType: 'Nau’i', downlink: 'Kiyasin burauza', saveData: 'Ajiye data (burauza)', on: 'a kunne', off: 'a kashe', unknown: 'ba a sani ba',
    costNote: 'A wannan gudun, 1 GB zai sauka cikin kimanin', minutes: 'mintuna',
    compNote: 'Matse hotuna da yawa 100% a na’ura. Ba a loda komai. Yana da kyau kafin WhatsApp/status.',
    pick: 'Zaɓi hotuna', sampleImg: 'Hoton misali', quality: 'Inganci', maxWidth: 'Matsakaicin faɗi', format: 'Tsari',
    before: 'Kafin', after: 'Bayan', downloadImg: 'Sauke', smaller: 'ƙarami', totalSaved: 'Jimillar ajiyewa',
    tipsNote: 'Alama abin da za ka kunna. Kiyasin ajiyar wata:',
    footer: 'Ahmad Nasir Sadiq · MercuReal Tech Solutions ne ya gina · mercurealdatasaver.gt.tc',
    offlineReady: 'Yana aiki ba tare da intanet ba bayan lodi na farko.',
  },
} as const

const APP_PRESETS = ['YouTube', 'WhatsApp', 'Instagram', 'TikTok', 'Chrome browsing', 'Facebook', 'X (Twitter)', 'Downloads', 'App updates', 'Email & docs', 'Gaming', 'Other']
const COLORS = ['#ef4444', '#22c55e', '#ec4899', '#a78bfa', '#f59e0b', '#3b82f6', '#e2e8f0', '#14b8a6', '#94a3b8', '#f97316', '#06b6d4', '#84cc16']
const TIPS = [
  { en: 'Turn off auto-play videos', ha: 'Kashe bidiyo masu kunnawa da kansu', mb: 620 },
  { en: 'Download on Wi-Fi only', ha: 'Sauke ta Wi-Fi kawai', mb: 480 },
  { en: 'Set WhatsApp media auto-download to Wi-Fi', ha: 'Saita saukar kafofin WhatsApp zuwa Wi-Fi', mb: 390 },
  { en: 'Use Lite / Go versions of apps', ha: 'Yi amfani da nau’ikan Lite / Go na manhajoji', mb: 300 },
  { en: 'Compress photos before sending (use the tool above)', ha: 'Matse hotuna kafin aikawa (yi amfani da kayan aiki na sama)', mb: 210 },
  { en: 'Turn off background app refresh', ha: 'Kashe sabunta manhajoji a baya', mb: 160 },
  { en: 'Set video quality to 360p on mobile data', ha: 'Saita ingancin bidiyo zuwa 360p a datar waya', mb: 540 },
]

const fmt = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${Math.round(mb)} MB`)
const fmtBytes = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const todayStr = () => new Date().toISOString().slice(0, 10)
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}

function cycleRange(startDay: number) {
  const now = new Date()
  const y = now.getFullYear(), m = now.getMonth()
  const start = now.getDate() >= startDay ? new Date(y, m, startDay) : new Date(y, m - 1, startDay)
  const end = new Date(start.getFullYear(), start.getMonth() + 1, startDay)
  return { start, end, daysTotal: Math.round((end.getTime() - start.getTime()) / 864e5), daysElapsed: Math.max(1, Math.floor((now.getTime() - start.getTime()) / 864e5) + 1) }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => load('mds-lang', 'en'))
  const L = t[lang]
  const [entries, setEntries] = useState<Entry[]>(() => load('mds-entries', []))
  const [range, setRange] = useState<'7' | '30' | 'cycle'>('cycle')
  const [budgetGB, setBudgetGB] = useState<number>(() => load('mds-budget', load('dsd-budget', 5)))
  const [cycleDay, setCycleDay] = useState<number>(() => load('mds-cycle-day', 1))
  const [tipsOn, setTipsOn] = useState<boolean[]>(() => load('mds-tips', TIPS.map(() => false)))
  const [installEvt, setInstallEvt] = useState<Event | null>(null)
  const [notify, setNotify] = useState(() => 'Notification' in window && Notification.permission === 'granted')

  useEffect(() => { localStorage.setItem('mds-lang', JSON.stringify(lang)); document.documentElement.lang = lang === 'ha' ? 'ha' : 'en' }, [lang])
  useEffect(() => { localStorage.setItem('mds-entries', JSON.stringify(entries)) }, [entries])
  useEffect(() => { localStorage.setItem('mds-budget', JSON.stringify(budgetGB)) }, [budgetGB])
  useEffect(() => { localStorage.setItem('mds-cycle-day', JSON.stringify(cycleDay)) }, [cycleDay])
  useEffect(() => { localStorage.setItem('mds-tips', JSON.stringify(tipsOn)) }, [tipsOn])
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setInstallEvt(e) }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])

  const cyc = cycleRange(cycleDay)
  const [now] = useState(() => Date.now())
  const inRange = useMemo(() => {
    return entries.filter((e) => {
      const d = new Date(e.date + 'T12:00:00').getTime()
      if (range === 'cycle') return d >= cyc.start.getTime() && d < cyc.end.getTime()
      return d > now - Number(range) * 864e5 && d <= now + 864e5
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, range, cycleDay, now])

  const byApp = useMemo(() => {
    const map = new Map<string, number>()
    inRange.forEach((e) => map.set(e.app, (map.get(e.app) ?? 0) + e.mb))
    return [...map.entries()].map(([name, mb], i) => ({ name, mb, color: COLORS[i % COLORS.length] })).sort((a, b) => b.mb - a.mb)
  }, [inRange])
  const total = inRange.reduce((s, e) => s + e.mb, 0)
  const rangeDays = range === 'cycle' ? cyc.daysElapsed : Number(range)
  const maxRow = byApp[0]?.mb ?? 1

  const dailyMap = useMemo(() => {
    const map = new Map<string, number>()
    inRange.forEach((e) => map.set(e.date, (map.get(e.date) ?? 0) + e.mb))
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-30)
  }, [inRange])
  const maxDaily = Math.max(1, ...dailyMap.map(([, v]) => v))
  const points = dailyMap.length > 1 ? dailyMap.map(([, v], i) => `${(i / (dailyMap.length - 1)) * 100},${36 - (v / maxDaily) * 32}`).join(' ') : ''

  // Budget (always current cycle)
  const cycleUsed = entries.filter((e) => { const d = new Date(e.date + 'T12:00:00').getTime(); return d >= cyc.start.getTime() && d < cyc.end.getTime() }).reduce((s, e) => s + e.mb, 0)
  const budgetMB = budgetGB * 1024
  const pct = budgetMB ? Math.min(100, (cycleUsed / budgetMB) * 100) : 0
  const daysLeft = Math.max(0, cyc.daysTotal - cyc.daysElapsed)
  const safePerDay = daysLeft > 0 ? Math.max(0, budgetMB - cycleUsed) / daysLeft : Math.max(0, budgetMB - cycleUsed)
  const projected = (cycleUsed / cyc.daysElapsed) * cyc.daysTotal
  const alert = pct >= 100 ? L.alert100 : pct >= 80 ? L.alert80 : pct >= 50 ? L.alert50 : L.alertOk
  const alertColor = pct >= 100 ? 'bg-red-500/15 text-red-300' : pct >= 80 ? 'bg-orange-500/15 text-orange-300' : pct >= 50 ? 'bg-amber-500/15 text-amber-300' : 'bg-teal-500/15 text-teal-300'

  const maybeNotify = (usedAfter: number) => {
    if (!notify || budgetMB === 0) return
    const p = (usedAfter / budgetMB) * 100
    if (p >= 80) new Notification('MercuReal Data Saver', { body: `${Math.round(p)}% — ${fmt(usedAfter)} / ${budgetGB} GB`, icon: '/icons/icon-192.png' })
  }

  // ---- entry form ----
  const [formApp, setFormApp] = useState(APP_PRESETS[0])
  const [formAmt, setFormAmt] = useState('')
  const [formUnit, setFormUnit] = useState<'MB' | 'GB'>('MB')
  const [formDate, setFormDate] = useState(todayStr())
  const addEntry = (app: string, mb: number, date = todayStr()) => {
    if (!app.trim() || !(mb > 0)) return
    setEntries((prev) => [{ id: uid(), date, app: app.trim(), mb: Math.round(mb * 10) / 10 }, ...prev])
    maybeNotify(cycleUsed + mb)
  }
  const loadSamples = () => {
    const base: [string, number][] = [['YouTube', 1840], ['WhatsApp', 920], ['Instagram', 760], ['TikTok', 690], ['Chrome browsing', 540], ['Facebook', 430], ['App updates', 310], ['Email & docs', 120]]
    const out: Entry[] = []
    base.forEach(([app, mb]) => {
      for (let d = 0; d < 10; d++) {
        const date = new Date(Date.now() - d * 3 * 864e5).toISOString().slice(0, 10)
        out.push({ id: uid() + app + d, date, app, mb: Math.round((mb / 10) * (0.6 + Math.random() * 0.8)), sample: true })
      }
    })
    setEntries((prev) => [...out, ...prev.filter((e) => !e.sample)])
  }
  const download = (name: string, content: string, type: string) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const exportCsv = () => download('mercureal-data-saver.csv', 'date,app,mb\n' + entries.map((e) => {
    // Neutralise spreadsheet formula injection (=, +, -, @ at cell start) in app names.
    const app = /^[=+\-@\t\r]/.test(e.app) ? "'" + e.app : e.app
    return `${e.date},"${app.replaceAll('"', '""')}",${Number(e.mb) || 0}`
  }).join('\n'), 'text/csv')
  const exportJson = () => download('mercureal-data-saver-backup.json', JSON.stringify({ entries, budgetGB, cycleDay }, null, 2), 'application/json')
  const importJson = async (f: File | undefined) => {
    if (!f) return
    try {
      const data = JSON.parse(await f.text())
      if (Array.isArray(data.entries)) {
        // Rebuild entries field-by-field: imported JSON is untrusted.
        setEntries(data.entries.slice(0, 5000).flatMap((e: unknown) => {
          if (!e || typeof e !== 'object') return []
          const x = e as Record<string, unknown>
          const mb = typeof x.mb === 'number' && Number.isFinite(x.mb) ? Math.min(Math.max(x.mb, 0), 1e7) : NaN
          if (typeof x.app !== 'string' || typeof x.date !== 'string' || Number.isNaN(mb)) return []
          return [{ id: typeof x.id === 'string' ? x.id.slice(0, 64) : uid(), date: x.date.slice(0, 32), app: x.app.slice(0, 120), mb, sample: x.sample === true }]
        }))
      }
      if (typeof data.budgetGB === 'number' && Number.isFinite(data.budgetGB)) setBudgetGB(Math.min(Math.max(data.budgetGB, 0), 100000))
      if (typeof data.cycleDay === 'number' && Number.isFinite(data.cycleDay)) setCycleDay(Math.min(Math.max(Math.round(data.cycleDay), 1), 31))
    } catch { /* invalid file ignored */ }
  }

  // ---- estimator ----
  const [est, setEst] = useState(() => load('mds-est', { video: 1, social: 1.5, browsing: 1, music: 0.5, vcall: 0.3, gaming: 0, quality: '360' }))
  useEffect(() => { localStorage.setItem('mds-est', JSON.stringify(est)) }, [est])
  const VIDEO_RATES: Record<string, number> = { '144': 90, '360': 270, '480': 450, '720': 900, '1080': 1800 }
  const estRows = [
    { key: 'video' as const, label: L.video, rate: VIDEO_RATES[est.quality] },
    { key: 'social' as const, label: L.social, rate: 150 },
    { key: 'browsing' as const, label: L.browsing, rate: 60 },
    { key: 'music' as const, label: L.music, rate: 60 },
    { key: 'vcall' as const, label: L.vcall, rate: 300 },
    { key: 'gaming' as const, label: L.gaming, rate: 100 },
  ]
  const estMonthly = estRows.reduce((s, r) => s + est[r.key] * r.rate * 30, 0)

  // ---- speed test ----
  const [testMB, setTestMB] = useState(5)
  const [speed, setSpeed] = useState<{ latency?: number; down?: number; up?: number; error?: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; saveData?: boolean } }).connection
  const runSpeed = async () => {
    setTesting(true); setSpeed(null)
    try {
      const pings: number[] = []
      for (let i = 0; i < 4; i++) {
        const s = performance.now()
        await fetch(`https://speed.cloudflare.com/__down?bytes=0&r=${Math.random()}`, { cache: 'no-store' })
        pings.push(performance.now() - s)
      }
      const latency = Math.round(Math.min(...pings))
      const bytes = testMB * 1024 * 1024
      const start = performance.now()
      const res = await fetch(`https://speed.cloudflare.com/__down?bytes=${bytes}&r=${Math.random()}`, { cache: 'no-store' })
      const reader = res.body!.getReader()
      let got = 0
      for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length }
      const down = (got * 8) / ((performance.now() - start) / 1000) / 1e6
      let up: number | undefined
      try {
        const payload = new Blob([new Uint8Array(Math.min(bytes, 2 * 1024 * 1024))])
        const us = performance.now()
        await fetch('https://speed.cloudflare.com/__up', { method: 'POST', body: payload, cache: 'no-store' })
        up = (payload.size * 8) / ((performance.now() - us) / 1000) / 1e6
      } catch { up = undefined }
      setSpeed({ latency, down, up })
      addEntry('Speed test', got / 1024 / 1024)
    } catch {
      setSpeed({ error: lang === 'en' ? 'Test failed — check your connection and try a smaller size.' : 'Gwajin ya gaza — duba haɗin ka ka gwada ƙarami.' })
    } finally { setTesting(false) }
  }

  // ---- batch compressor ----
  const [quality, setQuality] = useState(0.7)
  const [maxWidth, setMaxWidth] = useState(1280)
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg')
  type Comp = { id: string; name: string; beforeUrl: string; beforeSize: number; afterUrl: string; afterSize: number; w: number; h: number }
  const [comps, setComps] = useState<Comp[]>([])
  const sources = useRef<Map<string, { img: HTMLImageElement; name: string; url: string; size: number }>>(new Map())

  const compressOne = (id: string) => {
    const src = sources.current.get(id); if (!src) return
    const scale = Math.min(1, maxWidth / src.img.naturalWidth)
    const w = Math.round(src.img.naturalWidth * scale), h = Math.round(src.img.naturalHeight * scale)
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
    canvas.getContext('2d')!.drawImage(src.img, 0, 0, w, h)
    canvas.toBlob((blob) => {
      if (!blob) return
      setComps((prev) => {
        const next = prev.filter((c) => c.id !== id)
        const old = prev.find((c) => c.id === id); if (old) URL.revokeObjectURL(old.afterUrl)
        return [...next, { id, name: src.name, beforeUrl: src.url, beforeSize: src.size, afterUrl: URL.createObjectURL(blob), afterSize: blob.size, w, h }]
      })
    }, format, quality)
  }
  const addImages = (files: FileList | File[]) => {
    ;[...files].slice(0, 20).forEach((file) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => { const id = uid(); sources.current.set(id, { img, name: file.name, url, size: file.size }); compressOne(id) }
      img.src = url
    })
  }
  const loadSampleImg = () => {
    const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1280
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createLinearGradient(0, 0, 1920, 1280)
    grad.addColorStop(0, '#0ea5e9'); grad.addColorStop(0.5, '#14b8a6'); grad.addColorStop(1, '#f59e0b')
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1920, 1280)
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `hsla(${Math.random() * 360},80%,${40 + Math.random() * 40}%,0.5)`; ctx.beginPath(); ctx.arc(Math.random() * 1920, Math.random() * 1280, 4 + Math.random() * 60, 0, Math.PI * 2); ctx.fill() }
    canvas.toBlob((blob) => { if (blob) addImages([new File([blob], 'sample.png', { type: 'image/png' })]) }, 'image/png')
  }
  useEffect(() => { sources.current.forEach((_, id) => compressOne(id)) }, [quality, maxWidth, format]) // eslint-disable-line react-hooks/exhaustive-deps
  const compSaved = comps.reduce((s, c) => s + Math.max(0, c.beforeSize - c.afterSize), 0)
  const tipsSaving = TIPS.reduce((s, tip, i) => s + (tipsOn[i] ? tip.mb : 0), 0)

  const card = 'rounded-3xl bg-slate-900/80 ring-1 ring-white/10 p-5 sm:p-6 shadow-xl scroll-mt-32'
  const btn = 'min-h-11 rounded-full px-4 text-sm font-semibold'
  const input = 'min-h-11 rounded-xl bg-slate-800 px-3 py-2 ring-1 ring-white/10 text-slate-100'

  // Donut
  const R = 70, C = 2 * Math.PI * R
  const segments = byApp.reduce<{ name: string; mb: number; color: string; dash: number; offset: number }[]>((acc, r) => {
    const frac = total ? r.mb / total : 0
    const prev = acc.reduce((s, x) => s + x.dash, 0)
    return [...acc, { ...r, dash: frac * C, offset: -prev }]
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-10 bg-slate-950/90 backdrop-blur ring-1 ring-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-bold">
            <img src="/icons/icon-192.png" alt="" className="h-9 w-9 rounded-xl" />
            <span>{L.title}</span>
          </div>
          <div className="flex items-center gap-2">
            {installEvt && (
              <button className={`${btn} bg-teal-600 text-white`} onClick={async () => { const e = installEvt as Event & { prompt: () => void }; e.prompt(); setInstallEvt(null) }}>
                ⬇️ {L.install}
              </button>
            )}
            <div className="flex rounded-full bg-slate-800 p-1" role="group" aria-label="Language">
              {(['en', 'ha'] as Lang[]).map((code) => (
                <button key={code} onClick={() => setLang(code)} aria-pressed={lang === code}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold ${lang === code ? 'bg-teal-600 text-white' : 'text-slate-300'}`}>
                  {code === 'en' ? 'EN' : 'Hausa'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2 text-sm">
          {[['#overview', L.overview], ['#log', L.log], ['#estimator', L.estimator], ['#speed', L.speed], ['#compressor', L.compressor], ['#tips', L.tips]].map(([href, label]) => (
            <a key={href} href={href} className="whitespace-nowrap rounded-full bg-slate-800 px-3 py-2 font-semibold text-slate-200">{label}</a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <section className="animate-fade-up">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{L.title}</h1>
          <p className="mt-1 text-slate-300">{L.tagline}</p>
          <p className="mt-3 inline-block rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300">🔒 {L.real} {L.offlineReady}</p>
        </section>

        <section id="overview" className="scroll-mt-32 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['7', '30', 'cycle'] as const).map((r) => (
              <button key={r} onClick={() => setRange(r)} aria-pressed={range === r}
                className={`${btn} ${range === r ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
                {r === '7' ? L.days7 : r === '30' ? L.days30 : L.cycle}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: L.total, value: fmt(total), icon: '📊', sub: `${inRange.length} ${L.entries}` },
              { label: L.dailyAvg, value: fmt(total / Math.max(1, rangeDays)), icon: '📅', sub: '' },
              { label: L.topApp, value: byApp[0]?.name ?? '—', icon: '🏆', sub: byApp[0] ? fmt(byApp[0].mb) : '' },
            ].map((s) => (
              <div key={s.label} className={card}>
                <p className="text-sm text-slate-400">{s.icon} {s.label}</p>
                <p className="mt-1 truncate text-2xl font-extrabold">{s.value}</p>
                {s.sub && <p className="text-xs text-slate-500">{s.sub}</p>}
              </div>
            ))}
          </div>

          {total === 0 ? (
            <div className={`${card} text-center`}>
              <p className="text-slate-300">{L.empty}</p>
              <button onClick={loadSamples} className={`${btn} mt-4 bg-teal-600 text-white`}>{L.loadSample}</button>
            </div>
          ) : (
            <>
              <div className={`${card} grid gap-6 md:grid-cols-[220px_1fr]`}>
                <div className="mx-auto">
                  <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90" role="img" aria-label={L.byApp}>
                    <circle cx="90" cy="90" r={R} fill="none" stroke="#1e293b" strokeWidth="26" />
                    {segments.map((s) => (
                      <circle key={s.name} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
                        strokeDasharray={`${Math.max(0, s.dash - 2)} ${C}`} strokeDashoffset={s.offset} />
                    ))}
                  </svg>
                  <p className="-mt-28 text-center text-xl font-extrabold">{fmt(total)}</p>
                  <p className="mt-16 text-center text-xs text-slate-400">{range === 'cycle' ? L.cycle : range === '7' ? L.days7 : L.days30}</p>
                </div>
                <div>
                  <h2 className="mb-3 text-lg font-bold">{L.byApp}</h2>
                  <ul className="space-y-2.5">
                    {byApp.map((r) => (
                      <li key={r.name}>
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="min-w-0 truncate">{r.name}</span>
                          <span className="shrink-0 font-semibold">{fmt(r.mb)} <span className="text-xs font-normal text-slate-500">{total ? Math.round((r.mb / total) * 100) : 0}%</span></span>
                        </div>
                        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(r.mb / maxRow) * 100}%`, background: r.color }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {dailyMap.length > 1 && (
                <div className={card}>
                  <h2 className="mb-3 text-lg font-bold">{L.daily}</h2>
                  <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-32 w-full" role="img" aria-label={L.daily}>
                    <polygon points={`0,40 ${points} 100,40`} fill="rgba(20,184,166,0.25)" />
                    <polyline points={points} fill="none" stroke="#2dd4bf" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="flex justify-between text-xs text-slate-400"><span>{dailyMap[0][0]}</span><span>{fmt(maxDaily)} max</span><span>{dailyMap[dailyMap.length - 1][0]}</span></div>
                </div>
              )}
            </>
          )}
        </section>

        <section id="log" className={card}>
          <h2 className="text-lg font-bold">📝 {L.addEntry}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
            <label className="text-sm">{L.app}
              <input list="apps" value={formApp} onChange={(e) => setFormApp(e.target.value)} className={`${input} mt-1 w-full`} />
              <datalist id="apps">{APP_PRESETS.map((a) => <option key={a} value={a} />)}</datalist>
            </label>
            <label className="text-sm">{L.amount}
              <span className="mt-1 flex gap-1">
                <input type="number" min={0} step="any" value={formAmt} onChange={(e) => setFormAmt(e.target.value)} className={`${input} w-24`} placeholder="250" />
                <select value={formUnit} onChange={(e) => setFormUnit(e.target.value as 'MB' | 'GB')} className={input} aria-label="Unit">
                  <option>MB</option><option>GB</option>
                </select>
              </span>
            </label>
            <label className="text-sm">{L.date}
              <input type="date" value={formDate} max={todayStr()} onChange={(e) => setFormDate(e.target.value)} className={`${input} mt-1 w-full`} />
            </label>
            <button className={`${btn} self-end bg-teal-600 text-white`}
              onClick={() => { addEntry(formApp, Number(formAmt) * (formUnit === 'GB' ? 1024 : 1), formDate); setFormAmt('') }}>
              + {L.add}
            </button>
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-300">{L.quick}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[['YouTube', 100], ['WhatsApp', 50], ['Instagram', 50], ['TikTok', 100], ['Chrome browsing', 50], ['Downloads', 500]].map(([app, mb]) => (
              <button key={app as string} onClick={() => addEntry(app as string, mb as number)} className={`${btn} bg-slate-800 text-slate-200`}>
                {app} +{mb} MB
              </button>
            ))}
          </div>
          {entries.length > 0 && (
            <>
              <ul className="mt-5 max-h-72 space-y-2 overflow-y-auto pr-1">
                {[...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50).map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-slate-800/70 px-4 py-2 text-sm">
                    <span className="flex-1 truncate"><strong>{e.app}</strong>{e.sample && <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">sample</span>}<br /><span className="text-xs text-slate-400">{e.date}</span></span>
                    <span className="font-semibold">{fmt(e.mb)}</span>
                    <button aria-label={`${L.del} ${e.app}`} onClick={() => setEntries(entries.filter((x) => x.id !== e.id))} className="min-h-11 min-w-11 rounded-full bg-slate-700">🗑️</button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={exportCsv} className={`${btn} bg-slate-800`}>{L.exportCsv}</button>
                <button onClick={exportJson} className={`${btn} bg-slate-800`}>{L.exportJson}</button>
                <label className={`${btn} grid cursor-pointer place-items-center bg-slate-800`}>{L.importJson}
                  <input type="file" accept="application/json" className="sr-only" onChange={(e) => importJson(e.target.files?.[0])} />
                </label>
                {entries.some((e) => e.sample) && <button onClick={() => setEntries(entries.filter((e) => !e.sample))} className={`${btn} bg-amber-600/80 text-white`}>{L.clearSample}</button>}
                <button onClick={() => { if (confirm(L.clearAll + '?')) setEntries([]) }} className={`${btn} bg-red-600/80 text-white`}>{L.clearAll}</button>
              </div>
            </>
          )}
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">🎯 {L.budget}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.budgetNote}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">{L.plan}
              <span className="mt-1 flex items-center gap-2">
                <input type="range" min={0.5} max={100} step={0.5} value={Math.min(100, budgetGB)} onChange={(e) => setBudgetGB(Number(e.target.value))} className="flex-1 accent-teal-500" aria-label={L.plan} />
                <input type="number" min={0.1} max={1000} step={0.5} value={budgetGB} onChange={(e) => setBudgetGB(Math.max(0.1, Number(e.target.value) || 0.1))} className={`${input} w-20`} aria-label={`${L.plan} value`} />
              </span>
            </label>
            <label className="text-sm">{L.cycleDay}
              <select value={cycleDay} onChange={(e) => setCycleDay(Number(e.target.value))} className={`${input} mt-1 w-full`}>
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 h-4 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-orange-500' : pct >= 50 ? 'bg-amber-500' : 'bg-teal-500'}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm"><strong>{fmt(cycleUsed)}</strong> {L.of} <strong>{budgetGB} GB</strong> · {cycleUsed <= budgetMB ? `${fmt(budgetMB - cycleUsed)} ${L.left}` : `${fmt(cycleUsed - budgetMB)} ${L.over}`} ({Math.round(pct)}%)</p>
          <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-800/70 p-3"><p className="text-slate-400">{L.perDayLeft}</p><p className="text-lg font-bold">{fmt(safePerDay)}</p></div>
            <div className="rounded-2xl bg-slate-800/70 p-3"><p className="text-slate-400">{L.projected}</p><p className={`text-lg font-bold ${projected > budgetMB ? 'text-red-300' : 'text-teal-300'}`}>{fmt(projected)}</p></div>
            <div className="rounded-2xl bg-slate-800/70 p-3"><p className="text-slate-400">{L.daysLeft}</p><p className="text-lg font-bold">{daysLeft}</p></div>
          </div>
          <p className={`mt-3 rounded-2xl px-4 py-3 text-sm font-semibold ${alertColor}`} role="status">🔔 {alert}</p>
          {'Notification' in window && (
            <button disabled={notify} onClick={async () => setNotify((await Notification.requestPermission()) === 'granted')} className={`${btn} mt-3 ${notify ? 'bg-teal-700 text-white' : 'bg-slate-800'}`}>
              {notify ? `✅ ${L.notifyOn}` : `🔔 ${L.notify}`}
            </button>
          )}
        </section>

        <section id="estimator" className={card}>
          <h2 className="text-lg font-bold">🧮 {L.estTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.estNote}</p>
          <label className="mt-4 block text-sm">{L.videoQ}
            <select value={est.quality} onChange={(e) => setEst({ ...est, quality: e.target.value })} className={`${input} mt-1 w-full sm:w-56`}>
              {Object.entries(VIDEO_RATES).map(([q, r]) => <option key={q} value={q}>{q}p · ~{r} MB/hour</option>)}
            </select>
          </label>
          <div className="mt-4 space-y-4">
            {estRows.map((r) => (
              <div key={r.key}>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>{r.label} <span className="text-slate-500">(~{r.rate} MB/h)</span></span>
                  <span><strong>{est[r.key]}</strong> {L.hoursDay} · <strong className="text-teal-300">{fmt(est[r.key] * r.rate * 30)}</strong>/{L.perMonth}</span>
                </div>
                <input type="range" min={0} max={8} step={0.25} value={est[r.key]} aria-label={r.label}
                  onChange={(e) => setEst({ ...est, [r.key]: Number(e.target.value) })} className="mt-1 w-full accent-teal-500" />
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-2xl bg-slate-800/70 px-4 py-3">
            {L.estTotal}: <strong className="text-xl">{fmt(estMonthly)}</strong>
            <span className={`ml-3 font-semibold ${estMonthly <= budgetMB ? 'text-teal-300' : 'text-red-300'}`}>
              {estMonthly <= budgetMB ? `✅ ${L.fits} (${budgetGB} GB)` : `⚠️ ${L.overPlan} ${fmt(estMonthly - budgetMB)}`}
            </span>
          </p>
        </section>

        <section id="speed" className={card}>
          <h2 className="text-lg font-bold">⚡ {L.speedTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.speedNote}</p>
          {conn && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-slate-800 px-3 py-1.5">{L.connType}: <strong>{conn.effectiveType ?? L.unknown}</strong></span>
              {conn.downlink !== undefined && <span className="rounded-full bg-slate-800 px-3 py-1.5">{L.downlink}: <strong>~{conn.downlink} Mbps</strong></span>}
              <span className="rounded-full bg-slate-800 px-3 py-1.5">{L.saveData}: <strong>{conn.saveData ? L.on : L.off}</strong></span>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">{L.testSize}:</span>
            {[1, 5, 10, 25].map((mb) => (
              <button key={mb} onClick={() => setTestMB(mb)} aria-pressed={testMB === mb} className={`${btn} ${testMB === mb ? 'bg-teal-600 text-white' : 'bg-slate-800'}`}>{mb} MB</button>
            ))}
            <button onClick={runSpeed} disabled={testing} className={`${btn} ml-auto bg-teal-600 font-bold text-white disabled:opacity-50`}>
              {testing ? L.running : `▶️ ${L.runTest}`}
            </button>
          </div>
          {speed?.error && <p className="mt-3 rounded-2xl bg-red-500/15 px-4 py-3 text-sm text-red-300" role="alert">{speed.error}</p>}
          {speed && !speed.error && (
            <>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[
                  { label: L.latency, value: speed.latency !== undefined ? `${speed.latency} ms` : '—' },
                  { label: L.download, value: speed.down ? `${speed.down.toFixed(1)} Mbps` : '—' },
                  { label: L.upload, value: speed.up ? `${speed.up.toFixed(1)} Mbps` : '—' },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl bg-slate-800/70 p-3"><p className="text-xs text-slate-400">{s.label}</p><p className="mt-1 text-lg font-extrabold sm:text-2xl">{s.value}</p></div>
                ))}
              </div>
              {speed.down ? <p className="mt-3 text-sm text-slate-300">{L.costNote} <strong>{Math.max(0.1, (1024 * 8) / speed.down / 60).toFixed(1)} {L.minutes}</strong>.</p> : null}
            </>
          )}
        </section>

        <section id="compressor" className={card}>
          <h2 className="text-lg font-bold">🖼️ {L.compressor}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.compNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="grid min-h-11 cursor-pointer place-items-center rounded-full bg-teal-600 px-5 font-semibold text-white">
              {L.pick}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => e.target.files && addImages(e.target.files)} />
            </label>
            <button onClick={loadSampleImg} className={`${btn} bg-slate-800`}>{L.sampleImg}</button>
            {comps.length > 0 && <span className="grid place-items-center rounded-full bg-teal-500/15 px-4 text-sm font-bold text-teal-300">{L.totalSaved}: {fmtBytes(compSaved)}</span>}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="text-sm">{L.quality}: <strong>{Math.round(quality * 100)}%</strong>
              <input type="range" min={0.2} max={0.95} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-1 w-full accent-teal-500" />
            </label>
            <label className="text-sm">{L.maxWidth}: <strong>{maxWidth}px</strong>
              <input type="range" min={320} max={2560} step={160} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className="mt-1 w-full accent-teal-500" />
            </label>
            <label className="text-sm">{L.format}
              <select value={format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp')} className={`${input} mt-1 w-full`}>
                <option value="image/jpeg">JPEG</option><option value="image/webp">WebP (smaller)</option>
              </select>
            </label>
          </div>
          {comps.length > 0 && (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {comps.map((c) => (
                <li key={c.id} className="overflow-hidden rounded-2xl bg-slate-800">
                  <img src={c.afterUrl} alt={c.name} className="h-36 w-full object-cover" />
                  <div className="p-3 text-sm">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="text-slate-400">{L.before} {fmtBytes(c.beforeSize)} → {L.after} <strong className="text-teal-300">{fmtBytes(c.afterSize)}</strong> · {c.w}×{c.h}
                      {c.afterSize < c.beforeSize && <> · {Math.round((1 - c.afterSize / c.beforeSize) * 100)}% {L.smaller}</>}</p>
                    <a href={c.afterUrl} download={c.name.replace(/\.[^.]+$/, '') + '-small.' + (format === 'image/webp' ? 'webp' : 'jpg')}
                      className="mt-2 inline-grid min-h-11 place-items-center rounded-full bg-teal-600 px-4 font-semibold text-white">⬇️ {L.downloadImg}</a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="tips" className={card}>
          <h2 className="text-lg font-bold">💡 {L.tips}</h2>
          <p className="mt-1 text-sm text-slate-400">{L.tipsNote} <strong className="text-teal-300">{fmt(tipsSaving)}</strong></p>
          <ul className="mt-4 space-y-2">
            {TIPS.map((tip, i) => (
              <li key={tip.en}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl bg-slate-800/70 px-4 py-2">
                  <input type="checkbox" checked={tipsOn[i] ?? false}
                    onChange={() => setTipsOn(TIPS.map((_, j) => (j === i ? !(tipsOn[j] ?? false) : (tipsOn[j] ?? false))))}
                    className="h-5 w-5 shrink-0 accent-teal-500" />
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
