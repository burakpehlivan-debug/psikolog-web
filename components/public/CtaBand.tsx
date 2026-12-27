import Link from 'next/link'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import type { SiteTexts } from '@/lib/text-fields'

export default function CtaBand({ texts }: { texts: SiteTexts }) {
  return (
    <section className="bg-coffee-dark py-22 px-8 text-center">
      <RevealOnScroll direction="scale">
      <h2 className="text-[2.5rem] text-cream mb-4">{texts.ctaTitle}</h2>
      <p className="text-[1rem] text-cream/70 max-w-[460px] mx-auto mb-10">
        {texts.ctaText}
      </p>
      <Link
        href="/iletisim"
        className="bg-cream text-coffee-dark px-8 py-3 text-[0.85rem] tracking-[0.14em] uppercase font-sans hover:bg-beige transition-colors duration-300 no-underline inline-block"
      >
        İletişime Geç
      </Link>
      </RevealOnScroll>
    </section>
  )
}
