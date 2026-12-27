import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import { addDays, today, toIso, weekStart, type Block, type Client, type Session, type Todo } from '@/lib/agenda'
import DayView from '@/components/admin/agenda/DayView'
import Tasks from '@/components/admin/agenda/Tasks'
import Clients from '@/components/admin/agenda/Clients'
import Pending from '@/components/admin/agenda/Pending'

export const dynamic = 'force-dynamic'

const TABS = [
  { key: 'gun', label: 'Ajanda' },
  { key: 'isler', label: 'Yapılacaklar' },
  { key: 'danisanlar', label: 'Danışanlar' },
]

export default async function AjandaPage({ searchParams }: { searchParams: Promise<{ d?: string; tab?: string }> }) {
  const params = await searchParams
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.d ?? '') && !Number.isNaN(Date.parse(params.d!)) ? params.d! : today()
  const tab = TABS.some(t => t.key === params.tab) ? params.tab! : 'gun'

  const admin = createAdminClient()
  const monday = weekStart(date)
  const monthStart = `${date.slice(0, 7)}-01`
  const nextMonth = `${addDays(monthStart, 32).slice(0, 7)}-01`

  const [week, month, pending, blocks, clients, todos, receipts, toConfirm, unpaid] = await Promise.all([
    admin.from('appointments').select('*').eq('status', 'approved')
      .gte('start_datetime', toIso(monday, '00:00')).lt('start_datetime', toIso(addDays(monday, 7), '00:00'))
      .order('start_datetime'),
    admin.from('appointments').select('fee, paid').eq('status', 'approved')
      .gte('start_datetime', toIso(monthStart, '00:00')).lt('start_datetime', toIso(nextMonth, '00:00')),
    admin.from('appointments').select('*').eq('status', 'pending').order('start_datetime'),
    admin.from('blocked_slots').select('*')
      .lt('start_datetime', toIso(addDays(monday, 7), '00:00')).gt('end_datetime', toIso(monday, '00:00'))
      .order('start_datetime'),
    admin.from('clients').select('*').order('name'),
    admin.from('todos').select('*').order('done').order('created_at', { ascending: false }).limit(100),
    admin.from('appointments').select('*').eq('status', 'approved').eq('paid', true).eq('receipt_sent', false)
      .gt('fee', 0).order('start_datetime'),
    admin.from('appointments').select('*').eq('status', 'approved').eq('confirmed', false)
      .gte('start_datetime', toIso(today(), '00:00')).lt('start_datetime', toIso(addDays(today(), 2), '00:00'))
      .order('start_datetime'),
    admin.from('appointments').select('*').eq('status', 'approved').eq('paid', false).gt('fee', 0)
      .lt('start_datetime', new Date().toISOString()).order('start_datetime', { ascending: false }).limit(100),
  ])

  const failed = [week, month, pending, blocks, clients, todos, receipts, toConfirm, unpaid].find(r => r.error)
  if (failed) throw new Error(failed.error!.message)

  const monthRows = month.data as { fee: number | null; paid: boolean }[]
  const sum = (rows: { fee: number | null }[]) => rows.reduce((total, r) => total + (r.fee ?? 0), 0)
  const openCount = [toConfirm, unpaid, receipts].reduce((n, r) => n + (r.data as Session[]).length, 0)
    + (todos.data as Todo[]).filter(t => !t.done).length

  return (
    <div className="max-w-xl mx-auto">
      <nav className="grid grid-cols-3 gap-1 rounded-xl bg-beige/60 p-1 mb-5">
        {TABS.map(t => (
          <Link
            key={t.key}
            href={`/admin/ajanda?tab=${t.key}&d=${date}`}
            className={`relative rounded-lg py-2.5 text-center text-sm ${tab === t.key ? 'bg-white text-coffee-dark shadow-sm' : 'text-text-soft'}`}
          >
            {t.label}
            {t.key === 'isler' && openCount > 0 && <span className="ml-1 text-xs text-coffee">({openCount})</span>}
            <Pending />
          </Link>
        ))}
      </nav>

      {tab === 'gun' && (
        <DayView
          date={date}
          today={today()}
          sessions={week.data as Session[]}
          pending={pending.data as Session[]}
          blocks={blocks.data as Block[]}
          clients={clients.data as Client[]}
          monthPaid={sum(monthRows.filter(r => r.paid))}
          monthExpected={sum(monthRows)}
        />
      )}
      {tab === 'isler' && (
        <Tasks
          toConfirm={toConfirm.data as Session[]}
          unpaid={unpaid.data as Session[]}
          receipts={receipts.data as Session[]}
          todos={todos.data as Todo[]}
          clients={clients.data as Client[]}
        />
      )}
      {tab === 'danisanlar' && <Clients clients={clients.data as Client[]} />}
    </div>
  )
}
