'use server'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const coverUrl = (formData: FormData) => {
  const value = String(formData.get('cover_image_url') ?? '')
  return value.startsWith('https://') ? value : null
}

// Telefondan büyük fotoğraf yüklenebilsin diye dosya sunucudan geçmez.
export async function createCoverUpload(extension: string) {
  await requireAdmin()
  if (!['jpg', 'png', 'webp', 'gif'].includes(extension)) {
    return { error: 'Sadece JPG, PNG, WEBP veya GIF yüklenebilir.' }
  }
  const storage = createAdminClient().storage.from('blog-images')
  const path = `covers/${Date.now()}.${extension}`
  const { data, error } = await storage.createSignedUploadUrl(path)
  if (error) return { error: error.message }
  return { path, token: data.token, url: storage.getPublicUrl(path).data.publicUrl }
}

export async function createPost(
  _prevState: string | null,
  formData: FormData
): Promise<string | null> {
  await requireAdmin()
  const admin = createAdminClient()

  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category = (formData.get('category') as string).trim() || null
  const content = formData.get('content') as string
  const excerpt = (formData.get('excerpt') as string).trim() || null
  const _action = formData.get('_action') as string
  const status: 'draft' | 'published' = _action === 'publish' ? 'published' : 'draft'
  const cover_image_url = coverUrl(formData)

  const { error } = await admin.from('posts').insert({
    title,
    slug,
    category,
    content,
    excerpt,
    cover_image_url,
    status,
  })

  if (error) {
    if (error.code === '23505') return 'Bu slug zaten kullanılıyor. Farklı bir slug deneyin.'
    return error.message
  }

  revalidatePath('/admin/blog')
  revalidatePath('/blog')
  redirect('/admin/blog')
}

export async function updatePost(
  id: string,
  _prevState: string | null,
  formData: FormData
): Promise<string | null> {
  await requireAdmin()
  const admin = createAdminClient()

  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category = (formData.get('category') as string).trim() || null
  const content = formData.get('content') as string
  const excerpt = (formData.get('excerpt') as string).trim() || null
  const _action = formData.get('_action') as string
  const status: 'draft' | 'published' = _action === 'publish' ? 'published' : 'draft'
  const cover_image_url = coverUrl(formData)

  const { error } = await admin
    .from('posts')
    .update({ title, slug, category, content, excerpt, cover_image_url, status })
    .eq('id', id)

  if (error) {
    if (error.code === '23505') return 'Bu slug zaten kullanılıyor. Farklı bir slug deneyin.'
    return error.message
  }

  revalidatePath('/admin/blog')
  revalidatePath(`/blog/${slug}`)
  revalidatePath('/blog')
  redirect('/admin/blog')
}

export async function deletePost(formData: FormData) {
  await requireAdmin()
  const id = formData.get('id') as string
  const admin = createAdminClient()
  await admin.from('posts').delete().eq('id', id)
  revalidatePath('/admin/blog')
  revalidatePath('/blog')
  redirect('/admin/blog')
}

export async function togglePostStatus(formData: FormData) {
  await requireAdmin()
  const id = formData.get('id') as string
  const currentStatus = formData.get('status') as string
  const newStatus = currentStatus === 'draft' ? 'published' : 'draft'
  const admin = createAdminClient()
  await admin.from('posts').update({ status: newStatus }).eq('id', id)
  revalidatePath('/admin/blog')
  revalidatePath('/blog')
}
