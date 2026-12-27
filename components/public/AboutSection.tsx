import Image from 'next/image'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import type { SiteTexts } from '@/lib/text-fields'

export default function AboutSection({ imageUrl, texts }: { imageUrl: string; texts: SiteTexts }) {
  const paragraphs = texts.aboutBio.split(/\n\s*\n/).filter(p => p.trim())
  const credentials = texts.aboutCredentials.split('\n').filter(c => c.trim())

  return (
    <section className="bg-white py-26 px-8">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
        <RevealOnScroll direction="left">
        {/* Fotoğraf */}
        <div className="relative">
          <div className="relative w-full max-w-[380px] aspect-[4/5] bg-beige mx-auto overflow-hidden">
            <Image
              src={imageUrl}
              alt="Klinik Psikolog Hande Pehlivan"
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 380px"
            />
            <div
              className="absolute bottom-[-22px] right-[-22px] w-[72%] h-[72%] -z-10 pointer-events-none"
              style={{ border: '1px solid var(--color-beige-mid)' }}
            />
          </div>
          <div className="absolute bottom-[-2.5rem] left-[-2rem] bg-coffee-dark text-cream px-7 py-6 max-w-[250px] z-10 font-display italic text-[1rem] leading-[1.65]">
            &ldquo;{texts.aboutQuote}&rdquo;
          </div>
        </div>
        </RevealOnScroll>

        <RevealOnScroll direction="right">
        {/* İçerik */}
        <div className="md:pt-0 pt-16">
          <span className="block font-sans font-light text-[0.75rem] tracking-[0.28em] uppercase text-coffee mb-4">{texts.aboutEyebrow}</span>
          <h2 className="text-[2.4rem] text-coffee-dark mb-6">{texts.aboutName}</h2>
          {paragraphs.map((p, i) => (
            <p key={i} className={`text-text-soft text-[1rem] ${i === paragraphs.length - 1 ? 'mb-8' : 'mb-5'}`}>
              {p}
            </p>
          ))}
          <div className="flex flex-col gap-3">
            {credentials.map((c, i) => (
              <div key={i} className="flex items-center gap-4 text-[0.9rem] text-text-soft">
                <span className="w-[5px] h-[5px] rounded-full bg-coffee flex-shrink-0" />
                {c}
              </div>
            ))}
          </div>
        </div>
        </RevealOnScroll>
      </div>
    </section>
  )
}
