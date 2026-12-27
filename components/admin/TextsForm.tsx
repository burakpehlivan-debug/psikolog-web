'use client'
import { useState, useTransition } from 'react'
import { saveTexts } from '@/app/admin/(protected)/metinler/actions'
import { TEXT_GROUPS, mergeTexts, type SiteTexts } from '@/lib/text-fields'

const inputClass =
  'w-full border border-beige rounded-lg px-4 py-2.5 text-text-main text-sm focus:outline-none focus:border-coffee-light bg-white'

export default function TextsForm({ initial }: { initial: SiteTexts }) {
  const [values, setValues] = useState<SiteTexts>(initial)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    startTransition(async () => {
      try {
        const { error } = await saveTexts(values)
        if (error) return setMessage({ ok: false, text: error })
        setValues(mergeTexts(values))
        setMessage({ ok: true, text: 'Metinler kaydedildi.' })
      } catch {
        setMessage({ ok: false, text: 'Kaydedilemedi, tekrar deneyin.' })
      }
    })
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {TEXT_GROUPS.map(group => (
        <fieldset key={group.title} className="bg-white rounded-2xl p-6 space-y-4" style={{ boxShadow: 'var(--shadow-card)' }}>
          <legend className="sr-only">{group.title}</legend>
          <h2 className="font-serif text-coffee-dark">{group.title}</h2>
          {group.fields.map(field => {
            const props = {
              id: field.key,
              value: values[field.key],
              maxLength: 3000,
              className: inputClass,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                setMessage(null)
                setValues(v => ({ ...v, [field.key]: e.target.value }))
              },
            }
            return (
              <div key={field.key}>
                <label htmlFor={field.key} className="block text-sm text-text-soft mb-1.5">{field.label}</label>
                {field.multiline
                  ? <textarea {...props} rows={Math.min(8, Math.max(3, Math.ceil(field.value.length / 70)))} />
                  : <input {...props} type="text" />}
                {'hint' in field && <p className="text-xs text-text-soft mt-1">{field.hint}</p>}
              </div>
            )
          })}
        </fieldset>
      ))}

      <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] md:bottom-0 bg-cream py-4 flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="bg-coffee-dark text-white text-sm px-8 py-2.5 rounded-lg hover:bg-coffee transition-colors disabled:opacity-60"
        >
          {isPending ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        {message && (
          <p role="status" className={`text-sm ${message.ok ? 'text-green-700' : 'text-red-700'}`}>{message.text}</p>
        )}
      </div>
    </form>
  )
}
