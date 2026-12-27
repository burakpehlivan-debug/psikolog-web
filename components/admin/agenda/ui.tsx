'use client'
import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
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

  const dismiss = useCallback(() => setNotice(null), [])

  return { run, isPending, notice, dismiss }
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
      className={`h-11 rounded-full border px-4 text-sm ${checked ? filled : 'border-beige-mid bg-white text-text-soft'}`}
    >
      {checked ? `✓ ${on}` : `○ ${off}`}
    </button>
  )
}

export function AskConfirm({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="h-11 inline-flex items-center rounded-full border border-green-700 px-4 text-sm text-green-800">
      Teyit iste
    </a>
  )
}

/** Parmakla sağa/sola kaydırma. Dikey kaydırma tarayıcıda kalır (touch-action: pan-y). */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null)
  const dragging = useRef(false)
  const swiped = useRef(false)

  function release(element: HTMLElement) {
    start.current = null
    dragging.current = false
    element.style.transition = 'transform .28s cubic-bezier(.32,.72,0,1)'
    element.style.transform = ''
  }

  return {
    style: { touchAction: 'pan-y' },
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      swiped.current = false
      if (e.isPrimary && e.button === 0) start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const from = start.current
      if (!from || e.pointerId !== from.id) return
      const dx = e.clientX - from.x
      const dy = e.clientY - from.y
      if (!dragging.current) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) start.current = null
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.4) return
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
      }
      e.currentTarget.style.transition = 'none'
      e.currentTarget.style.transform = `translateX(${dx * 0.55}px)`
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      const from = start.current
      if (!from || !dragging.current) { start.current = null; return }
      const dx = e.clientX - from.x
      swiped.current = true
      release(e.currentTarget)
      if (Math.abs(dx) > 55) onSwipe(dx < 0 ? 1 : -1)
    },
    onPointerCancel(e: React.PointerEvent<HTMLElement>) {
      release(e.currentTarget)
    },
    // Kaydırmanın sonunda altta kalan düğmeye yanlışlıkla basılmasın.
    onClickCapture(e: React.MouseEvent) {
      if (!swiped.current) return
      swiped.current = false
      e.preventDefault()
      e.stopPropagation()
    },
  }
}

const SPRING = 'transform .24s cubic-bezier(.32,.72,0,1)'

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const dragFrom = useRef<number | null>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])

  function move(offset: string, transition = SPRING) {
    if (!ref.current) return
    ref.current.style.transition = transition
    ref.current.style.transform = offset
  }

  function close() {
    move('translateY(100%)')
    setTimeout(onClose, 200)
  }

  function endDrag(distance: number) {
    dragFrom.current = null
    if (distance > 90) close()
    else move('')
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="sheet m-0 mt-auto w-full max-w-xl max-h-[92dvh] mx-auto rounded-t-3xl bg-cream px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] backdrop:bg-black/35"
    >
      <div
        className="sticky top-0 z-10 -mx-5 px-5 pt-2 pb-3 bg-cream cursor-grab"
        style={{ touchAction: 'none' }}
        onPointerDown={e => {
          if ((e.target as HTMLElement).closest('button')) return
          dragFrom.current = e.clientY
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={e => {
          if (dragFrom.current === null) return
          const distance = e.clientY - dragFrom.current
          if (distance < 6) return
          move(`translateY(${distance}px)`, 'none')
        }}
        onPointerUp={e => dragFrom.current !== null && endDrag(e.clientY - dragFrom.current)}
        onPointerCancel={() => endDrag(0)}
      >
        <span aria-hidden="true" className="block w-10 h-1.5 rounded-full bg-beige-mid mx-auto mb-3" />
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-coffee-dark">{title}</h2>
          <button type="button" onClick={close} className="h-9 rounded-full bg-beige px-4 text-sm text-coffee-dark">Kapat</button>
        </div>
      </div>
      {children}
    </dialog>
  )
}
