'use client'
import { useState } from 'react'
import { money, type Client } from '@/lib/agenda'
import { saveClient } from '@/app/admin/(protected)/ajanda/actions'
import { Notice, Sheet, cardClass, inputClass, primaryClass, useAction } from './ui'

const FIELDS = [
  { name: 'name', label: 'Ad', mode: 'text' },
  { name: 'default_fee', label: 'Seans ücreti (₺)', mode: 'numeric' },
  { name: 'age', label: 'Yaş', mode: 'numeric' },
  { name: 'parent_name', label: 'Veli adı', mode: 'text' },
  { name: 'phone', label: 'Telefon', mode: 'tel' },
] as const

export default function Clients({ clients }: { clients: Client[] }) {
  const [selected, setSelected] = useState<Client | null>(null)
  const [query, setQuery] = useState('')
  const visible = clients.filter(c => c.name.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')))

  return (
    <div>
      <input type="search" aria-label="Danışan ara" placeholder="Danışan ara…" value={query} onChange={e => setQuery(e.target.value)} className={`${inputClass} mb-3`} />
      <div className={`${cardClass} divide-y divide-beige/60`} style={{ boxShadow: 'var(--shadow-card)' }}>
        {visible.length === 0 && <p className="text-center text-sm text-text-soft py-6 px-4">Danışanlar, randevu ekledikçe burada birikir.</p>}
        {visible.map(c => (
          <button key={c.id} onClick={() => setSelected(c)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
            <span className="min-w-0">
              <span className="block truncate text-text-main">{c.name}</span>
              <span className="block text-xs text-text-soft">{[c.age && `${c.age} yaş`, c.parent_name && `veli: ${c.parent_name}`].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="text-sm text-text-soft">{c.default_fee ? money(c.default_fee) : '—'}</span>
          </button>
        ))}
      </div>
      {selected && <ClientSheet client={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function ClientSheet({ client, onClose }: { client: Client; onClose: () => void }) {
  const { run, isPending, notice } = useAction()

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    run(() => saveClient(data), onClose)
  }

  return (
    <Sheet title="Danışan" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <input type="hidden" name="id" value={client.id} />
        {FIELDS.map(f => (
          <div key={f.name}>
            <label className="block text-sm text-text-soft mb-1" htmlFor={`c-${f.name}`}>{f.label}</label>
            <input id={`c-${f.name}`} name={f.name} inputMode={f.mode} defaultValue={client[f.name] ?? ''} required={f.name === 'name'} className={inputClass} />
          </div>
        ))}
        <Notice text={notice} />
        <button disabled={isPending} className={primaryClass}>Kaydet</button>
      </form>
    </Sheet>
  )
}
