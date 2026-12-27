'use client'
import { useEffect, useOptimistic, useState } from 'react'
import { addDays, formatDate, money, parseAmount, totalOf, trDate, trTime, vatOf, type Client, type Session } from '@/lib/agenda'
import { saveAmounts } from '@/app/admin/(protected)/ajanda/actions'
import { cardClass, useAction, useSwipe } from './ui'
import { Arrow } from './DayView'
import { SessionSheet } from './Sheets'

const COLUMNS = 'grid grid-cols-[1fr_2.75rem_1fr_5.5rem] gap-2 items-center'

type Patch = { id: string; fee: number | null; vat: number | null }

interface Props {
  date: string
  sessions: Session[]
  clients: Client[]
  onDate: (date: string) => void
}

export default function Records({ date, sessions, clients, onDate }: Props) {
  const { run, notice, dismiss } = useAction()
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(dismiss, 4000)
    return () => clearTimeout(timer)
  }, [notice, dismiss])
  const [forward, setForward] = useState(true)
  const [editing, setEditing] = useState<Session | null>(null)
  const [list, applyPatch] = useOptimistic(sessions, (state, p: Patch) =>
    state.map(s => (s.id === p.id ? { ...s, fee: p.fee, vat: p.vat } : s)))

  const month = date.slice(0, 7)
  const rows = list.filter(s => trDate(s.start_datetime).slice(0, 7) === month)
  const paid = rows.filter(s => s.paid)
  const previous = () => onDate(`${addDays(`${month}-01`, -1).slice(0, 7)}-01`)
  const next = () => onDate(`${addDays(`${month}-01`, 32).slice(0, 7)}-01`)
  const swipe = useSwipe(step => (step > 0 ? next() : previous()))

  const feeSum = (items: Session[]) => items.reduce((total, s) => total + (s.fee ?? 0), 0)
  const vatSum = (items: Session[]) => items.reduce((total, s) => total + (s.vat ?? 0), 0)

  function save(session: Session, fee: number | null, vat: number | null, carry = forward) {
    if (fee === session.fee && vat === session.vat) return
    run(() => {
      applyPatch({ id: session.id, fee, vat })
      return saveAmounts(session.id, fee, vat, carry)
    })
  }

  return (
    <div>
      <div {...swipe} className="flex items-center gap-3 mb-3">
        <Arrow label="Önceki ay" d="M15 5l-7 7 7 7" onClick={previous} />
        <p className="flex-1 text-center text-[1.5rem] font-bold text-coffee-dark">{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</p>
        <Arrow label="Sonraki ay" d="M9 5l7 7-7 7" onClick={next} />
      </div>

      <dl className={`${cardClass} p-4 mb-3 grid grid-cols-[1fr_auto_auto] gap-x-5 gap-y-1 text-sm`} style={{ boxShadow: 'var(--shadow-card)' }}>
        <dt />
        <dd className="text-right text-xs text-text-soft">Ödenen</dd>
        <dd className="text-right text-xs text-text-soft">Tümü</dd>
        {[
          ['Ücret', feeSum(paid), feeSum(rows)],
          ['KDV', vatSum(paid), vatSum(rows)],
        ].map(([label, a, b]) => (
          <div key={label} className="contents">
            <dt className="text-text-soft">{label}</dt>
            <dd className="text-right">{money(Number(a))}</dd>
            <dd className="text-right">{money(Number(b))}</dd>
          </div>
        ))}
        <dt className="font-semibold text-coffee-dark border-t border-beige pt-1">Genel toplam</dt>
        <dd className="text-right font-semibold text-coffee-dark border-t border-beige pt-1">{money(feeSum(paid) + vatSum(paid))}</dd>
        <dd className="text-right font-semibold text-coffee-dark border-t border-beige pt-1">{money(feeSum(rows) + vatSum(rows))}</dd>
      </dl>

      <label className="flex items-center gap-3 px-1 mb-3 text-sm text-text-soft">
        <input type="checkbox" checked={forward} onChange={e => setForward(e.target.checked)} className="w-5 h-5 accent-coffee-dark" />
        Ücret ve KDV tiki sonraki randevulara da uygulansın
      </label>

      <div className={`${COLUMNS} px-3 py-1.5 text-xs text-text-soft sticky top-[env(safe-area-inset-top)] z-10 bg-cream`}>
        <span>Ücret</span>
        <span className="text-center">KDV</span>
        <span>KDV tutarı</span>
        <span className="text-right">Toplam</span>
      </div>
      <div className={`${cardClass} divide-y divide-beige/60`} style={{ boxShadow: 'var(--shadow-card)' }}>
        {rows.length === 0 && <p className="text-center text-sm text-text-soft py-8">Bu ayda kayıt yok.</p>}
        {rows.map(s => <Row key={s.id} session={s} onSave={(fee, vat, carry) => save(s, fee, vat, carry)} onOpen={() => setEditing(s)} />)}
      </div>

      {notice && (
        <p role="status" className="fixed inset-x-4 z-30 mx-auto max-w-md rounded-2xl bg-coffee-dark px-4 py-3 text-center text-sm text-white shadow-lg bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-8 anim-fade">
          {notice}
        </p>
      )}
      {editing && <SessionSheet session={editing} date={date} clients={clients} onClose={() => setEditing(null)} />}
    </div>
  )
}

