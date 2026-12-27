'use server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { addDays, phoneDigits, toIso, trDate, type Client } from '@/lib/agenda'

export type Result = { error?: string; warning?: string }
export type SessionFlag = 'confirmed' | 'paid' | 'receipt_sent'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

async function db() {
  await requireAdmin()
  return createAdminClient()
}

function done(error: { message: string } | null, warning?: string): Result {
  if (error) return { error: error.message }
  revalidatePath('/admin', 'layout')
  return { warning }
}

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim().slice(0, 500)

function number(data: FormData, key: string): number | null {
  const raw = text(data, key).replace(/\D/g, '')
  return raw ? Math.min(Number(raw), 1_000_000) : null
}

export async function saveSession(data: FormData): Promise<Result> {
  const admin = await db()
  const id = text(data, 'id')
  const name = text(data, 'name')
  const date = text(data, 'date')
  const time = text(data, 'time')
  if (!name || !DATE.test(date) || !TIME.test(time)) return { error: 'Ad, tarih ve saat gerekli.' }

  const fee = number(data, 'fee')
  const kind = text(data, 'kind') === 'ebeveyn' ? 'ebeveyn' : 'seans'
  const online = data.get('online') === 'on'
  const phone = text(data, 'phone') || null

  const { data: clients, error: listError } = await admin.from('clients').select('*')
  if (listError) return { error: listError.message }
  const key = name.toLocaleLowerCase('tr')
  let client = (clients as Client[]).find(c => c.name.toLocaleLowerCase('tr') === key)
  if (!client) {
    const { data: created, error } = await admin.from('clients').insert({ name, default_fee: fee, phone }).select().single()
    if (error) return { error: error.message }
    client = created as Client
  } else {
    const changes = {
      ...(client.default_fee === null && fee !== null ? { default_fee: fee } : {}),
      ...(phone && phone !== client.phone ? { phone } : {}),
    }
    if (Object.keys(changes).length) {
      const { error } = await admin.from('clients').update(changes).eq('id', client.id)
      if (error) return { error: error.message }
    }
  }

  const contact = phone ?? client.phone
  const row = { client_id: client.id, name: client.name, fee, kind, online, ...(contact ? { phone: contact } : {}) }
  const repeat = !id && data.get('repeat') === 'on'
  const dates = Array.from({ length: repeat ? 8 : 1 }, (_, i) => addDays(date, i * 7))
  const slot = (d: string) => {
    const start = toIso(d, time)
    return { start_datetime: start, end_datetime: new Date(Date.parse(start) + 3_600_000).toISOString() }
  }

  const first = slot(dates[0])
  let clashQuery = admin
    .from('appointments')
    .select('name')
    .eq('status', 'approved')
    .lt('start_datetime', first.end_datetime)
    .gt('end_datetime', first.start_datetime)
  if (id) clashQuery = clashQuery.neq('id', id)
  const { data: clashes } = await clashQuery
  const warning = clashes?.length ? `Kaydedildi. Dikkat: aynı saatte ${clashes.map(c => c.name).join(', ')} var.` : undefined

  if (id) {
    const { error } = await admin.from('appointments').update({ ...row, ...slot(date) }).eq('id', id)
    return done(error, warning)
  }

  const series_id = repeat ? crypto.randomUUID() : null
  const { error } = await admin
    .from('appointments')
    .insert(dates.map(d => ({ ...row, ...slot(d), series_id, status: 'approved' })))
  return done(error, warning)
}

export async function setSessionFlag(id: string, flag: SessionFlag, value: boolean): Promise<Result> {
  const admin = await db()
  if (!['confirmed', 'paid', 'receipt_sent'].includes(flag)) return { error: 'Geçersiz işlem.' }
  const { error } = await admin.from('appointments').update({ [flag]: value === true }).eq('id', id)
  return done(error)
}

export async function deleteSession(id: string, following: boolean): Promise<Result> {
  const admin = await db()
  if (following) {
    const { data, error } = await admin.from('appointments').select('series_id, start_datetime').eq('id', id).single()
    if (error) return { error: error.message }
    if (data.series_id) {
      const result = await admin
        .from('appointments')
        .delete()
        .eq('series_id', data.series_id)
        .gte('start_datetime', data.start_datetime)
        .eq('paid', false)
      return done(result.error)
    }
  }
  const { error } = await admin.from('appointments').delete().eq('id', id)
  return done(error)
}

export async function decideRequest(id: string, approve: boolean): Promise<Result> {
  const admin = await db()

  // Telefonu kayıtlı bir danışanla eşleşen talep onaylanırken adı ve ücreti bağlanır.
  let link = {}
  if (approve) {
    const [{ data: request }, { data: clients }] = await Promise.all([
      admin.from('appointments').select('phone').eq('id', id).single(),
      admin.from('clients').select('*').not('phone', 'is', null),
    ])
    const client = request?.phone
      ? (clients as Client[] | null)?.find(c => phoneDigits(c.phone!) === phoneDigits(request.phone))
      : undefined
    if (client) link = { client_id: client.id, fee: client.default_fee }
  }

  const { error } = await admin
    .from('appointments')
    .update({ status: approve ? 'approved' : 'rejected', ...link })
    .eq('id', id)
    .eq('status', 'pending')
  return done(error)
}

export async function saveBlock(data: FormData): Promise<Result> {
  const admin = await db()
  const date = text(data, 'date')
  const allDay = data.get('all_day') === 'on'
  const from = allDay ? '00:00' : text(data, 'from')
  const to = allDay ? '23:59' : text(data, 'to')
  if (!DATE.test(date) || !TIME.test(from) || !TIME.test(to) || to <= from) {
    return { error: 'Tarih ve saat aralığını kontrol edin.' }
  }
  const { error } = await admin.from('blocked_slots').insert({
    start_datetime: toIso(date, from),
    end_datetime: toIso(date, to),
    reason: text(data, 'reason') || 'İzin günü',
  })
  if (error) return done(error)
  const { data: sessions } = await admin
    .from('appointments')
    .select('start_datetime')
    .eq('status', 'approved')
    .lt('start_datetime', toIso(date, to))
    .gt('end_datetime', toIso(date, from))
  const count = sessions?.filter(s => trDate(s.start_datetime) === date).length
  return done(null, count ? `Kaydedildi. Dikkat: bu aralıkta ${count} randevu var.` : undefined)
}

export async function deleteBlock(id: string): Promise<Result> {
  const { error } = await (await db()).from('blocked_slots').delete().eq('id', id)
  return done(error)
}

export async function addTodo(data: FormData): Promise<Result> {
  const admin = await db()
  const value = text(data, 'text')
  if (!value) return {}
  const { error } = await admin.from('todos').insert({ text: value })
  return done(error)
}

export async function setTodo(id: string, value: boolean): Promise<Result> {
  const { error } = await (await db()).from('todos').update({ done: value === true }).eq('id', id)
  return done(error)
}

export async function deleteTodo(id: string): Promise<Result> {
  const { error } = await (await db()).from('todos').delete().eq('id', id)
  return done(error)
}

export async function saveClient(data: FormData): Promise<Result> {
  const admin = await db()
  const name = text(data, 'name')
  if (!name) return { error: 'Ad gerekli.' }
  const { error } = await admin
    .from('clients')
    .update({
      name,
      parent_name: text(data, 'parent_name') || null,
      phone: text(data, 'phone') || null,
      age: number(data, 'age'),
      default_fee: number(data, 'default_fee'),
    })
    .eq('id', text(data, 'id'))
  return done(error)
}
