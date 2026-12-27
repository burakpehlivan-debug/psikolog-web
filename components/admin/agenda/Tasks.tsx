'use client'
import { useOptimistic } from 'react'
import {
  confirmMessage, formatDate, money, phoneOf, totalOf, trDate, trTime, whatsappLink,
  type Client, type Session, type Todo,
} from '@/lib/agenda'
import { addTodo, deleteTodo, setSessionFlag, setTodo, type SessionFlag } from '@/app/admin/(protected)/ajanda/actions'
import { AskConfirm, Check, Notice, Pill, cardClass, inputClass, useAction } from './ui'

interface Props {
  toConfirm: Session[]
  unpaid: Session[]
  receipts: Session[]
  todos: Todo[]
  clients: Client[]
}

export default function Tasks({ toConfirm, unpaid, receipts, todos, clients }: Props) {
  const { run, isPending, notice } = useAction()
  const [hidden, hide] = useOptimistic<string[], string>([], (state, key) => [...state, key])

  function mark(session: Session, flag: SessionFlag) {
    run(() => {
      hide(`${flag}:${session.id}`)
      return setSessionFlag(session.id, flag, true)
    })
  }

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    run(() => addTodo(new FormData(form)), () => form.reset())
  }

  function section(title: string, empty: string, items: Session[], flag: SessionFlag, actions: (s: Session) => React.ReactNode) {
    const visible = items.filter(s => !hidden.includes(`${flag}:${s.id}`))
    return (
      <section>
        <h2 className="font-serif text-lg text-coffee-dark mb-2">{title} ({visible.length})</h2>
        <div className={`${cardClass} divide-y divide-beige/60`} style={{ boxShadow: 'var(--shadow-card)' }}>
          {visible.length === 0 && <p className="text-center text-sm text-text-soft py-4">{empty}</p>}
          {visible.map(s => (
            <div key={s.id} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-text-main">{s.name}</span>
                  <span className="block text-xs text-text-soft">
                    {formatDate(trDate(s.start_datetime), { day: 'numeric', month: 'long' })} · {trTime(s.start_datetime)}
                  </span>
                </span>
                {s.fee ? <span className="text-sm text-text-soft">{money(totalOf(s))}</span> : null}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">{actions(s)}</div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className="space-y-6">
      <Notice text={notice} />

      {section('Teyit bekleyen', 'Bugün ve yarın için hepsi teyitli.', toConfirm, 'confirmed', s => {
        const phone = phoneOf(s, clients)
        return (
          <>
            <Pill checked={false} on="Teyitli" off="Teyit edildi" tone="coffee" label={`${s.name}: teyit`} onClick={() => mark(s, 'confirmed')} />
            {phone && <AskConfirm href={whatsappLink(phone, confirmMessage(s.start_datetime))} />}
          </>
        )
      })}

      {section('Ödeme bekleyen', 'Bekleyen ödeme yok.', unpaid, 'paid', s => (
        <Pill checked={false} on="Ödendi" off="Ödendi" tone="green" label={`${s.name}: ödendi`} onClick={() => mark(s, 'paid')} />
      ))}

      {section('Makbuz kes, ilet', 'Bekleyen makbuz yok.', receipts, 'receipt_sent', s => (
        <Pill checked={false} on="İletildi" off="Makbuz iletildi" tone="coffee" label={`${s.name}: makbuz iletildi`} onClick={() => mark(s, 'receipt_sent')} />
      ))}

      <section>
        <h2 className="font-serif text-lg text-coffee-dark mb-2">Yapılacaklar</h2>
        <form onSubmit={add} className="flex gap-2 mb-2">
          <input name="text" required aria-label="Yeni iş" placeholder="Yeni iş…" className={inputClass} />
          <button disabled={isPending} className="bg-coffee-dark text-white rounded-lg px-4">Ekle</button>
        </form>
        <div className={`${cardClass} divide-y divide-beige/60`} style={{ boxShadow: 'var(--shadow-card)' }}>
          {todos.map(t => (
            <div key={t.id} className="flex items-center gap-1 pl-1 pr-3">
              <Check checked={t.done} disabled={isPending} label={t.text} onChange={() => run(() => setTodo(t.id, !t.done))} />
              <span className={`flex-1 min-w-0 py-3 break-words ${t.done ? 'line-through text-text-soft' : 'text-text-main'}`}>{t.text}</span>
              <button disabled={isPending} onClick={() => confirm('Silinsin mi?') && run(() => deleteTodo(t.id))} className="text-sm text-text-soft p-2">Sil</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
