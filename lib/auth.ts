import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

// Rol yalnızca service role ile yazılabilen app_metadata'da durur.
export function isAdmin(user: User | null): boolean {
  return user?.app_metadata?.role === 'admin'
}

export async function requireAdmin(): Promise<User> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdmin(user)) redirect('/admin/login')
  return user!
}
