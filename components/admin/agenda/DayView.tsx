'use client'
import { useOptimistic, useState } from 'react'
import {
  addDays, confirmMessage, formatDate, money, phoneOf, totalOf, trDate, trTime, weekStart, whatsappLink,
  type Block, type Client, type Session,
} from '@/lib/agenda'
import { decideRequest, deleteBlock, setSessionFlag } from '@/app/admin/(protected)/ajanda/actions'
import { AskConfirm, Notice, Pill, cardClass, useAction, useSwipe } from './ui'
import { BlockSheet, SessionSheet } from './Sheets'

interface Props {
  date: string
  today: string
  sessions: Session[]
  pending: Session[]
  blocks: Block[]
  clients: Client[]
  onDate: (date: string) => void
}

type Toggle = { id: string; flag: 'confirmed' | 'paid'; value: boolean }

export default function DayView({ date, today, sessions, pending, blocks, clients, onDate }: Props) {
  const { run, isPending, notice } = useAction()
  const [editing, setEditing] = useState<Session | 'new' | null>(null)
  const [blocking, setBlocking] = useState(false)
  // Dokunuş hemen görünsün, kayıt arkada tamamlansın.
  const [list, applyToggle] = useOptimistic(sessions, (state, t: Toggle) =>
    state.map(s => (s.id === t.id ? { ...s, [t.flag]: t.value } : s)))

  const monday = weekStart(date)
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const daySessions = list.filter(s => trDate(s.start_datetime) === date)
  const dayBlocks = blocks.filter(b => trDate(b.start_datetime) <= date && trDate(b.end_datetime) >= date)
  const sum = (rows: Session[]) => rows.reduce((total, r) => total + totalOf(r), 0)
  const vatSum = (rows: Session[]) => rows.reduce((total, r) => total + (r.vat ?? 0), 0)
  const monthSessions = list.filter(s => trDate(s.start_datetime).slice(0, 7) === date.slice(0, 7))

  // Tarih hangi yoldan değişirse değişsin, kayma yönü önceki güne göre belirlenir.
  const [shown, setShown] = useState({ date, animation: 'anim-fade', weekAnimation: '' })
  if (shown.date !== date) {
    const animation = date > shown.date ? 'anim-next' : 'anim-prev'
    setShown({ date, animation, weekAnimation: weekStart(shown.date) === monday ? shown.weekAnimation : animation })
  }
  const daySwipe = useSwipe(step => onDate(addDays(date, step)))
  const weekSwipe = useSwipe(step => onDate(addDays(date, step * 7)))
  const upcoming = pending.filter(p => trDate(p.start_datetime) >= today)
  const stale = pending.filter(p => trDate(p.start_datetime) < today)

  function toggle(session: Session, flag: Toggle['flag']) {
    const value = !session[flag]
    run(() => {
      applyToggle({ id: session.id, flag, value })
      return setSessionFlag(session.id, flag, value)
    })
  }

  const requestCard = (p: Session) => (
    <div key={p.id} className="rounded-2xl bg-yellow-50 border border-yellow-200 p-4 mb-2">
      <p className="text-text-main font-medium">{p.name}</p>
      <p className="text-sm text-text-soft">
        {formatDate(trDate(p.start_datetime), { day: 'numeric', month: 'long', weekday: 'long' })} · {trTime(p.start_datetime)}
      </p>
      {p.note && <p className="text-sm text-text-soft mt-1">{p.note}</p>}
      <div className="flex gap-2 mt-3">
        <button disabled={isPending} onClick={() => run(() => decideRequest(p.id, true))} className="flex-1 rounded-lg bg-coffee-dark text-white py-2.5 text-sm">Onayla</button>
        <button disabled={isPending} onClick={() => confirm('Talep reddedilsin mi?') && run(() => decideRequest(p.id, false))} className="flex-1 rounded-lg border border-beige bg-white text-text-soft py-2.5 text-sm">Reddet</button>
        {p.phone && (
          <>
            <a href={`tel:${p.phone}`} className="rounded-lg border border-beige bg-white px-3 py-2.5 text-sm text-coffee-dark">Ara</a>
            <a href={whatsappLink(p.phone)} target="_blank" rel="noreferrer" className="rounded-lg border border-beige bg-white px-3 py-2.5 text-sm text-coffee-dark">WhatsApp</a>
          </>
        )}
      </div>
    </div>
  )

  return (
    <div className="pb-20">
      {upcoming.length > 0 && (
        <section className="mb-5">
          <h2 className="text-sm text-text-soft mb-2">Siteden gelen talepler ({upcoming.length})</h2>
          {upcoming.map(requestCard)}
        </section>
      )}
      {stale.length > 0 && (
        <details className="mb-4">
          <summary className="text-sm text-text-soft py-2 cursor-pointer">Geçmiş tarihli yanıtsız talepler ({stale.length})</summary>
          {stale.map(requestCard)}
        </details>
      )}

      <div className="flex items-center gap-3 mb-3">
        <Arrow label="Önceki hafta" d="M15 5l-7 7 7 7" onClick={() => onDate(addDays(date, -7))} />
        <label className="relative flex-1 text-center">
          <span className="block text-[1.65rem] font-bold leading-tight text-coffee-dark">{formatDate(date, { day: 'numeric', month: 'long' })}</span>
          <span className="block text-sm text-text-soft">{formatDate(date, { weekday: 'long' })} · {date.slice(0, 4)} ▾</span>
          <input
            type="date"
            aria-label="Tarihe git"
            value={date}
            onChange={e => e.target.value && onDate(e.target.value)}
            onClick={e => { try { e.currentTarget.showPicker() } catch {} }}
            className="absolute inset-0 w-full h-full opacity-0"
          />
        </label>
        <Arrow label="Sonraki hafta" d="M9 5l7 7-7 7" onClick={() => onDate(addDays(date, 7))} />
      </div>

      <div {...weekSwipe} className="mb-2">
        <div key={monday} className={`relative grid grid-cols-7 ${shown.weekAnimation}`}>
          <span
            aria-hidden="true"
            className="absolute left-0 top-[1.6rem] w-[calc(100%/7)] flex justify-center transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)]"
            style={{ transform: `translateX(${days.indexOf(date) * 100}%)` }}
          >
            <span className="w-11 h-11 rounded-full bg-coffee-dark" />
          </span>
          {days.map(d => {
            const count = list.filter(s => trDate(s.start_datetime) === d).length
            const selected = d === date
            return (
              <button key={d} type="button" onClick={() => onDate(d)} aria-pressed={selected} className="relative flex flex-col items-center">
                <span className="h-[1.6rem] text-xs text-text-soft">{formatDate(d, { weekday: 'short' })}</span>
                <span className={`w-11 h-11 flex items-center justify-center text-lg ${selected ? 'text-white font-semibold' : d === today ? 'text-coffee font-bold' : 'text-text-main'}`}>
                  {Number(d.slice(8))}
                </span>
                <span className="h-5 text-xs text-coffee">{count || ''}</span>
              </button>
            )
          })}
        </div>
      </div>
      {date !== today && (
        <div className="flex justify-center mb-3">
          <button type="button" onClick={() => onDate(today)} className="h-10 rounded-full bg-beige px-5 text-sm text-coffee-dark">Bugüne dön</button>
        </div>
      )}

      <Notice text={notice} />

      <div {...daySwipe} className="min-h-[45vh]">
      <div key={date} className={shown.animation}>

      {dayBlocks.map(b => (
        <div key={b.id} className="flex items-center gap-3 rounded-2xl bg-beige/70 px-4 py-3 mb-2">
          <div className="flex-1 min-w-0">
            <p className="text-text-main">🌿 {b.reason}</p>
            <p className="text-xs text-text-soft">
              {trTime(b.start_datetime) === '00:00' && trTime(b.end_datetime) === '23:59' ? 'Tüm gün' : `${trTime(b.start_datetime)}–${trTime(b.end_datetime)}`} · sitede kapalı
            </p>
          </div>
          <button disabled={isPending} onClick={() => confirm('Bu kayıt silinsin mi?') && run(() => deleteBlock(b.id))} className="text-sm text-text-soft px-2 py-2">Sil</button>
        </div>
      ))}

      {daySessions.length > 0 && (
        <p className="text-xs text-text-soft mb-2 px-1">
          {daySessions.length} randevu · {daySessions.filter(s => s.confirmed).length} teyitli · {daySessions.filter(s => s.paid).length} ödendi
        </p>
      )}

      <div className={`${cardClass} divide-y divide-beige/60`} style={{ boxShadow: 'var(--shadow-card)' }}>
        {daySessions.length === 0 && <p className="text-center text-sm text-text-soft py-8">Bu güne randevu yok.</p>}
        {daySessions.map(s => {
          const phone = phoneOf(s, clients)
          return (
            <div key={s.id} className="px-4 py-3">
              <button type="button" onClick={() => setEditing(s)} className="w-full flex items-center gap-3 text-left">
                <span className="w-12 shrink-0 text-coffee">{trTime(s.start_datetime)}</span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-text-main">{s.name}</span>
                  {(s.online || s.kind === 'ebeveyn') && (
                    <span className="block text-xs text-text-soft">{[s.kind === 'ebeveyn' && 'ebeveyn seansı', s.online && 'online'].filter(Boolean).join(' · ')}</span>
                  )}
                </span>
                <span className="text-right text-sm text-text-soft">
                  <span className="block">{s.fee ? money(totalOf(s)) : '—'}</span>
                  {s.vat !== null && <span className="block text-xs">KDV dahil</span>}
                </span>
                <span aria-hidden="true" className="text-beige-mid">›</span>
              </button>
              <div className="flex flex-wrap gap-2 mt-2">
                <Pill checked={s.confirmed} on="Teyitli" off="Teyit" tone="coffee" label={`${s.name}: teyit`} onClick={() => toggle(s, 'confirmed')} />
                <Pill checked={s.paid} on="Ödendi" off="Ödeme" tone="green" label={`${s.name}: ödeme`} onClick={() => toggle(s, 'paid')} />
                {!s.confirmed && phone && trDate(s.start_datetime) >= today && (
                  <AskConfirm href={whatsappLink(phone, confirmMessage(s.start_datetime))} />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        {[
          { label: 'Gün', rows: daySessions },
          { label: formatDate(date, { month: 'long' }), rows: monthSessions },
        ].map(({ label, rows }) => (
          <div key={label} className={`${cardClass} p-4`} style={{ boxShadow: 'var(--shadow-card)' }}>
            <dt className="text-xs text-text-soft">{label} · ödenen</dt>
            <dd className="font-serif text-xl text-coffee-dark">{money(sum(rows.filter(s => s.paid)))}</dd>
            <dd className="text-xs text-text-soft">KDV {money(vatSum(rows.filter(s => s.paid)))}</dd>
            <dd className="text-xs text-text-soft">genel toplam {money(sum(rows))}</dd>
          </div>
        ))}
      </dl>

      <button onClick={() => setBlocking(true)} className="w-full mt-4 rounded-2xl border border-coffee-dark text-coffee-dark py-3.5">
        İzin / etkinlik ekle
      </button>
      </div>
      </div>

      <button
        onClick={() => setEditing('new')}
        className="fixed right-4 z-30 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:right-8 md:bottom-8 rounded-full bg-coffee-dark text-white px-5 h-14 shadow-lg"
      >
        + Randevu
      </button>

      {editing && <SessionSheet session={editing === 'new' ? null : editing} date={date} clients={clients} onClose={() => setEditing(null)} />}
      {blocking && <BlockSheet date={date} onClose={() => setBlocking(false)} />}
    </div>
  )
}

export function Arrow({ label, d, onClick }: { label: string; d: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="shrink-0 w-14 h-14 rounded-full bg-white text-coffee-dark flex items-center justify-center" style={{ boxShadow: 'var(--shadow-card)' }}>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </button>
  )
}
