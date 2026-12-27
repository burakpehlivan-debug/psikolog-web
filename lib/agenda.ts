// Türkiye her zaman UTC+3; sunucu UTC'de çalıştığı için tarih/saat burada çevrilir.
const OFFSET = 3 * 60 * 60 * 1000

export const toIso = (date: string, time: string) => new Date(`${date}T${time}:00+03:00`).toISOString()
export const trDate = (iso: string | number) => new Date(new Date(iso).getTime() + OFFSET).toISOString().slice(0, 10)
export const trTime = (iso: string) => new Date(new Date(iso).getTime() + OFFSET).toISOString().slice(11, 16)
export const today = () => trDate(Date.now())

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const weekStart = (date: string) => addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7))

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('tr-TR', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))

export const parseDate = (value?: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : null

export const money = (value: number) => `${value.toLocaleString('tr-TR')} ₺`

export function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, '').replace(/^00/, '')
  if (d.length === 11 && d.startsWith('0')) return `9${d}`
  if (d.length === 10 && d.startsWith('5')) return `90${d}`
  return d
}

export const whatsappLink = (phone: string, message?: string) =>
  `https://wa.me/${phoneDigits(phone)}${message ? `?text=${encodeURIComponent(message)}` : ''}`

export const confirmMessage = (iso: string) =>
  `Merhaba, ${formatDate(trDate(iso), { day: 'numeric', month: 'long', weekday: 'long' })} saat ${trTime(iso)} randevunuzu teyit eder misiniz?`

export const phoneOf = (session: Session, clients: Client[]) =>
  clients.find(c => c.id === session.client_id)?.phone || session.phone

export const VAT_RATE = 0.2
/** Ücret KDV hariçtir; KDV üstüne eklenir. */
export const vatOf = (fee: number | null) => (fee ? Math.round(fee * VAT_RATE) : 0)
// "4.800" ve "800,50" gibi yazımlar tam sayıya çevrilir.
export function parseAmount(value: string): number | null {
  const raw = value.split(',')[0].replace(/\D/g, '')
  return raw ? Math.min(Number(raw), 1_000_000) : null
}

export const totalOf = (s: { fee: number | null; vat: number | null }) => (s.fee ?? 0) + (s.vat ?? 0)

export interface Client {
  id: string
  name: string
  parent_name: string | null
  age: number | null
  phone: string | null
  default_fee: number | null
  default_vat: boolean
}

export interface Session {
  id: string
  client_id: string | null
  name: string
  phone: string | null
  note: string | null
  start_datetime: string
  end_datetime: string
  status: 'pending' | 'approved' | 'rejected'
  fee: number | null
  vat: number | null
  confirmed: boolean
  paid: boolean
  receipt_sent: boolean
  kind: 'seans' | 'ebeveyn'
  online: boolean
  series_id: string | null
}

export interface Block {
  id: string
  start_datetime: string
  end_datetime: string
  reason: string | null
}

export interface Todo {
  id: string
  text: string
  done: boolean
}
