'use server'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(
  _prevState: string | null,
  formData: FormData
): Promise<string | null> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return 'Geçersiz e-posta veya şifre.'

  if (data.user?.app_metadata?.role !== 'admin') {
    await supabase.auth.signOut()
    return 'Bu hesabın panele erişimi yok.'
  }

  redirect('/admin/ajanda')
}