const asText = (value: number | null) => value?.toString() ?? ''

function Row({ session, onSave, onOpen }: {
  session: Session
  onSave: (fee: number | null, vat: number | null, carry?: boolean) => void
  onOpen: () => void
}) {
  const current = `${session.fee}:${session.vat}`
  const [seen, setSeen] = useState(current)
  const [fee, setFee] = useState(asText(session.fee))
  const [vat, setVat] = useState(asText(session.vat))
  if (seen !== current) {
    setSeen(current)
    setFee(asText(session.fee))
    setVat(asText(session.vat))
  }
  const vatOn = session.vat !== null
  const day = trDate(session.start_datetime)
  const field = 'w-full min-w-0 h-11 rounded-lg border border-beige bg-white px-2 text-base focus:outline-none focus:border-coffee disabled:bg-beige/50'
  const blurOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') e.currentTarget.blur() }

  function commitFee() {
    const nextFee = parseAmount(fee)
    // Otomatik hesaplanmış KDV ücretle birlikte güncellenir; elle yazılan korunur.
    const automatic = session.vat === vatOf(session.fee)
    onSave(nextFee, vatOn && automatic ? vatOf(nextFee) : session.vat)
  }

  return (
    <div className="px-3 py-2.5">
      <button type="button" onClick={onOpen} className="w-full flex items-center gap-2 text-left">
        <span className="shrink-0 text-xs text-coffee">{formatDate(day, { day: 'numeric', month: 'short' })} · {trTime(session.start_datetime)}</span>
        <span className="flex-1 truncate text-text-main">{session.name}</span>
        <span className={`shrink-0 text-xs ${session.paid ? 'text-green-700' : 'text-text-soft'}`}>{session.paid ? '✓ ödendi' : 'bekliyor'}</span>
      </button>
      <div className={`${COLUMNS} mt-1.5`}>
        <input aria-label={`${session.name} ücret`} inputMode="numeric" value={fee} onChange={e => setFee(e.target.value)} onBlur={commitFee} onKeyDown={blurOnEnter} className={field} />
        <label className="flex h-11 items-center justify-center">
          <input
            type="checkbox"
            aria-label={`${session.name} KDV`}
            checked={vatOn}
            onChange={() => onSave(parseAmount(fee), vatOn ? null : vatOf(parseAmount(fee)))}
            className="w-6 h-6 accent-coffee-dark"
          />
        </label>
        <input
          aria-label={`${session.name} KDV tutarı`}
          inputMode="numeric"
          disabled={!vatOn}
          value={vat}
          onChange={e => setVat(e.target.value)}
          onBlur={() => vatOn && onSave(parseAmount(fee), parseAmount(vat) ?? 0, false)}
          onKeyDown={blurOnEnter}
          className={field}
        />
        <span className="text-right text-sm font-semibold text-coffee-dark">{money(totalOf(session))}</span>
      </div>
    </div>
  )
}
