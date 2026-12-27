'use server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { DEFAULT_TEXTS, type TextKey } from '@/lib/text-fields'

export async function saveTexts(values: Record<string, string>): Promise<{ error?: string }> {
  await requireAdmin()

  const site_texts: Record<string, string> = {}
  for (const key of Object.keys(DEFAULT_TEXTS) as TextKey[]) {
    const raw = values[key]
    if (typeof raw !== 'string') continue
    const value = raw.replace(/\r\n/g, '\n').trim()
    if (value.length > 3000) return { error: 'Bir metin çok uzun (en fazla 3000 karakter).' }
    // Yalnızca değiştirilenler saklanır.
    if (value && value !== DEFAULT_TEXTS[key]) site_texts[key] = value
  }

  const { error } = await createAdminClient()
    .from('settings')
    .update({ site_texts })
    .eq('id', 1)
    .select('id')
    .single()
  if (error) return { error: error.message }

  revalidatePath('/', 'layout')
  return {}
}
