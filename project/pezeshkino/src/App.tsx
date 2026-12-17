import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const paths = {
  cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', pulse: 'M2 12h5l3-7 4 14 3-7h5', heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z', search: 'M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z', left: 'M19 12H5m7 7-7-7 7-7', right: 'M5 12h14m-7-7 7 7-7 7', down: 'm6 9 6 6 6-6', calendar: 'M8 2v4m8-4v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Zm4 11 2 2 4-4', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m22 0v-2a4 4 0 0 0-3-4m-3-12a4 4 0 0 1 0 8m-5-4a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', moon: 'M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z', sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-3 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', shield: 'M12 22s7-4 7-10V5l-7-3-7 3v7c0 6 7 10 7 10Zm-3-10 2 2 4-4', star: 'm12 2 3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.7 6.7-1z', clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', skin: 'M12 21c4 0 7-3 7-7 0-4-7-11-7-11s-7 7-7 11c0 4 3 7 7 7Zm-3-6c0 2 1 3 3 3', bone: 'M6 8a3 3 0 1 1 2-4l8 8a3 3 0 1 1 4 4 3 3 0 1 1-4 4l-8-8a3 3 0 1 1-2-4Z', baby: 'M12 3c4 0 7 3 7 7a2 2 0 0 1 0 4 7 7 0 0 1-14 0 2 2 0 0 1 0-4c0-4 3-7 7-7Zm-3 9h.01m6 0h.01m-5 4q2 2 4 0m-2-13q-2 3 1 4', brain: 'M12 5a3 3 0 0 0-6-1 4 4 0 0 0-3 5 4 4 0 0 0 0 6 4 4 0 0 0 3 5 3 3 0 0 0 6-1m0-14a3 3 0 0 1 6-1 4 4 0 0 1 3 5 4 4 0 0 1 0 6 4 4 0 0 1-3 5 3 3 0 0 1-6-1m0-14v14M6 9l2 2m8 0 2-2M6 16l2-2m8 0 2 2', tooth: 'M12 5c4-3 9-1 8 4l-3 11c-.5 2-3 2-3 0l-.5-5a1.5 1.5 0 0 0-3 0L10 20c0 2-2.5 2-3 0L4 9c-1-5 4-7 8-4Zm0 0 3 2', check: 'm5 12 4 4L19 6', filter: 'M4 7h16M7 12h10m-7 5h4M7 5v4m9 1v4m-4 1v4', menu: 'M3 6h18M3 12h18M3 18h18', close: 'm6 6 12 12M18 6 6 18', video: 'M15 9l6-3v12l-6-3M3 6h12v12H3z', hospital: 'M3 22V6h18v16M1 22h22M10 22v-5h4v5M12 8v6m-3-3h6', chat: 'M21 11a8 8 0 0 1-8 8H4l1.5-3A8 8 0 1 1 21 11Z', lock: 'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3m-4 5v2', settings: 'M12 8v8m-4-4h8M3 5h18M3 19h18', info: 'M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', grid: 'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
}
type IconName = keyof typeof paths
function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
const wrap = 'mx-auto w-full max-w-[1328px] px-4 sm:px-8 xl:px-12'
const panel = 'rounded-2xl border border-line bg-panel shadow-card'
const field = 'min-h-12 w-full min-w-0 rounded-xl border border-line bg-page px-3.5 text-sm text-ink placeholder:text-muted focus-visible:outline-accent'
const baseBtn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-accent'
const tones = { main: 'bg-primary text-white hover:bg-[#075950]', soft: 'bg-soft text-accent hover:ring-1 hover:ring-accent', outline: 'border border-line bg-panel text-ink hover:border-accent hover:text-accent', plain: 'text-accent hover:bg-soft' }
function Button({ children, onClick, tone = 'main', type = 'button', disabled, className = '' }: { children: ReactNode; onClick?: () => void; tone?: keyof typeof tones; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`${baseBtn} ${tones[tone]} ${className}`}>{children}</button>
}
function IconButton({ icon, label, onClick, pressed, disabled }: { icon: IconName; label: string; onClick: () => void; pressed?: boolean; disabled?: boolean }) {
  return <button type="button" aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onClick} className={`grid size-11 shrink-0 place-items-center rounded-xl border border-line transition hover:border-accent hover:text-accent disabled:opacity-45 ${pressed ? 'bg-soft text-accent [&_svg]:fill-current' : 'bg-panel text-muted'}`}><Icon name={icon} size={19} /></button>
}
const fa = (value: number) => value.toLocaleString('fa-IR')
const ascii = (value: string) => value.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) % 16))
const localDate = (value: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(value)
const dateLabel = (d: Date) => localDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12)
const today = addDays(new Date(), 0)
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const specs: { name: string; icon: IconName; colors: string }[] = [
  { name: 'قلب و عروق', icon: 'heart', colors: 'bg-[#fdecee] text-[#a2424f]' },
  { name: 'پوست و مو', icon: 'skin', colors: 'bg-[#f1ebff] text-[#674b9a]' },
  { name: 'ارتوپدی', icon: 'bone', colors: 'bg-[#e8f3ff] text-[#32648b]' },
  { name: 'کودکان', icon: 'baby', colors: 'bg-[#fff1e2] text-[#9d531c]' },
  { name: 'مغز و اعصاب', icon: 'brain', colors: 'bg-[#e7f6f0] text-[#26755d]' },
  { name: 'دندانپزشکی', icon: 'tooth', colors: 'bg-[#e7f5fa] text-[#246c85]' },
]
const cities = ['تهران', 'شیراز', 'اصفهان', 'مشهد']
const doctors = [
  { id: 1, name: 'دکتر امیرحسین راد', spec: 0, city: 'تهران', gender: 'آقا', rating: 4.9, reviews: 128, years: 15, clinic: 'کلینیک قلب آتیه', address: 'شهرک غرب، بلوار فرحزادی، پلاک ۲۸', price: 380000, photo: 0, delay: 0 },
  { id: 2, name: 'دکتر سارا احمدی', spec: 1, city: 'تهران', gender: 'خانم', rating: 4.8, reviews: 96, years: 12, clinic: 'کلینیک پوست سپید', address: 'ونک، خیابان خدامی، پلاک ۱۹', price: 320000, photo: 1, delay: 1 },
  { id: 3, name: 'دکتر مهدی کریمی', spec: 2, city: 'شیراز', gender: 'آقا', rating: 4.7, reviews: 84, years: 17, clinic: 'درمانگاه پارس', address: 'خیابان زند، ساختمان پزشکان پارس', price: 350000, photo: 2, delay: 2 },
  { id: 4, name: 'دکتر نازنین شریفی', spec: 3, city: 'تهران', gender: 'خانم', rating: 4.9, reviews: 112, years: 10, clinic: 'کلینیک کودکان بهار', address: 'سعادت‌آباد، میدان کاج، پلاک ۱۲', price: 290000, photo: 3, delay: 0 },
  { id: 5, name: 'دکتر آرش حسینی', spec: 4, city: 'اصفهان', gender: 'آقا', rating: 4.6, reviews: 62, years: 11, clinic: 'مرکز درمانی مهر', address: 'خیابان توحید، ساختمان مهر', price: 410000, delay: 4 },
  { id: 6, name: 'دکتر مهسا عباسی', spec: 5, city: 'مشهد', gender: 'خانم', rating: 4.8, reviews: 73, years: 8, clinic: 'کلینیک دندان آبان', address: 'بلوار سجاد، خیابان بهارستان', price: 270000, delay: 1 },
  { id: 7, name: 'دکتر پویا بهرامی', spec: 0, city: 'مشهد', gender: 'آقا', rating: 4.5, reviews: 42, years: 9, clinic: 'کلینیک امید', address: 'بلوار وکیل‌آباد، ساختمان امید', price: 315000, delay: 5 },
  { id: 8, name: 'دکتر لیلا نادری', spec: 1, city: 'اصفهان', gender: 'خانم', rating: 4.9, reviews: 105, years: 14, clinic: 'مرکز پزشکی آرام', address: 'خیابان مرداویج، ساختمان آرام', price: 370000, delay: 3 },
]
type Doctor = typeof doctors[number]
type Booking = { ref: string; doc: Doctor; day: Date; time: string; type: string; patient: string; status: 'upcoming' | 'done' | 'cancelled' }
type Selection = { day: Date | null; time: string }
type Filters = { query: string; city: string; spec: string; gender: string; rating: string; price: string; availability: string }
const blank: Filters = { query: '', city: '', spec: '', gender: '', rating: '', price: '', availability: '' }
const times = ['09:00', '10:30', '12:00', '16:00', '17:30', '19:00']
const reviews = [
  { person: 'مریم رضایی', initials: 'مر', quote: 'برای اولین بار بدون تماس و معطلی نوبت گرفتم. توضیحات پزشک‌ها کامل بود و انتخاب را برایم خیلی راحت کرد.' },
  { person: 'علی محمدی', initials: 'عم', quote: 'همه چیز روشن بود؛ از هزینه ویزیت تا آدرس مطب. زمان نوبت هم دقیقاً همان بود که انتخاب کرده بودم.' },
  { person: 'نگار یوسفی', initials: 'نی', quote: 'برای مراجعه فرزندم دنبال متخصص کودکان بودم. خیلی سریع پزشک مناسب پیدا کردم و نوبت گرفتم.' },
]
function Img({ src, alt, className }: { src?: string; alt: string; className: string }) {
  const [broken, setBroken] = useState(false)
  return !src || broken ? <span role="img" aria-label={alt} className={`${className} grid place-items-center bg-soft text-accent`}><Icon name="user" size={32} /></span> : <img className={className} src={src} alt={alt} onError={() => setBroken(true)} />
}
function Portrait({ doc, className = '' }: { doc: Doctor; className?: string }) {
  return <Img key={doc.id} src={doc.photo == null ? undefined : `/media/doctor-${doc.photo}.webp`} alt={doc.name} className={`shrink-0 rounded-xl object-cover ${className}`} />
}
function Brand({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="flex min-h-11 shrink-0 items-center gap-2.5" aria-label="پزشکینو؛ صفحه اصلی"><span className="grid size-10 place-items-center rounded-[13px] bg-primary text-white"><svg width="27" height="27" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8z" fill="currentColor"/><path d="M6 16h6l2-3 3.5 6 2-3H26" stroke="#086e65" strokeWidth="1.5" strokeLinejoin="round"/></svg></span><span className="text-[24px] font-black tracking-tight">پزشک<span className="text-accent">ینو</span></span></button>
}
function Title({ label, title, desc, action }: { label?: string; title: string; desc?: string; action?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6"><div>{label && <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-accent"><span className="h-0.5 w-5 rounded-full bg-brand" />{label}</div>}<h2 className="text-[25px] font-black leading-snug sm:text-[30px]">{title}</h2>{desc && <p className="mt-1.5 text-sm leading-7 text-muted">{desc}</p>}</div>{action}</div>
}
function Select({ label, value, onChange, options, all = 'همه', className = field }: { label: string; value: string; onChange: (value: string) => void; options: (string | [string, string])[]; all?: string | false; className?: string }) {
  return <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className={className}>{all !== false && <option value="">{all}</option>}{options.map(o => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
}
function SearchBox({ onSearch }: { onSearch: (query: string, city: string) => void }) {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  return <form onSubmit={e => { e.preventDefault(); onSearch(query, city) }} className="mt-6 grid w-full gap-2 rounded-2xl border border-line bg-panel p-2 shadow-card sm:grid-cols-[minmax(0,1fr)_minmax(94px,0.52fr)_auto] sm:items-center lg:gap-1">
    <label className="flex h-11 min-w-0 items-center gap-2 px-2 text-accent"><Icon name="search" size={19} /><input className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted" aria-label="نام پزشک یا تخصص" placeholder="نام پزشک یا تخصص" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <div className="flex h-11 min-w-0 items-center gap-1 border-t border-line px-2 text-accent sm:border-s sm:border-t-0"><Icon name="pin" size={18} /><Select label="انتخاب شهر" all="همه شهرها" value={city} onChange={setCity} options={cities} className="h-full min-w-0 flex-1 bg-panel text-sm text-muted" /></div>
    <Button type="submit" className="whitespace-nowrap">جست‌وجو <Icon name="left" size={16} /></Button>
  </form>
}
function DoctorCard({ doc, saved, toggle, open, book }: { doc: Doctor; saved: boolean; toggle: () => void; open: () => void; book: () => void }) {
  return <article className={`${panel} relative flex min-w-0 flex-col p-3.5 sm:p-4`}>
    <div className="flex gap-3"><button onClick={open} className="shrink-0 rounded-xl"><Portrait doc={doc} className="size-[62px] sm:size-[66px]" /></button><div className="min-w-0 flex-1 self-center"><button onClick={open} className="flex min-h-8 items-center gap-1 text-start text-[15px] font-black hover:text-accent">{doc.name}<span title="پزشک تأییدشده"><Icon name="shield" size={15} className="text-accent" /></span></button><p className="text-sm text-muted">متخصص {specs[doc.spec].name}</p></div><IconButton icon="heart" label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'} pressed={saved} onClick={toggle} /></div>
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted"><span className="flex items-center gap-1"><Icon name="star" size={16} className="fill-[#f8aa2e] text-[#a5630d]" /><b className="text-ink">{fa(doc.rating)}</b> ({fa(doc.reviews)} نظر)</span><span className="flex items-center gap-1"><Icon name="clock" size={15} />{fa(doc.years)} سال تجربه</span></div>
    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Icon name="pin" size={16} />{doc.city}، {doc.clinic}</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-line pt-3 text-sm"><span className="font-bold text-ink">{fa(doc.price)} <span className="font-normal text-muted">تومان</span></span><span className="rounded-full bg-soft px-2 py-1 text-xs font-bold text-accent">{doc.delay < 2 ? `نوبت ${doc.delay ? 'فردا' : 'امروز'}` : `نوبت ${localDate(addDays(today, doc.delay), { day: 'numeric', month: 'long' })}`}</span></div>
    <Button tone="soft" onClick={book} className="mt-3 w-full"><Icon name="calendar" size={17} /> دریافت نوبت</Button>
  </article>
}
function Empty({ icon, title, desc, children }: { icon: IconName; title: string; desc: string; children?: ReactNode }) {
  return <div className={`${panel} grid justify-items-center gap-3 px-5 py-12 text-center`}><span className="grid size-16 place-items-center rounded-2xl bg-soft text-accent"><Icon name={icon} size={29} /></span><h2 className="text-xl font-black">{title}</h2><p className="max-w-sm text-sm leading-7 text-muted">{desc}</p>{children}</div>
}
function ReviewCard({ item }: { item: typeof reviews[number] }) {
  return <article className={`${panel} p-5`}><div className="flex gap-1" aria-label="۵ از ۵ ستاره">{[1, 2, 3, 4, 5].map(i => <Icon key={i} name="star" size={15} className="fill-[#f8aa2e] text-[#a5630d]" />)}</div><p className="my-4 text-sm leading-7 text-muted">«{item.quote}»</p><div className="flex items-center gap-2"><span className="grid size-10 place-items-center rounded-full bg-soft text-sm font-bold text-accent">{item.initials}</span><div className="text-sm"><strong>{item.person}</strong><p className="text-muted">بیمار در نمونه آزمایشی</p></div></div></article>
}
function Home({ search, discover, card }: { search: (q: string, c: string) => void; discover: (s?: string) => void; card: (doc: Doctor) => ReactNode }) {
  return <div className={wrap}>
    <section className="relative mt-5 grid gap-5 overflow-hidden rounded-[28px] border border-line bg-soft p-4 sm:mt-7 sm:p-7 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-9 lg:p-8 xl:p-10">
      <div className="relative z-10 px-1 py-3 sm:px-2 lg:py-0">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-sm font-bold text-accent"><Icon name="shield" size={17} /> سامانه نوبت‌دهی آنلاین پزشکان</span>
        <h1 className="mt-4 text-[36px] leading-[1.25] font-black tracking-[-.04em] sm:text-[49px] xl:text-[61px]">سلامتی شما،<br /><span className="text-accent">اولویت ماست</span></h1>
        <p className="mt-4 max-w-[460px] text-sm leading-[1.95] text-muted sm:text-[16px]">پزشک مناسب خود را پیدا کنید، نظرات بیماران را بخوانید و تنها در چند دقیقه، بدون تماس و انتظار نوبت بگیرید.</p>
        <SearchBox onSearch={search} />
        <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted"><span>جست‌وجوی پرطرفدار:</span>{[0, 1, 3].map(i => <button key={i} onClick={() => discover(String(i))} className="min-h-11 rounded-lg px-1 font-bold text-accent hover:underline">{specs[i].name}</button>)}</div>
      </div>
      <div className="relative min-w-0">
        <Img src="/media/hero.webp" alt="پزشک در کلینیک، با روپوش سفید و گوشی پزشکی" className="h-[230px] w-full rounded-[22px] object-cover object-[62%_42%] sm:h-[305px] lg:h-[360px] xl:h-[375px]" />
        <div className="absolute end-3 bottom-3 flex items-center gap-2.5 rounded-xl border border-white/70 bg-white p-2.5 ps-3 pe-4 text-navy shadow-lg sm:end-4 sm:bottom-4"><span className="grid size-10 place-items-center rounded-xl bg-[#dff5ee] text-[#087c74]"><Icon name="shield" size={22} /></span><div><div className="text-sm font-black">پزشکان تأییدشده</div><div className="mt-0.5 text-xs font-medium text-[#49616b]">با بررسی مدارک حرفه‌ای</div></div></div>
      </div>
    </section>
    <section aria-label="آمار پزشکینو" className={`${panel} mt-5 grid grid-cols-2 divide-line px-2 py-2 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse`}>
      {([['users', '۱۲۰۰+', 'پزشک و متخصص'], ['calendar', '۵۰ هزار+', 'نوبت موفق'], ['pin', '۳۰+', 'شهر تحت پوشش'], ['star', '۹۸٪', 'رضایت بیماران']] as [IconName, string, string][]).map(([icon, n, label]) => <div key={label} className="flex min-w-0 items-center justify-center gap-2 px-1 py-3 sm:gap-3 sm:px-2"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent sm:size-11"><Icon name={icon} size={21} /></span><div><b className="block text-lg font-black leading-6 sm:text-[21px]">{n}</b><div className="text-sm text-muted">{label}</div></div></div>)}
    </section>
    <section className="mt-12" id="specialties"><Title label="جست‌وجو بر اساس تخصص" title="تخصص‌های پزشکی" desc="پزشک مورد نیازتان را بر اساس تخصص پیدا کنید." action={<Button tone="outline" onClick={() => discover()}>همه تخصص‌ها <Icon name="left" size={17} /></Button>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">{specs.map((s, i) => <button key={s.name} onClick={() => discover(String(i))} className={`${panel} flex min-h-[126px] flex-col items-center justify-center gap-2 px-2 py-3 text-center transition hover:border-accent hover:bg-soft`}><span className={`grid size-12 place-items-center rounded-[15px] ${s.colors}`}><Icon name={s.icon} size={24} /></span><strong className="text-[15px]">{s.name}</strong><span className="text-sm text-muted">{fa(doctors.filter(d => d.spec === i).length)} پزشک در فهرست نمونه</span></button>)}</div>
    </section>
    <section className="mt-12"><Title label="انتخاب بیماران" title="پزشکان پیشنهادی" desc="با پزشکان منتخب و نوبت‌های قابل رزرو آشنا شوید." action={<Button tone="outline" onClick={() => discover()}>مشاهده همه پزشکان <Icon name="left" size={17} /></Button>} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{doctors.slice(0, 4).map(card)}</div></section>
    <section className="mt-14 rounded-[26px] border border-line bg-soft p-5 sm:p-8"><Title label="از جست‌وجو تا مراجعه" title="چطور نوبت بگیرم؟" /><div className="grid gap-4 md:grid-cols-3">{([['search', 'پزشک خود را پیدا کنید', 'تخصص، شهر و نظر بیماران را بررسی کنید.'], ['calendar', 'روز و ساعت را انتخاب کنید', 'نوبت‌های آزاد را ببینید و زمان مناسب را انتخاب کنید.'], ['check', 'نوبت را ثبت کنید', 'اطلاعات بیمار را وارد کنید و کد پیگیری بگیرید.']] as [IconName, string, string][]).map(([icon, title, desc], i) => <div key={title} className={`${panel} p-5`}><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-soft text-accent"><Icon name={icon} /></span><span className="text-2xl font-black text-accent">۰{fa(i + 1)}</span></div><h3 className="mt-4 font-black">{title}</h3><p className="mt-1 text-sm leading-7 text-muted">{desc}</p></div>)}</div></section>
    <section className="mt-14"><Title label="تجربه بیماران" title="نظر کاربران پزشکینو" /><div className="grid gap-4 md:grid-cols-3">{reviews.map(item => <ReviewCard key={item.person} item={item} />)}</div></section>
    <section className="my-14 flex flex-wrap items-center justify-between gap-5 rounded-[26px] bg-navy px-6 py-8 text-white sm:px-10"><div><h2 className="text-2xl font-black">نوبت بعدی‌تان را آنلاین بگیرید</h2><p className="mt-2 text-sm text-[#d4e9e8]">پزشکان و زمان‌های آزاد را یک‌جا ببینید.</p></div><Button tone="outline" onClick={() => discover()}>پیدا کردن پزشک <Icon name="left" size={17} /></Button></section>
  </div>
}

const filterItems: { key: keyof Filters; label: string; options: (string | [string, string])[] }[] = [
  { key: 'spec', label: 'تخصص', options: specs.map((s, i) => [String(i), s.name]) }, { key: 'city', label: 'شهر', options: cities },
  { key: 'gender', label: 'جنسیت پزشک', options: ['خانم', 'آقا'] }, { key: 'rating', label: 'حداقل امتیاز', options: [['4.8', '۴٫۸ و بالاتر'], ['4.5', '۴٫۵ و بالاتر']] },
  { key: 'price', label: 'سقف هزینه ویزیت', options: [['320000', '۳۲۰٬۰۰۰ تومان'], ['380000', '۳۸۰٬۰۰۰ تومان']] }, { key: 'availability', label: 'زمان نوبت', options: [['0', 'امروز'], ['1', 'تا فردا'], ['7', 'تا یک هفته آینده']] },
]
const normalize = (s: string) => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, '').trim()
function Discovery({ filters, change, card }: { filters: Filters; change: (f: Filters) => void; card: (doc: Doctor) => ReactNode }) {
  const [sort, setSort] = useState('suggested')
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const update = (f: Filters) => { change(f); setPage(1) }
  const queried = doctors.filter(d => normalize(`${d.name} ${specs[d.spec].name}`).includes(normalize(filters.query)) && (!filters.spec || d.spec === +filters.spec) && (!filters.city || d.city === filters.city) && (!filters.gender || d.gender === filters.gender) && (!filters.rating || d.rating >= +filters.rating) && (!filters.price || d.price <= +filters.price) && (!filters.availability || d.delay <= +filters.availability))
  if (sort !== 'suggested') queried.sort((a, b) => sort === 'price' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating : a.delay - b.delay)
  const count = Math.ceil(queried.length / 6)
  return <div className={`${wrap} py-8 sm:py-12`}>
    <div className="mb-6 rounded-[24px] border border-line bg-soft p-5 sm:p-8"><h1 className="text-3xl font-black sm:text-4xl">پزشک مورد نیازتان را پیدا کنید</h1><p className="mt-2 text-sm leading-7 text-muted">جست‌وجو در میان پزشکان بر اساس تخصص، شهر و زمان نوبت</p><label className="mt-5 flex max-w-xl items-center gap-2 rounded-xl border border-line bg-panel px-3 text-accent"><Icon name="search" /><input aria-label="جست‌وجوی نام پزشک یا تخصص" className="min-h-12 min-w-0 flex-1 bg-transparent text-sm text-ink" placeholder="نام پزشک یا تخصص را وارد کنید" value={filters.query} onChange={e => update({ ...filters, query: e.target.value })} /></label></div>
    <div className="mb-4 lg:hidden"><button type="button" aria-expanded={showFilters} aria-controls="doctor-filters" onClick={() => setShowFilters(!showFilters)} className={`${baseBtn} ${tones.outline}`}><Icon name="filter" />{showFilters ? 'بستن فیلترها' : 'نمایش فیلترها'}</button></div>
    <div className="grid items-start gap-5 lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside id="doctor-filters" className={`${panel} ${showFilters ? 'block' : 'hidden'} p-4 lg:block`} aria-label="فیلتر پزشکان"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-black"><Icon name="filter" /> فیلترها</h2><Button tone="plain" onClick={() => update(blank)}>پاک کردن</Button></div>{filterItems.map(f => <label key={f.key} className="mt-3 block text-sm font-bold">{f.label}<span className="mt-1.5 block"><Select label={f.label} value={filters[f.key]} options={f.options} onChange={v => update({ ...filters, [f.key]: v })} /></span></label>)}</aside>
      <div><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p aria-live="polite" className="text-sm text-muted"><strong className="text-ink">{fa(queried.length)} پزشک</strong> پیدا شد</p><Select label="مرتب‌سازی" all={false} value={sort} options={ [['suggested', 'پیشنهادی'], ['rating', 'بالاترین امتیاز'], ['price', 'کمترین هزینه'], ['soon', 'نزدیک‌ترین نوبت']] } onChange={v => { setSort(v); setPage(1) }} className={`${field} w-auto`} /></div>
      {queried.length ? <div className="grid gap-4 sm:grid-cols-2">{queried.slice((page - 1) * 6, page * 6).map(card)}</div> : <Empty icon="search" title="پزشکی با این مشخصات پیدا نشد" desc="عبارت دیگری را جست‌وجو کنید یا فیلترها را تغییر دهید."><Button onClick={() => update(blank)}>پاک کردن فیلترها</Button></Empty>}
      {count > 1 && <nav aria-label="صفحه‌بندی پزشکان" className="mt-6 flex justify-center gap-2"><IconButton icon="right" label="صفحه قبل" disabled={page === 1} onClick={() => setPage(page - 1)} />{Array.from({ length: count }, (_, i) => <button key={i} onClick={() => setPage(i + 1)} aria-current={page === i + 1 ? 'page' : undefined} className={`${baseBtn} ${page === i + 1 ? tones.main : tones.outline}`}>{fa(i + 1)}</button>)}<IconButton icon="left" label="صفحه بعد" disabled={page === count} onClick={() => setPage(page + 1)} /></nav>}</div>
    </div>
  </div>
}

const monthStart = (date: Date) => addDays(date, 1 - Number(ascii(localDate(date, { day: 'numeric' }))))
const nextMonth = (date: Date) => monthStart(addDays(date, 32))
function Calendar({ doc, value, change, booked }: { doc: Doctor; value: Selection; change: (s: Selection) => void; booked: Booking[] }) {
  const [month, setMonth] = useState(() => monthStart(value.day ?? addDays(today, doc.delay)))
  const next = nextMonth(month)
  const prev = monthStart(addDays(month, -1))
  const span = Math.round((+next - +month) / 86400000)
  const offset = (month.getDay() + 1) % 7
  const dateAvailable = (date: Date) => dayKey(date) >= dayKey(addDays(today, doc.delay)) && dayKey(date) <= dayKey(addDays(today, 60)) && date.getDay() !== 5
  return <div>
    <div className="mb-3 flex items-center justify-between"><IconButton icon="right" label="ماه قبل" onClick={() => setMonth(prev)} disabled={dayKey(month) <= dayKey(monthStart(today))} /><p className="font-black" aria-live="polite">{localDate(month, { month: 'long', year: 'numeric' })}</p><IconButton icon="left" label="ماه بعد" onClick={() => setMonth(next)} disabled={dayKey(next) > dayKey(addDays(today, 60))} /></div>
    <div className="grid grid-cols-7 gap-0.5 text-center sm:gap-1">{['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((x, i) => <span className="py-2 text-sm font-bold text-muted" key={i}>{x}</span>)}{Array.from({ length: offset }, (_, i) => <span key={`empty${i}`} />)}{Array.from({ length: span }, (_, i) => { const d = addDays(month, i); const selected = dayKey(d) === (value.day ? dayKey(value.day) : ''); return <button key={i} type="button" disabled={!dateAvailable(d)} aria-label={dateLabel(d)} aria-pressed={selected} onClick={() => change({ day: d, time: '' })} className={`min-h-11 rounded-lg text-sm font-bold ${selected ? 'bg-primary text-white' : 'border border-line bg-panel text-ink hover:border-accent enabled:hover:bg-soft disabled:border-transparent disabled:bg-transparent disabled:text-muted disabled:opacity-55'}`}>{fa(i + 1)}</button> })}</div>
    <div className="mt-5 border-t border-line pt-4"><h3 className="text-sm font-black">ساعت‌های ویزیت</h3>{value.day ? <div className="mt-2 grid grid-cols-3 gap-2">{times.map((time, i) => { const taken = (value.day!.getDate() + i + doc.id) % 5 === 0 || booked.some(b => b.doc.id === doc.id && b.status === 'upcoming' && dayKey(b.day) === dayKey(value.day!) && b.time === time); return <button dir="ltr" key={time} type="button" disabled={taken} aria-pressed={value.time === time} onClick={() => change({ ...value, time })} className={`min-h-11 rounded-lg border px-1 text-sm font-bold disabled:line-through disabled:opacity-55 ${value.time === time ? 'border-primary bg-primary text-white' : 'border-line bg-page text-ink enabled:hover:border-accent'}`}>{time.split(':').map(p => p.replace(/\d/g, n => fa(+n))).join(':')}</button> })}</div> : <p className="mt-2 text-sm leading-7 text-muted">ابتدا یک روز را از تقویم انتخاب کنید.</p>}</div>
  </div>
}
function Breadcrumb({ children }: { children: ReactNode }) {
  return <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="مسیر صفحه">{children}</nav>
}
function Profile({ doc, saved, toggle, selection, setSelection, book, booked, go }: { doc: Doctor; saved: boolean; toggle: () => void; selection: Selection; setSelection: (s: Selection) => void; book: () => void; booked: Booking[]; go: (p: string) => void }) {
  const [tab, setTab] = useState('معرفی پزشک')
  const tabs = ['معرفی پزشک', 'نظرات بیماران', 'اطلاعات مطب']
  return <div className={`${wrap} py-6 sm:py-10`}><Breadcrumb><Button tone="plain" onClick={() => go('doctors')}>پزشکان</Button><Icon name="left" size={14} />{doc.name}</Breadcrumb>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_365px]">
      <div className="space-y-5"><section className={`${panel} p-5 sm:p-7`}><div className="flex flex-wrap items-start gap-4"><Portrait doc={doc} className="size-22 sm:size-28" /><div className="min-w-0 flex-1 self-center"><h1 className="text-2xl font-black sm:text-3xl">{doc.name}</h1><p className="mt-1 text-sm text-muted">متخصص {specs[doc.spec].name}</p><p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-accent"><Icon name="shield" size={17} /> پزشک تأییدشده</p></div><IconButton icon="heart" label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'} pressed={saved} onClick={toggle} /></div><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm text-muted"><span className="flex items-center gap-1"><Icon name="star" size={17} className="fill-[#f8aa2e] text-[#a5630d]" /> <b className="text-ink">{fa(doc.rating)}</b> از {fa(doc.reviews)} نظر</span><span className="flex items-center gap-1"><Icon name="clock" size={17} />{fa(doc.years)} سال تجربه</span><span className="flex items-center gap-1"><Icon name="pin" size={17} />{doc.city}</span></div></section>
      <section className={`${panel} p-4 sm:p-6`}><div className="mb-5 flex flex-wrap gap-1 border-b border-line pb-2" aria-label="بخش‌های پروفایل">{tabs.map(t => <button key={t} aria-pressed={tab === t} className={`${baseBtn} ${tab === t ? tones.soft : tones.plain}`} onClick={() => setTab(t)}>{t}</button>)}</div>
        {tab === tabs[0] && <div className="space-y-5 text-sm leading-8 text-muted"><div><h2 className="text-lg font-black text-ink">درباره {doc.name}</h2><p>{doc.name} متخصص {specs[doc.spec].name} با {fa(doc.years)} سال سابقه بالینی است. در جلسه ویزیت، شرح حال بیمار بررسی می‌شود و مراحل تشخیص، درمان و پیگیری به‌روشنی توضیح داده می‌شود.</p></div><div><h2 className="text-lg font-black text-ink">تحصیلات و سابقه</h2><p>دکترای پزشکی و بورد تخصصی {specs[doc.spec].name}</p><p>سابقه طبابت در {doc.clinic}، {doc.city}</p></div><div><h2 className="text-lg font-black text-ink">خدمات</h2><div className="mt-2 flex flex-wrap gap-2">{['ویزیت تخصصی', 'بررسی نتایج آزمایش', 'پیگیری درمان'].map(s => <span key={s} className="rounded-full bg-soft px-3 py-0.5 font-bold text-accent">{s}</span>)}</div></div></div>}
        {tab === tabs[1] && <div className="grid gap-3">{reviews.slice(0, 2).map(item => <ReviewCard key={item.person} item={item} />)}</div>}
        {tab === tabs[2] && <div><h2 className="text-lg font-black">{doc.clinic}</h2><p className="mt-2 flex items-center gap-2 text-sm leading-7 text-muted"><Icon name="pin" />{doc.city}، {doc.address}</p><a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${doc.city} ${doc.address}`)}`} target="_blank" rel="noreferrer" className={`${baseBtn} ${tones.soft} mt-4`}>مشاهده محدوده روی نقشه <Icon name="left" size={16} /></a></div>}
      </section></div>
      <aside className={`${panel} p-4 sm:p-5`}><div className="mb-4 flex items-center gap-2 text-xl font-black"><Icon name="calendar" className="text-accent" /> دریافت نوبت</div><Calendar doc={doc} value={selection} change={setSelection} booked={booked} /><div className="mt-5 flex justify-between gap-2 border-t border-line pt-4 text-sm"><span className="text-muted">هزینه ویزیت نمونه</span><b>{fa(doc.price)} تومان</b></div><Button onClick={book} disabled={!selection.day || !selection.time} className="mt-3 w-full">ادامه رزرو <Icon name="left" size={17} /></Button></aside>
    </div>
  </div>
}

type User = { name: string; phone: string }
function Input({ label, value, change, error, type = 'text', placeholder, dir, autoComplete }: { label: string; value: string; change: (v: string) => void; error?: string; type?: string; placeholder?: string; dir?: 'ltr' | 'rtl'; autoComplete?: string }) {
  return <label className="block min-w-0 text-sm font-bold">{label}<input type={type} dir={dir} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={e => change(e.target.value)} aria-invalid={!!error} className={`${field} mt-1.5 block ${error ? 'border-red-500' : ''}`} />{error && <span role="alert" className="mt-1 block text-red-700 dark:text-red-300">{error}</span>}</label>
}
const validPhone = (p: string) => /^09\d{9}$/.test(ascii(p.trim()))
const displayTime = (s: string) => s.replace(/\d/g, n => fa(+n))
const location = (b: Booking) => b.type === 'آنلاین' ? 'مشاوره آنلاین (نمایشی)' : `${b.doc.clinic}، ${b.doc.city}، ${b.doc.address}`
function DoctorSummary({ doc }: { doc: Doctor }) {
  return <div className="flex items-center gap-3"><Portrait doc={doc} className="size-16" /><div><h2 className="font-black">{doc.name}</h2><p className="mt-1 text-sm text-muted">متخصص {specs[doc.spec].name}</p></div></div>
}
function Details({ booking: b }: { booking: Booking }) {
  return <dl className="grid gap-x-5 gap-y-4 text-sm sm:grid-cols-2">{[['پزشک', b.doc.name], ['بیمار', b.patient], ['تاریخ', dateLabel(b.day)], ['ساعت', displayTime(b.time)], ['نوع ویزیت', b.type], ['محل مراجعه', location(b)]].map(([label, val]) => <div key={label}><dt className="text-muted">{label}</dt><dd className="mt-1 font-bold leading-6">{val}</dd></div>)}</dl>
}
function BookingFlow({ doc, selection, setSelection, booked, initialStep, user, back, finish }: { doc: Doctor; selection: Selection; setSelection: (s: Selection) => void; booked: Booking[]; initialStep: number; user: User; back: () => void; finish: (b: Omit<Booking, 'ref' | 'status'>) => void }) {
  const [step, setStep] = useState(initialStep)
  const [type, setType] = useState('حضوری')
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [attempt, setAttempt] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const move = (s: number) => { setStep(s); requestAnimationFrame(() => title.current?.focus()) }
  const booking = selection.day && selection.time ? { doc, day: selection.day, time: selection.time, patient: name.trim(), type, status: 'upcoming' as const, ref: '' } : null
  function next(e: FormEvent) {
    e.preventDefault()
    if (!booking) return move(0)
    if (step === 0) return move(1)
    if (step === 1) {
      setAttempt(true)
      if (name.trim().length > 2 && validPhone(phone)) move(2)
    } else finish(booking)
  }
  return <div className={`${wrap} py-8 sm:py-12`}><h1 className="text-3xl font-black sm:text-4xl">رزرو نوبت</h1><p className="mt-2 text-sm text-muted">زمان مراجعه و اطلاعات بیمار را بررسی کنید.</p>
    <ol className="my-6 grid max-w-3xl grid-cols-3 gap-1 sm:gap-3">{['زمان و نوع ویزیت', 'اطلاعات بیمار', 'بازبینی و ثبت'].map((s, i) => <li key={s} aria-current={step === i ? 'step' : undefined} className={`flex min-h-14 flex-wrap items-center gap-1 rounded-xl border p-2 text-sm font-bold sm:gap-2 ${step === i ? 'border-accent bg-soft text-accent' : 'border-line bg-panel text-muted'}`}><span className={`grid size-6 place-items-center rounded-full text-xs ${step >= i ? 'bg-primary text-white' : 'bg-soft text-accent'}`}>{i < step ? <Icon name="check" size={14} /> : fa(i + 1)}</span>{s}</li>)}</ol>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_335px]"><form noValidate onSubmit={next} className={`${panel} p-4 sm:p-7`}><h2 tabIndex={-1} ref={title} className="mb-5 text-xl font-black">{['زمان و نوع ویزیت را انتخاب کنید', 'اطلاعات بیمار را وارد کنید', 'جزئیات نوبت را بررسی کنید'][step]}</h2>
      {step === 0 && <><div className="mb-5 grid grid-cols-2 gap-2">{(['حضوری', 'آنلاین'] as const).map(t => <button type="button" aria-pressed={type === t} className={`${baseBtn} ${type === t ? tones.soft : tones.outline}`} key={t} onClick={() => setType(t)}><Icon name={t === 'حضوری' ? 'hospital' : 'video'} />{t}</button>)}</div><div className="max-w-lg"><Calendar doc={doc} value={selection} change={setSelection} booked={booked} /></div></>}
      {step === 1 && <div className="grid gap-4 sm:grid-cols-2"><Input label="نام و نام خانوادگی بیمار" value={name} change={setName} autoComplete="name" placeholder="مثلاً مریم رضایی" error={attempt && name.trim().length < 3 ? 'نام کامل بیمار را وارد کنید.' : undefined} /><Input label="شماره همراه" value={phone} change={setPhone} autoComplete="tel-national" type="tel" dir="ltr" placeholder="09123456789" error={attempt && !validPhone(phone) ? 'شماره همراه ۱۱ رقمی با ۰۹ وارد کنید.' : undefined} /><p className="text-sm leading-7 text-muted sm:col-span-2">این رزرو آزمایشی است؛ از اطلاعات نمونه استفاده کنید. پیامکی ارسال نمی‌شود.</p></div>}
      {step === 2 && booking && <Details booking={booking} />}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"><Button tone="outline" onClick={() => step === 0 ? back() : move(step - 1)}><Icon name="right" size={17} /> بازگشت</Button><Button type="submit" disabled={!booking}>{step === 2 ? 'ثبت نوبت آزمایشی' : 'ادامه'}<Icon name={step === 2 ? 'check' : 'left'} size={17} /></Button></div>
    </form><aside className={`${panel} p-5`}><DoctorSummary doc={doc} /><div className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-muted"><p className="flex items-center gap-2"><Icon name="calendar" size={18} />{selection.day ? dateLabel(selection.day) : 'هنوز روزی انتخاب نشده'}</p>{selection.time && <p className="flex items-center gap-2"><Icon name="clock" size={18} />{displayTime(selection.time)}، {type}</p>}<p className="flex items-center gap-2"><Icon name="pin" size={18} />{type === 'آنلاین' ? 'مشاوره آنلاین (نمایشی)' : doc.clinic}</p><p className="flex justify-between gap-2 pt-2"><span>هزینه ویزیت نمونه</span><b className="text-ink">{fa(doc.price)} تومان</b></p></div></aside></div>
  </div>
}
function addToCalendar(b: Booking) {
  const [hour, minute] = b.time.split(':').map(Number)
  const start = new Date(b.day)
  start.setHours(hour, minute)
  const end = new Date(+start + 30 * 60000)
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const safe = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
  const file = new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pezeshkino//Demo//FA', 'BEGIN:VEVENT', `UID:${b.ref}@pezeshkino.demo`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${safe(`نوبت آزمایشی ${b.doc.name}`)}`, `LOCATION:${safe(location(b))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `${b.ref}.ics`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function Confirmation({ booking, go }: { booking?: Booking; go: (p: string) => void }) {
  return <div className={`${wrap} py-9 sm:py-14`}>{!booking ? <Empty icon="calendar" title="نوبتی برای نمایش نیست" desc="از بخش پزشکان می‌توانید یک نوبت آزمایشی ثبت کنید."><Button onClick={() => go('doctors')}>جست‌وجوی پزشک</Button></Empty> : <section className={`${panel} mx-auto max-w-[680px] p-5 sm:p-9`}><div className="grid justify-items-center text-center"><div className="relative mb-4 grid size-24 place-items-center rounded-full border-[8px] border-soft bg-[#cceee7] text-primary"><Icon name="check" size={42} /><span className="absolute -end-4 top-0 size-3 rounded-full bg-brand" /><span className="absolute -start-5 bottom-3 size-2 rounded-full bg-brand" /></div><h1 className="text-2xl font-black sm:text-3xl">نوبت آزمایشی شما ثبت شد</h1><p className="mt-2 text-sm leading-7 text-muted">این نوبت فقط در پیش‌نمایش ثبت شده و هیچ پیامکی ارسال نشده است.</p><div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-soft px-4 py-2 text-sm font-bold text-accent">کد پیگیری <b dir="ltr">{booking.ref}</b></div></div><div className="my-5 border-y border-line py-5"><Details booking={booking} /></div><div className="flex flex-wrap gap-2"><Button onClick={() => go('dashboard')}>رفتن به داشبورد <Icon name="left" size={17} /></Button><Button tone="outline" onClick={() => addToCalendar(booking)}><Icon name="calendar" size={17} /> افزودن به تقویم</Button></div></section>}</div>
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const element = dialog.current
    element?.showModal()
    return () => { element?.close(); previous?.focus() }
  }, [])
  return <dialog ref={dialog} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-panel p-0 text-ink backdrop:bg-[#071f2dbb]"><div className="p-5"><div className="mb-3 flex items-center justify-between gap-2"><h2 id="dialog-title" className="text-xl font-black">{title}</h2><IconButton icon="close" label="بستن" onClick={close} /></div>{children}</div></dialog>
}
function AppointmentCard({ booking: b, cancel, details }: { booking: Booking; cancel: () => void; details: () => void }) {
  return <article className={`${panel} p-4`}><div className="flex flex-wrap items-start justify-between gap-3"><DoctorSummary doc={b.doc} /><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-accent">{b.status === 'upcoming' ? 'پیش رو' : b.status === 'done' ? 'انجام‌شده' : 'لغوشده'}</span></div><p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-muted"><Icon name="calendar" size={17} />{dateLabel(b.day)}، {displayTime(b.time)} · {b.type}</p><div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3"><Button tone="soft" onClick={details}>جزئیات نوبت</Button>{b.status === 'upcoming' && <Button tone="outline" onClick={cancel}>لغو نوبت</Button>}</div></article>
}
function Dashboard({ user, setUser, booked, savedCount, go, cancel, notice }: { user: User; setUser: (u: User) => void; booked: Booking[]; savedCount: number; go: (p: string) => void; cancel: (ref: string) => void; notice: (s: string) => void }) {
  const [tab, setTab] = useState('overview')
  const [status, setStatus] = useState<Booking['status']>('upcoming')
  const [modal, setModal] = useState<{ booking: Booking; cancel: boolean }>()
  const [draft, setDraft] = useState(user)
  const [attempt, setAttempt] = useState(false)
  const count = booked.filter(b => b.status === 'upcoming').length
  const shown = booked.filter(b => b.status === status)
  const nav: [string, string, IconName][] = [['overview', 'نمای کلی', 'grid'], ['appointments', 'نوبت‌های من', 'calendar'], ['favorites', 'علاقه‌مندی‌ها', 'heart'], ['settings', 'تنظیمات حساب', 'settings']]
  return <div className={`${wrap} py-8 sm:py-12`}><div className="grid items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
    <aside className={`${panel} p-3`}><div className="flex items-center gap-3 border-b border-line p-3"><span className="grid size-11 place-items-center rounded-full bg-soft text-accent"><Icon name="user" /></span><div><p className="font-black">{user.name || 'کاربر مهمان'}</p><p className="text-sm text-muted">حساب آزمایشی</p></div></div><nav aria-label="داشبورد" className="mt-3 grid grid-cols-2 gap-1 lg:grid-cols-1">{nav.map(([key, label, icon]) => <button type="button" key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => key === 'favorites' ? go('favorites') : setTab(key)} className={`${baseBtn} justify-start ${tab === key ? tones.soft : tones.plain}`}><Icon name={icon} size={17} />{label}</button>)}</nav></aside>
    <div className="min-w-0 space-y-5"><header className="rounded-2xl border border-line bg-soft p-5 sm:p-7"><p className="mb-1 text-sm font-bold text-accent">داشبورد بیمار</p><h1 className="text-2xl font-black sm:text-4xl">{user.name ? `${user.name}، خوش آمدید` : 'به پزشکینو خوش آمدید'}</h1><p className="mt-2 text-sm leading-7 text-muted">نوبت‌ها، پزشکان منتخب و حساب آزمایشی خود را مدیریت کنید.</p></header>
      {tab === 'overview' && <div className="grid gap-3 sm:grid-cols-3">{([['calendar', 'نوبت پیش رو', count], ['check', 'نوبت انجام‌شده', booked.filter(b => b.status === 'done').length], ['heart', 'پزشک ذخیره‌شده', savedCount]] as [IconName, string, number][]).map(([icon, label, n]) => <div key={label} className={`${panel} flex items-center gap-3 p-4`}><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-accent"><Icon name={icon} /></span><div><strong className="text-xl">{fa(n)}</strong><p className="text-sm text-muted">{label}</p></div></div>)}</div>}
      {tab !== 'settings' && <section><Title title="نوبت‌های من" /><div className="mb-4 flex flex-wrap gap-2">{([['upcoming', 'پیش رو'], ['done', 'انجام‌شده'], ['cancelled', 'لغوشده']] as const).map(([id, label]) => <button key={id} aria-pressed={status === id} className={`${baseBtn} ${status === id ? tones.main : tones.outline}`} onClick={() => setStatus(id)}>{label}</button>)}</div>{shown.length ? <div className="grid gap-3 sm:grid-cols-2">{shown.map(b => <AppointmentCard key={b.ref} booking={b} details={() => setModal({ booking: b, cancel: false })} cancel={() => setModal({ booking: b, cancel: true })} />)}</div> : <Empty icon="calendar" title="نوبتی در این بخش ندارید" desc="پس از ثبت یا تغییر وضعیت نوبت، اطلاعات آن در اینجا نمایش داده می‌شود."><Button onClick={() => go('doctors')}>دریافت نوبت</Button></Empty>}</section>}
      {tab === 'overview' && <section className={`${panel} p-5`}><h2 className="mb-3 font-black">فعالیت‌های اخیر</h2>{booked.slice(0, 3).map(b => <p key={b.ref} className="flex items-center gap-2 border-t border-line py-2 text-sm text-muted"><Icon name={b.status === 'cancelled' ? 'close' : 'check'} size={16} className="text-accent" />{b.status === 'cancelled' ? 'لغو نوبت' : b.status === 'done' ? 'ویزیت انجام‌شده' : 'ثبت نوبت'} · {b.doc.name}</p>)}</section>}
      {tab === 'settings' && <form noValidate className={`${panel} space-y-4 p-5`} onSubmit={e => { e.preventDefault(); setAttempt(true); if (draft.name.trim().length > 2 && validPhone(draft.phone)) { setUser({ name: draft.name.trim(), phone: ascii(draft.phone.trim()) }); notice('تغییرات در این نشست ذخیره شد.'); setAttempt(false) } }}><h2 className="text-xl font-black">تنظیمات حساب</h2><div className="grid gap-4 sm:grid-cols-2"><Input label="نام و نام خانوادگی" value={draft.name} change={v => setDraft({ ...draft, name: v })} error={attempt && draft.name.trim().length < 3 ? 'نام کامل را وارد کنید.' : undefined} /><Input label="شماره همراه" value={draft.phone} change={v => setDraft({ ...draft, phone: v })} type="tel" dir="ltr" error={attempt && !validPhone(draft.phone) ? 'شماره همراه معتبر وارد کنید.' : undefined} /></div><Button type="submit">ذخیره تغییرات</Button><Button tone="plain" onClick={() => go('auth')}>ورود یا ثبت‌نام آزمایشی</Button></form>}
    </div>
  </div>{modal && <Modal title={modal.cancel ? 'لغو نوبت' : 'جزئیات نوبت'} close={() => setModal(undefined)}>{modal.cancel ? <><p className="text-sm leading-7 text-muted">نوبت {modal.booking.doc.name} لغو شود؟ زمان نوبت دوباره قابل انتخاب خواهد بود.</p><div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => { cancel(modal.booking.ref); setModal(undefined) }}>تأیید لغو نوبت</Button><Button tone="outline" onClick={() => setModal(undefined)}>انصراف</Button></div></> : <><Details booking={modal.booking} />{modal.booking.status === 'upcoming' && <Button tone="outline" className="mt-4" onClick={() => addToCalendar(modal.booking)}>افزودن به تقویم</Button>}</>}</Modal>}</div>
}
function Auth({ done }: { done: (u: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [codeStep, setCodeStep] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [attempt, setAttempt] = useState(false)
  const submitting = useRef(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const reset = (next: typeof mode) => { setMode(next); setCodeStep(false); setCode(''); setAttempt(false); setPassword('') }
  return <div className={`${wrap} py-8 sm:py-14`}><div className={`${panel} mx-auto grid max-w-[900px] overflow-hidden md:grid-cols-[.78fr_1fr]`}><aside className="bg-navy px-6 py-7 text-white sm:p-9 md:py-14"><span className="grid size-14 place-items-center rounded-2xl bg-[#dff5ee] text-primary"><Icon name="lock" size={26} /></span><h1 className="mt-4 text-3xl font-black">حساب کاربری پزشکینو</h1><p className="mt-3 text-sm leading-7 text-[#d4e9e8]">نوبت‌ها و پزشکان مورد علاقه‌تان را در یک جا مدیریت کنید.</p><p className="mt-4 flex items-start gap-2 rounded-xl border border-[#688d96] p-3 text-sm leading-6 text-[#e4f2ef]"><Icon name="info" size={18} />این صفحه نمایشی است. لطفاً از شماره همراه و رمز عبور نمونه استفاده کنید.</p></aside><div className="p-5 sm:p-8"><div className="mb-5 grid grid-cols-2 gap-2" aria-label="نوع ورود">{([['login', 'ورود'], ['register', 'ثبت‌نام']] as const).map(([m, label]) => <button key={m} aria-pressed={mode === m} disabled={busy} className={`${baseBtn} ${m === mode ? tones.soft : tones.outline}`} onClick={() => reset(m)}>{label}</button>)}</div>
    <form noValidate className="space-y-4" onSubmit={e => { e.preventDefault(); if (submitting.current) return; setAttempt(true); if (!codeStep) { if (!validPhone(phone) || password.length < 8 || (mode === 'register' && name.trim().length < 3)) return; submitting.current = true; setBusy(true); timer.current = window.setTimeout(() => { submitting.current = false; setBusy(false); setCodeStep(true); setAttempt(false) }, 350) } else if (ascii(code.trim()) === '123456') done({ name: name.trim() || 'کاربر آزمایشی', phone: ascii(phone.trim()) }) }}>
      <h2 className="text-xl font-black">{codeStep ? 'تأیید شماره همراه' : mode === 'login' ? 'ورود آزمایشی' : 'ایجاد حساب آزمایشی'}</h2>
      {codeStep ? <><p className="text-sm leading-7 text-muted">پیامکی ارسال نمی‌شود. کد آزمایشی <strong>۱۲۳۴۵۶</strong> را وارد کنید.</p><Input label="کد تأیید" value={code} change={setCode} type="tel" dir="ltr" autoComplete="one-time-code" error={attempt && ascii(code.trim()) !== '123456' ? 'کد تأیید آزمایشی درست نیست.' : undefined} /><Button tone="plain" onClick={() => { setCodeStep(false); setAttempt(false); setCode('') }}>ویرایش شماره همراه</Button></> : <>
        {mode === 'register' && <Input label="نام و نام خانوادگی" value={name} change={setName} autoComplete="name" error={attempt && name.trim().length < 3 ? 'نام کامل را وارد کنید.' : undefined} />}
        <Input label="شماره همراه" value={phone} change={setPhone} type="tel" dir="ltr" placeholder="09123456789" error={attempt && !validPhone(phone) ? 'شماره همراه ۱۱ رقمی با ۰۹ وارد کنید.' : undefined} /><Input label="رمز عبور نمونه" value={password} change={setPassword} type="password" dir="ltr" autoComplete="off" error={attempt && password.length < 8 ? 'رمز عبور نمونه باید حداقل ۸ نویسه داشته باشد.' : undefined} />
      </>}
      <Button type="submit" disabled={busy} className="w-full">{codeStep ? 'تأیید و ورود' : busy ? 'در حال آماده‌سازی…' : 'دریافت کد آزمایشی'}<Icon name="left" size={17} /></Button>
    </form></div></div></div>
}

function SystemShowcase({ dark, toggleTheme }: { dark: boolean; toggleTheme: () => void }) {
  const [selected, setSelected] = useState(false)
  const [open, setOpen] = useState(false)
  const [slot, setSlot] = useState<Selection>({ day: today, time: '' })
  return <div className={`${wrap} py-10`}><h1 className="text-3xl font-black">سیستم طراحی پزشکینو</h1><p className="mt-2 text-sm text-muted">پیش‌نمایش اجزا و حالت‌های تعاملی رابط</p><div className="mt-6 grid gap-4 md:grid-cols-2"><section className={`${panel} space-y-4 p-5`}><h2 className="text-xl font-black">رنگ، تایپوگرافی و دکمه‌ها</h2><div dir="ltr" className="flex flex-wrap gap-2">{['#0F9D91', '#087C74', '#153B4A', '#F7FAFA'].map(color => <span key={color} className="rounded-lg border border-line p-2 text-xs"><span className="mb-1 block h-8 rounded-md" style={{ background: color }} />{color}</span>)}</div><p className="font-bold">وزیرمتن · سلامتی شما، اولویت ماست</p><div className="flex flex-wrap gap-2"><Button onClick={() => setOpen(true)}>باز کردن پنجره</Button><Button tone="outline" onClick={toggleTheme}>{dark ? 'پوسته روشن' : 'پوسته تیره'}</Button><Button disabled>غیرفعال</Button><Button disabled tone="outline">در حال بارگذاری…</Button><IconButton icon="heart" label="انتخاب علاقه‌مندی آزمایشی" pressed={selected} onClick={() => setSelected(!selected)} /></div><Input label="خطای ورودی" value="" change={() => {}} error="لطفاً اطلاعات را بررسی کنید." /><p className="flex items-center gap-2 rounded-xl bg-soft p-3 text-sm text-accent"><Icon name="check" /> وضعیت موفق</p></section><section className={`${panel} p-5`}><h2 className="mb-4 text-xl font-black">تقویم فارسی و ساعت‌های ویزیت</h2><Calendar doc={doctors[0]} value={slot} change={setSlot} booked={[]} /></section></div>{open && <Modal title="پنجره نمونه" close={() => setOpen(false)}><Button onClick={() => setOpen(false)}>بستن</Button></Modal>}</div>
}

const getRoute = () => window.location.hash.slice(1).replace(/^\//, '') || 'home'
const historySample: Booking[] = [{ ref: 'PZ-1000', doc: doctors[1], day: addDays(today, -12), time: '10:30', patient: 'مریم رضایی', type: 'حضوری', status: 'done' }]
export default function App() {
  const [route, setRoute] = useState(getRoute)
  const [dark, setDark] = useState(false)
  const [menu, setMenu] = useState(false)
  const [filters, setFilters] = useState<Filters>(blank)
  const [saved, setSaved] = useState<number[]>([])
  const [booked, setBooked] = useState<Booking[]>(historySample)
  const [lastBooking, setLastBooking] = useState('')
  const [selection, setSelection] = useState<Selection>({ day: null, time: '' })
  const [user, setUser] = useState<User>({ name: '', phone: '' })
  const [toast, setToast] = useState('')
  const timeout = useRef<number | undefined>(undefined)
  const main = useRef<HTMLElement>(null)
  useEffect(() => { const listener = () => { setRoute(getRoute()); setMenu(false); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }) }; window.addEventListener('hashchange', listener); return () => window.removeEventListener('hashchange', listener) }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  const [page, id] = route.split('/')
  const doc = doctors.find(d => d.id === +id)
  const selectionDoc = useRef(0)
  const go = (p: string) => { setMenu(false); if (route !== p) window.location.hash = `/${p}`; else window.scrollTo(0, 0) }
  const show = (msg: string) => { setToast(msg); window.clearTimeout(timeout.current); timeout.current = window.setTimeout(() => setToast(''), 3800) }
  const discover = (s?: string) => { setFilters({ ...blank, spec: s ?? '' }); go('doctors') }
  const search = (query: string, city: string) => { setFilters({ ...blank, query, city }); go('doctors') }
  const toggle = (d: Doctor) => { const exists = saved.includes(d.id); setSaved(prev => exists ? prev.filter(n => n !== d.id) : [...prev, d.id]); show(exists ? 'پزشک از علاقه‌مندی‌ها حذف شد.' : 'پزشک به علاقه‌مندی‌ها اضافه شد.') }
  const select = (d: Doctor, next: 'profile' | 'booking', preserve = false) => { if (!preserve || selectionDoc.current !== d.id) setSelection({ day: null, time: '' }); selectionDoc.current = d.id; go(`${next}/${d.id}`) }
  const currentSlot = doc && selectionDoc.current === doc.id ? selection : { day: null, time: '' }
  const updateSlot = (s: Selection) => { if (doc) selectionDoc.current = doc.id; setSelection(s) }
  const card = (d: Doctor) => <DoctorCard key={d.id} doc={d} saved={saved.includes(d.id)} toggle={() => toggle(d)} open={() => select(d, 'profile')} book={() => select(d, 'booking')} />
  const links = [['home', 'خانه'], ['doctors', 'جست‌وجوی پزشک'], ['favorites', 'علاقه‌مندی‌ها'], ['dashboard', 'نوبت‌های من']]
  const toggleTheme = () => setDark(v => !v)
  const navItems = links.map(([p, label]) => <a key={p} href={`#/${p}`} onClick={() => setMenu(false)} aria-current={page === p ? 'page' : undefined} className={`flex min-h-11 items-center rounded-lg px-2.5 text-sm font-bold hover:bg-soft hover:text-accent ${page === p ? 'text-accent' : 'text-muted'}`}>{label}</a>)
  const finish = (b: Omit<Booking, 'ref' | 'status'>) => { const ref = `PZ-${1000 + booked.length}`; setBooked(prev => [{ ...b, ref, status: 'upcoming' }, ...prev]); setLastBooking(ref); setSelection({ day: null, time: '' }); go('confirmation') }
  return <>
    <a href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-panel focus:p-4">رفتن به محتوای اصلی</a>
    <header className="sticky top-0 z-30 border-b border-line bg-panel"><div className={`${wrap} flex min-h-[70px] items-center justify-between gap-2 sm:min-h-[74px]`}><Brand onClick={() => go('home')} /><nav className="hidden items-center gap-2 lg:flex" aria-label="ناوبری اصلی">{navItems}</nav><div className="flex items-center gap-2"><IconButton icon={dark ? 'sun' : 'moon'} label={dark ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تیره'} onClick={toggleTheme} /><Button tone="outline" className="hidden sm:inline-flex" onClick={() => go(user.name ? 'dashboard' : 'auth')}><Icon name="user" size={17} />{user.name ? 'حساب کاربری' : 'ورود / ثبت‌نام'}</Button><Button className="hidden md:inline-flex" onClick={() => discover()}><Icon name="calendar" size={17} /> دریافت نوبت</Button><button type="button" aria-label={menu ? 'بستن منو' : 'باز کردن منو'} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-xl border border-line text-ink lg:hidden"><Icon name={menu ? 'close' : 'menu'} /></button></div></div>{menu && <nav id="mobile-nav" className={`${wrap} grid grid-cols-2 gap-2 border-t border-line py-3 lg:hidden`} aria-label="منوی موبایل">{navItems}<Button tone="outline" onClick={() => go(user.name ? 'dashboard' : 'auth')}>{user.name ? 'حساب کاربری' : 'ورود / ثبت‌نام'}</Button><Button onClick={() => discover()}>دریافت نوبت</Button></nav>}</header>
    <main id="main-content" ref={main} tabIndex={-1} className="min-h-[65vh]">
      {page === 'home' && <Home search={search} discover={discover} card={card} />}
      {page === 'doctors' && <Discovery filters={filters} change={setFilters} card={card} />}
      {page === 'profile' && doc && <Profile key={doc.id} doc={doc} saved={saved.includes(doc.id)} toggle={() => toggle(doc)} selection={currentSlot} setSelection={updateSlot} book={() => select(doc, 'booking', true)} booked={booked} go={go} />}
      {page === 'booking' && doc && <BookingFlow key={doc.id} doc={doc} selection={currentSlot} setSelection={updateSlot} booked={booked} initialStep={0} user={user} back={() => select(doc, 'profile', true)} finish={finish} />}
      {page === 'confirmation' && <Confirmation booking={booked.find(b => b.ref === lastBooking)} go={go} />}
      {page === 'dashboard' && <Dashboard user={user} setUser={setUser} booked={booked} savedCount={saved.length} go={go} cancel={ref => { setBooked(prev => prev.map(b => b.ref === ref ? { ...b, status: 'cancelled' } : b)); show('نوبت آزمایشی لغو شد.') }} notice={show} />}
      {page === 'favorites' && <div className={`${wrap} py-8 sm:py-12`}><h1 className="text-3xl font-black sm:text-4xl">پزشکان مورد علاقه</h1><p className="mb-6 mt-2 text-sm leading-7 text-muted">{fa(saved.length)} پزشک ذخیره شده است. از همین‌جا می‌توانید نوبت بگیرید.</p>{saved.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{doctors.filter(d => saved.includes(d.id)).map(card)}</div> : <Empty icon="heart" title="هنوز پزشکی ذخیره نکرده‌اید" desc="روی قلبِ کارت پزشک بزنید تا برای مراجعه بعدی در این فهرست بماند."><Button onClick={() => discover()}>مشاهده پزشکان</Button></Empty>}</div>}
      {page === 'auth' && <Auth done={u => { setUser(u); show('به حساب آزمایشی وارد شدید.'); go('dashboard') }} />}
      {page === 'design-system' && <SystemShowcase dark={dark} toggleTheme={toggleTheme} />}
      {(!['home', 'doctors', 'profile', 'booking', 'confirmation', 'dashboard', 'favorites', 'auth', 'design-system'].includes(page) || (['profile', 'booking'].includes(page) && !doc)) && <div className={`${wrap} py-10`}><Empty icon="search" title="این صفحه پیدا نشد" desc="برای ادامه به فهرست پزشکان بروید."><Button onClick={() => discover()}>مشاهده پزشکان</Button></Empty></div>}
    </main>
    <footer className="border-t border-line bg-panel"><div className={`${wrap} grid gap-6 py-8 sm:grid-cols-[1.2fr_1fr_1fr]`}><div><Brand onClick={() => go('home')} /><p className="mt-2 max-w-[320px] text-sm leading-7 text-muted">پزشکینو؛ نمونه تعاملی جست‌وجوی پزشک، نوبت‌گیری و مدیریت مراجعه.</p></div><div className="flex flex-col items-start"><h2 className="font-black">دسترسی سریع</h2><Button tone="plain" onClick={() => discover()}>جست‌وجوی پزشک</Button><Button tone="plain" onClick={() => go('dashboard')}>نوبت‌های من</Button></div><div className="flex flex-col items-start"><h2 className="font-black">درباره این نمونه</h2><Button tone="plain" onClick={() => go('design-system')}>سیستم طراحی</Button><p className="text-sm leading-7 text-muted">رزروها، حساب و علاقه‌مندی‌ها با بارگذاری دوباره پاک می‌شوند.</p></div></div><div className="border-t border-line"><div className={`${wrap} py-4 text-sm text-muted`}>© {localDate(today, { year: 'numeric' })} پزشکینو · اطلاعات و آمار این سایت نمونه هستند.</div></div></footer>
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center">{toast && <p className="flex items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white shadow-xl"><Icon name="check" size={18} />{toast}</p>}</div>
  </>
}
