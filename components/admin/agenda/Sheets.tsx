'use client'
import { useState } from 'react'
import { money, parseAmount, trDate, trTime, vatOf, whatsappLink, type Client, type Session } from '@/lib/agenda'
import { deleteSession, saveBlock, saveSession } from '@/app/admin/(protected)/ajanda/actions'
import { Notice, Sheet, inputClass, primaryClass, useAction } from './ui'

const label = 'block text-sm text-text-soft mb-1'

export function SessionSheet({ session, date, clients, onClose }: {
  session: Session | null
  date: string
  clients: Client[]
  onClose: () => void
}) {
  const { run, isPending, notice } = useAction()
  const [name, setName] = useState(session?.name ?? '')
  const [fee, setFee] = useState(session?.fee?.toString() ?? '')
  const [vatOn, setVatOn] = useState(session ? session.vat !== null : false)
  const [vat, setVat] = useState(session?.vat?.toString() ?? '')
  const findClient = (value: string) => clients.find(c => c.name.toLocaleLowerCase('tr') === value.trim().toLocaleLowerCase('tr'))
  const [phone, setPhone] = useState(findClient(session?.name ?? '')?.phone || session?.phone || '')

  // Ücret/KDV değiştiyse "sonrakilere de uygula" seçeneği gösterilir.
  const known = findClient(name)
  const baseFee = session ? session.fee : known?.default_fee ?? null
  const baseVatOn = session ? session.vat !== null : known?.default_vat ?? false
  const changed = Boolean(session || known) && parseAmount(fee) !== null &&
    (parseAmount(fee) !== baseFee || vatOn !== baseVatOn)

  function applyFee(value: string, withVat: boolean) {
    // Elle değiştirilmiş bir KDV tutarı varsa korunur.
    const manual = vatOn && vat !== '' && parseAmount(vat) !== vatOf(parseAmount(fee))
    setFee(value)
    setVatOn(withVat)
    if (!withVat) setVat('')
    else if (!manual) setVat(String(vatOf(parseAmount(value))))
  }

  function changeName(value: string) {
    setName(value)
    const match = findClient(value)
    if (match?.default_fee) applyFee(String(match.default_fee), match.default_vat)
    if (match?.phone) setPhone(match.phone)
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    run(async () => {
      const result = await saveSession(data)
      if (result.warning) alert(result.warning)
      return result
    }, onClose)
  }

  function remove(following: boolean) {
    if (!session) return
    if (confirm(following ? 'Bu ve sonraki haftalar silinsin mi?' : 'Randevu silinsin mi?')) {
      run(() => deleteSession(session.id, following), onClose)
    }
  }

  return (
    <Sheet title={session ? 'Randevuyu düzenle' : 'Yeni randevu'} onClose={onClose}>
      {phone && (
        <div className="flex gap-2 mb-4">
          <a href={`tel:${phone}`} className="flex-1 text-center rounded-lg border border-beige bg-white py-2.5 text-sm text-coffee-dark">Ara</a>
          <a href={whatsappLink(phone)} target="_blank" rel="noreferrer" className="flex-1 text-center rounded-lg border border-beige bg-white py-2.5 text-sm text-coffee-dark">WhatsApp</a>
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <input type="hidden" name="id" value={session?.id ?? ''} />
        <div>
          <label className={label} htmlFor="s-name">Danışan</label>
          <input id="s-name" name="name" required list="client-names" autoComplete="off" value={name} onChange={e => changeName(e.target.value)} className={inputClass} />
          <datalist id="client-names">{clients.map(c => <option key={c.id} value={c.name} />)}</datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label className={label} htmlFor="s-date">Tarih</label>
            <input id="s-date" name="date" type="date" required defaultValue={session ? trDate(session.start_datetime) : date} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label className={label} htmlFor="s-time">Saat</label>
            <input id="s-time" name="time" type="time" required defaultValue={session ? trTime(session.start_datetime) : ''} className={inputClass} />
          </div>
          <div>
            <label className={label} htmlFor="s-fee">Ücret (KDV hariç)</label>
            <input id="s-fee" name="fee" inputMode="numeric" value={fee} onChange={e => applyFee(e.target.value, vatOn)} className={inputClass} />
          </div>
          <div>
            <label className={label} htmlFor="s-kind">Tür</label>
            <select id="s-kind" name="kind" defaultValue={session?.kind ?? 'seans'} className={inputClass}>
              <option value="seans">Seans</option>
              <option value="ebeveyn">Ebeveyn seansı</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 items-end">
          <label className="flex items-center gap-3 h-12">
            <input type="checkbox" name="vat_on" checked={vatOn} onChange={e => applyFee(fee, e.target.checked)} className="w-6 h-6 accent-coffee-dark" />
            KDV (%20)
          </label>
          <div>
            <label className={label} htmlFor="s-vat">KDV tutarı</label>
            <input id="s-vat" name="vat" inputMode="numeric" disabled={!vatOn} value={vat} onChange={e => setVat(e.target.value)} className={`${inputClass} disabled:bg-beige/50`} />
          </div>
        </div>
        <p className="flex justify-between text-base text-coffee-dark font-semibold">
          <span>Toplam</span>
          <span>{money((parseAmount(fee) ?? 0) + (vatOn ? parseAmount(vat) ?? 0 : 0))}</span>
        </p>
        {changed && (
          <label className="flex items-center gap-3 rounded-lg bg-beige/60 px-3 py-2 text-sm">
            <input type="checkbox" name="forward" defaultChecked className="w-5 h-5 accent-coffee-dark" />
            Sonraki randevularda da bu ücret ve KDV geçerli olsun
          </label>
        )}
        <div>
          <label className={label} htmlFor="s-phone">Telefon (isteğe bağlı)</label>
          <input id="s-phone" name="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="05xx xxx xx xx" className={inputClass} />
        </div>
        <label className="flex items-center gap-3 py-1"><input type="checkbox" name="online" defaultChecked={session?.online} className="w-5 h-5 accent-coffee-dark" /> Online</label>
        {!session && (
          <label className="flex items-center gap-3 py-1"><input type="checkbox" name="repeat" className="w-5 h-5 accent-coffee-dark" /> Her hafta tekrarla (8 hafta)</label>
        )}
        <Notice text={notice} />
        <button disabled={isPending} className={primaryClass}>{isPending ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </form>
      {session && (
        <div className="flex justify-center gap-6 mt-4 text-sm text-red-600">
          <button type="button" disabled={isPending} onClick={() => remove(false)} className="py-2">Sil</button>
          {session.series_id && <button type="button" disabled={isPending} onClick={() => remove(true)} className="py-2">Bu ve sonrakileri sil</button>}
        </div>
      )}
    </Sheet>
  )
}

export function BlockSheet({ date, onClose }: { date: string; onClose: () => void }) {
  const { run, isPending, notice } = useAction()
  const [allDay, setAllDay] = useState(true)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    run(async () => {
      const result = await saveBlock(data)
      if (result.warning) alert(result.warning)
      return result
    }, onClose)
  }

  return (
    <Sheet title="İzin / etkinlik" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className={label} htmlFor="b-reason">Ne?</label>
          <input id="b-reason" name="reason" placeholder="İzin günü, eğitim, konser…" className={inputClass} />
        </div>
        <div>
          <label className={label} htmlFor="b-date">Tarih</label>
          <input id="b-date" name="date" type="date" required defaultValue={date} className={inputClass} />
        </div>
        <label className="flex items-center gap-3 py-1"><input type="checkbox" name="all_day" checked={allDay} onChange={e => setAllDay(e.target.checked)} className="w-5 h-5 accent-coffee-dark" /> Tüm gün</label>
        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <input aria-label="Başlangıç" name="from" type="time" required className={inputClass} />
            <input aria-label="Bitiş" name="to" type="time" required className={inputClass} />
          </div>
        )}
        <Notice text={notice} />
        <button disabled={isPending} className={primaryClass}>Kaydet</button>
      </form>
    </Sheet>
  )
}
