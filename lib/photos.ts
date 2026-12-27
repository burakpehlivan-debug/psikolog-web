import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import { PROFILE_IMAGE } from '@/lib/site'

const DEFAULT_ABOUT_IMAGE =
  'https://rhknksjslrvlrpewazhe.supabase.co/storage/v1/object/public/blog-images/IMG_1843.jpeg'

// Çerez okumayan istemci: fotoğraf kullanan sayfalar statik kalabilsin.
export const getPhotos = cache(async () => {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { data } = await supabase.from('settings').select('*').eq('id', 1).single()
    return {
      hero: (data?.hero_image_url as string | null) || PROFILE_IMAGE,
      about: (data?.about_image_url as string | null) || DEFAULT_ABOUT_IMAGE,
    }
  } catch {
    return { hero: PROFILE_IMAGE, about: DEFAULT_ABOUT_IMAGE }
  }
})
