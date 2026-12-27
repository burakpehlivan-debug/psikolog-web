import PhotoUploader from '@/components/admin/PhotoUploader'
import { getPhotos } from '@/lib/photos'

export const dynamic = 'force-dynamic'

export default async function FotograflarPage() {
  const photos = await getPhotos()

  return (
    <div>
      <h1 className="font-serif text-2xl text-coffee-dark mb-2">Fotoğraflar</h1>
      <p className="text-sm text-text-soft mb-8">
        Yeni fotoğraf seçin, önizlemeyi kontrol edin ve kaydedin.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
        <PhotoUploader
          slot="hero"
          title="Ana portre"
          description="Ana sayfanın en üstü. Google ve sosyal medya paylaşımlarında da görünür."
          currentUrl={photos.hero}
          aspectClass="aspect-[3/4]"
          positionClass="object-top"
        />
        <PhotoUploader
          slot="about"
          title="Terapistini Tanı"
          description="Ana sayfadaki tanıtım bölümü."
          currentUrl={photos.about}
          aspectClass="aspect-[4/5]"
          positionClass="object-center"
        />
      </div>
    </div>
  )
}
