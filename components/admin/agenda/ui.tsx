'use client'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { Result } from '@/app/admin/(protected)/ajanda/actions'

export const inputClass =
  'w-full min-w-0 border border-beige rounded-lg px-3 py-2.5 text-base text-text-main bg-white focus:outline-none focus:border-coffee-light'
export const primaryClass = 'w-full bg-coffee-dark text-white rounded-lg py-3 text-base disabled:opacity-60'
export const cardClass = 'bg-white rounded-2xl'

export function useAction() {
  const [isPending, startTransition] = useTransition()
  const [notice, setNotice] = useState<string | null>(null)

  function run(action: () => Promise<Result>, onSuccess?: () => void) {
    setNotice(null)
    startTransition(async () => {
      try {
        const result = await action()
        if (result.error) return setNotice(result.error)
        setNotice(result.warning ?? null)
        onSuccess?.()
      } catch {
        setNotice('İşlem yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.')
      }
    })
  }

  return { run, isPending, notice }
}

export function Notice({ text }: { text: string | null }) {
  if (!text) return null
  return <p role="status" className="rounded-lg bg-yellow-50 text-yellow-800 text-sm px-3 py-2 my-2">{text}</p>
}

export function Check({ checked, label, onChange, disabled }: {
  checked: boolean
  label: string
  onChange: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className="shrink-0 w-11 h-11 flex items-center justify-center"
    >
      <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm ${checked ? 'bg-coffee border-coffee text-white' : 'border-beige-mid'}`}>
        {checked ? '✓' : ''}
      </span>
    </button>
  )
}

export function Pill({ checked, on, off, tone, label, onClick }: {
  checked: boolean
  on: string
  off: string
  tone: 'coffee' | 'green'
  label: string
  onClick: () => void
}) {
  const filled = tone === 'green' ? 'bg-green-700 border-green-700 text-white' : 'bg-coffee-dark border-coffee-dark text-white'
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`h-10 rounded-full border px-3.5 text-sm ${checked ? filled : 'border-beige-mid bg-white text-text-soft'}`}
    >
      {checked ? `✓ ${on}` : `○ ${off}`}
    </button>
  )
}

export function AskConfirm({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="h-10 inline-flex items-center rounded-full border border-green-700 px-3.5 text-sm text-green-800">
      Teyit iste
    </a>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-0 mt-auto w-full max-w-xl max-h-[92dvh] mx-auto rounded-t-2xl bg-cream p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif text-lg text-coffee-dark">{title}</h2>
        <button type="button" onClick={onClose} className="text-text-soft text-sm px-2 py-1">Kapat</button>
      </div>
      {children}
    </dialog>
  )
}
