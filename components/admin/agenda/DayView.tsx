'use client'
import Link from 'next/link'
import { useOptimistic, useState } from 'react'
import {
  addDays, confirmMessage, formatDate, money, phoneOf, trDate, trTime, weekStart, whatsappLink,
  type Block, type Client, type Session,
} from '@/lib/agenda'
import { decideRequest, deleteBlock, setSessionFlag } from '@/app/admin/(protected)/ajanda/actions'
import { AskConfirm, Notice, Pill, cardClass, useAction } from './ui'
import { BlockSheet, SessionSheet } from './Sheets'
import Pending from './Pending'

interface Props {
  date: string
  today: string
  sessions: Session[]
  pending: Session[]
  blocks: Block[]
  clients: Client[]
  monthPaid: number
  monthExpected: number
}

type Toggle = { id: string; flag: 'confirmed' | 'paid'; value: boolean }

export default function DayView({ date, today, sessions, pending, blocks, clients, monthPaid, monthExpected }: Props) {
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
  const dayPaid = daySessions.filter(s => s.paid).reduce((t, s) => t + (s.fee ?? 0), 0)
  const dayExpected = daySessions.reduce((t, s) => t + (s.fee ?? 0), 0)
  const link = (d: string) => `/admin/ajanda?d=${d}`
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

      <div className="flex items-center justify-between mb-3">
        <Link href={link(addDays(date, -7))} aria-label="Önceki hafta" className="px-4 py-2 text-2xl text-coffee-dark">‹</Link>
        <p className="font-serif text-lg text-coffee-dark">{formatDate(date, { day: 'numeric', month: 'long', weekday: 'long' })}</p>
        <Link href={link(addDays(date, 7))} aria-label="Sonraki hafta" className="px-4 py-2 text-2xl text-coffee-dark">›</Link>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-3">
        {days.map(d => {
          const count = list.filter(s => trDate(s.start_datetime) === d).length
          const selected = d === date
          return (
            <Link key={d} href={link(d)} className={`relative rounded-xl py-2 text-center ${selected ? 'bg-coffee-dark text-white' : 'bg-white text-text-main'}`}>
              <span className="block text-[0.7rem] opacity-70">{formatDate(d, { weekday: 'short' })}</span>
              <span className={`block text-base ${d === today && !selected ? 'text-coffee underline' : ''}`}>{Number(d.slice(8))}</span>
              <span className="block text-[0.7rem] h-4 opacity-70">{count || ''}</span>
              <Pending />
            </Link>
          )
        })}
      </div>
      {date !== today && <Link href={link(today)} className="block text-center text-sm text-coffee mb-3">Bugüne dön</Link>}

      <Notice text={notice} />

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
                <span className="text-sm text-text-soft">{s.fee ? money(s.fee) : '—'}</span>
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
        {[['Gün', dayPaid, dayExpected], [formatDate(date, { month: 'long' }), monthPaid, monthExpected]].map(([label, paid, expected]) => (
          <div key={label} className={`${cardClass} p-4`} style={{ boxShadow: 'var(--shadow-card)' }}>
            <dt className="text-xs text-text-soft">{label} · ödenen</dt>
            <dd className="font-serif text-xl text-coffee-dark">{money(Number(paid))}</dd>
            <dd className="text-xs text-text-soft">toplam {money(Number(expected))}</dd>
          </div>
        ))}
      </dl>

      <button onClick={() => setBlocking(true)} className="w-full mt-4 rounded-lg border border-coffee-dark text-coffee-dark py-3">
        İzin / etkinlik ekle
      </button>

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
