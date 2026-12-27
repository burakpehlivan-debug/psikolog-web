'use client'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  createPhotoUpload,
  savePhoto,
  type PhotoSlot,
} from '@/app/admin/(protected)/fotograflar/actions'

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

interface Props {
  slot: PhotoSlot
  title: string
  description: string
  currentUrl: string
  aspectClass: string
  positionClass: string
}

export default function PhotoUploader({ slot, title, description, currentUrl, aspectClass, positionClass }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [savedUrl, setSavedUrl] = useState(currentUrl)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function choose(next: File | null) {
    setMessage(null)
    setFile(next)
    setPreview(next ? URL.createObjectURL(next) : null)
    if (!next && inputRef.current) inputRef.current.value = ''
  }

  async function upload(selected: File): Promise<{ url: string } | { error: string }> {
    const ticket = await createPhotoUpload(slot, EXTENSIONS[selected.type] ?? '')
    if (!ticket.path || !ticket.token) return { error: ticket.error ?? 'Yükleme başlatılamadı.' }

    const { error } = await createClient()
      .storage.from('blog-images')
      .uploadToSignedUrl(ticket.path, ticket.token, selected, { contentType: selected.type })
    if (error) return { error: error.message }

    const saved = await savePhoto(slot, ticket.path)
    return saved.url ? { url: saved.url } : { error: saved.error ?? 'Kaydedilemedi.' }
  }

  async function save() {
    if (!file) return
    setIsSaving(true)
    setMessage(null)
    try {
      const result = await upload(file)
      if ('error' in result) {
        setMessage({ ok: false, text: result.error })
      } else {
        setSavedUrl(result.url)
        choose(null)
        setMessage({ ok: true, text: 'Fotoğraf güncellendi.' })
      }
    } catch {
      setMessage({ ok: false, text: 'Yükleme başarısız oldu, tekrar deneyin.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 flex flex-col" style={{ boxShadow: 'var(--shadow-card)' }}>
      <h2 className="font-serif text-coffee-dark mb-1">{title}</h2>
      <p className="text-xs text-text-soft mb-4">{description}</p>

      <div className={`${aspectClass} w-full max-w-[280px] mx-auto bg-beige overflow-hidden rounded-lg mb-4`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview ?? savedUrl} alt={title} className={`w-full h-full object-cover ${positionClass}`} />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={Object.keys(EXTENSIONS).join(',')}
        className="sr-only"
        id={`photo-${slot}`}
        disabled={isSaving}
        onChange={e => choose(e.target.files?.[0] ?? null)}
      />

      <div className="mt-auto flex flex-wrap gap-2">
        <label
          htmlFor={`photo-${slot}`}
          className="cursor-pointer text-sm px-4 py-2.5 rounded-lg border border-coffee-dark text-coffee-dark"
        >
          Yeni fotoğraf seç
        </label>
        {file && (
          <>
            <button
              type="button"
              onClick={save}
              disabled={isSaving}
              className="bg-coffee-dark text-white text-sm px-6 py-2.5 rounded-lg hover:bg-coffee transition-colors disabled:opacity-60"
            >
              {isSaving ? 'Yükleniyor…' : 'Kaydet'}
            </button>
            <button type="button" onClick={() => choose(null)} disabled={isSaving} className="text-sm px-3 text-text-soft">
              Vazgeç
            </button>
          </>
        )}
      </div>

      {message && (
        <p role="status" className={`mt-3 text-sm ${message.ok ? 'text-green-700' : 'text-red-700'}`}>
          {message.text}
        </p>
      )}
    </div>
  )
}
