'use server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const BUCKET = 'blog-images'
const COLUMNS = { hero: 'hero_image_url', about: 'about_image_url' } as const

export type PhotoSlot = keyof typeof COLUMNS

async function requireAuth() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
}

// Dosya sunucudan geçmesin diye (Vercel ~4,5 MB sınırı) tarayıcıya imzalı yükleme izni verilir.
export async function createPhotoUpload(slot: PhotoSlot, extension: string) {
  await requireAuth()
  if (!(slot in COLUMNS) || !['jpg', 'png', 'webp'].includes(extension)) {
    return { error: 'Sadece JPG, PNG veya WEBP yüklenebilir.' }
  }

  const path = `site/${slot}-${Date.now()}.${extension}`
  const { data, error } = await createAdminClient().storage.from(BUCKET).createSignedUploadUrl(path)
  if (error) return { error: error.message }
  return { path, token: data.token }
}

export async function savePhoto(slot: PhotoSlot, path: string) {
  await requireAuth()
  if (!(slot in COLUMNS) || !new RegExp(`^site/${slot}-\\d+\\.(jpg|png|webp)$`).test(path)) {
    return { error: 'Geçersiz dosya.' }
  }

  const admin = createAdminClient()
  const { data: urlData } = admin.storage.from(BUCKET).getPublicUrl(path)
  const { error } = await admin
    .from('settings')
    .update({ [COLUMNS[slot]]: urlData.publicUrl })
    .eq('id', 1)
    .select('id')
    .single()
  if (error) return { error: error.message }

  revalidatePath('/', 'layout')
  return { url: urlData.publicUrl }
}
