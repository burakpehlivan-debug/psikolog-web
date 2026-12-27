import TextsForm from '@/components/admin/TextsForm'
import { createAdminClient } from '@/lib/supabase/admin'
import { mergeTexts } from '@/lib/text-fields'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function MetinlerPage() {
  const { data } = await createAdminClient().from('settings').select('site_texts').eq('id', 1).single()
  if (!data) notFound()

  return (
    <div>
      <h1 className="font-serif text-2xl text-coffee-dark mb-2">Metinler</h1>
      <p className="text-sm text-text-soft mb-8">
        Ana sayfadaki yazılar. Bir alanı boş bırakıp kaydederseniz ilk haline döner.
      </p>
      <div className="max-w-2xl">
        <TextsForm initial={mergeTexts(data.site_texts)} />
      </div>
    </div>
  )
}
