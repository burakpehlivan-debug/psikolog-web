import { createAdminClient } from '@/lib/supabase/admin'
import { addDays, parseDate, today, toIso, type Block, type Client, type Session, type Todo } from '@/lib/agenda'
import Agenda from '@/components/admin/agenda/Agenda'

export const dynamic = 'force-dynamic'

export default async function AjandaPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const todayDate = today()
  const date = parseDate((await searchParams).d) ?? todayDate

  // Gün ve hafta geçişleri anında olsun diye seçili ayın iki ay öncesi ve sonrası birlikte yüklenir.
  const middle = `${date.slice(0, 7)}-15`
  const from = `${addDays(middle, -61).slice(0, 7)}-01`
  const to = `${addDays(middle, 92).slice(0, 7)}-01`
  const since = toIso(from, '00:00')
  const until = toIso(to, '00:00')

  const admin = createAdminClient()
  const approved = () => admin.from('appointments').select('*').eq('status', 'approved')

  const [sessions, pending, blocks, clients, todos, receipts, toConfirm, unpaid] = await Promise.all([
    approved().gte('start_datetime', since).lt('start_datetime', until).order('start_datetime'),
    admin.from('appointments').select('*').eq('status', 'pending').order('start_datetime'),
    admin.from('blocked_slots').select('*').lt('start_datetime', until).gt('end_datetime', since).order('start_datetime'),
    admin.from('clients').select('*').order('name'),
    admin.from('todos').select('*').order('done').order('created_at', { ascending: false }).limit(100),
    approved().eq('paid', true).eq('receipt_sent', false).gt('fee', 0).order('start_datetime'),
    approved().eq('confirmed', false)
      .gte('start_datetime', toIso(todayDate, '00:00')).lt('start_datetime', toIso(addDays(todayDate, 2), '00:00'))
      .order('start_datetime'),
    approved().eq('paid', false).gt('fee', 0)
      .lt('start_datetime', new Date().toISOString()).order('start_datetime', { ascending: false }).limit(100),
  ])

  const failed = [sessions, pending, blocks, clients, todos, receipts, toConfirm, unpaid].find(r => r.error)
  if (failed) throw new Error(failed.error!.message)

  return (
    <Agenda
      today={todayDate}
      from={from}
      to={to}
      sessions={sessions.data as Session[]}
      pending={pending.data as Session[]}
      blocks={blocks.data as Block[]}
      clients={clients.data as Client[]}
      todos={todos.data as Todo[]}
      receipts={receipts.data as Session[]}
      toConfirm={toConfirm.data as Session[]}
      unpaid={unpaid.data as Session[]}
    />
  )
}
