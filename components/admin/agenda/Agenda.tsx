'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { addDays, parseDate, type Block, type Client, type Session, type Todo } from '@/lib/agenda'
import DayView from './DayView'
import Tasks from './Tasks'
import Clients from './Clients'
import Records from './Records'

const TABS = [
  { key: 'gun', label: 'Ajanda' },
  { key: 'kayitlar', label: 'Kayıtlar' },
  { key: 'isler', label: 'İşler' },
  { key: 'danisanlar', label: 'Danışanlar' },
]

interface Props {
  today: string
  from: string
  to: string
  sessions: Session[]
  pending: Session[]
  blocks: Block[]
  clients: Client[]
  todos: Todo[]
  receipts: Session[]
  toConfirm: Session[]
  unpaid: Session[]
}

export default function Agenda({ today, from, to, sessions, pending, blocks, clients, todos, receipts, toConfirm, unpaid }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const date = parseDate(params.get('d')) ?? today
  const index = Math.max(0, TABS.findIndex(t => t.key === params.get('tab')))
  const tab = TABS[index].key
  const openCount = toConfirm.length + unpaid.length + receipts.length + todos.filter(t => !t.done).length

  // Yüklü aralıktaki geçişler sunucuya gitmeden anında olur.
  function go(nextDate: string, nextTab = tab) {
    const url = `${pathname}?tab=${nextTab}&d=${nextDate}`
    if (nextDate >= addDays(from, 7) && nextDate < addDays(to, -7)) window.history.replaceState(null, '', url)
    else router.replace(url, { scroll: false })
  }

  // Uygulamaya geri dönüldüğünde yeni talepler görünsün.
  useEffect(() => {
    let hiddenAt = 0
    function onChange() {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > 60_000) router.refresh()
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [router])

  return (
    <div className="max-w-xl mx-auto">
      <nav className="relative grid grid-cols-4 rounded-2xl bg-beige/70 p-1 mb-4">
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-xl bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)]"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {TABS.map(t => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => go(date, t.key)}
            className={`relative h-11 text-sm ${tab === t.key ? 'text-coffee-dark font-semibold' : 'text-text-soft'}`}
          >
            {t.label}
            {t.key === 'isler' && openCount > 0 && <span className="ml-1 text-xs text-coffee">({openCount})</span>}
          </button>
        ))}
      </nav>

      <div key={tab} className="anim-fade">
        {tab === 'gun' && <DayView date={date} today={today} sessions={sessions} pending={pending} blocks={blocks} clients={clients} onDate={d => go(d)} />}
        {tab === 'kayitlar' && <Records date={date} sessions={sessions} clients={clients} onDate={d => go(d)} />}
        {tab === 'isler' && <Tasks toConfirm={toConfirm} unpaid={unpaid} receipts={receipts} todos={todos} clients={clients} />}
        {tab === 'danisanlar' && <Clients clients={clients} />}
      </div>
    </div>
  )
}
