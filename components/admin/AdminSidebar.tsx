'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { logout } from '@/app/admin/(protected)/actions'
import { Sheet } from './agenda/ui'

const LINKS = [
  { href: '/admin/ajanda', label: 'Ajanda', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', tab: true },
  { href: '/admin/fotograflar', label: 'Fotoğraflar', icon: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01', tab: true },
  { href: '/admin/metinler', label: 'Metinler', icon: 'M5 6h14M5 12h14M5 18h9', tab: true },
  { href: '/admin/blog', label: 'Blog', icon: 'M5 19l1-4L16 5l3 3L9 18l-4 1zM14 7l3 3', tab: true },
  { href: '/admin/ayarlar', label: 'Ayarlar', icon: '', tab: false },
  { href: '/admin/hesap', label: 'Hesap', icon: '', tab: false },
  { href: '/admin', label: 'Özet', icon: '', tab: false },
]

const isActive = (pathname: string, href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href))

export default function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const moreActive = LINKS.some(l => !l.tab && isActive(pathname, l.href))

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 bg-white/85 backdrop-blur-xl border-t border-beige pb-[env(safe-area-inset-bottom)]">
        {LINKS.filter(l => l.tab).map(l => (
          <Link key={l.href} href={l.href} className={`flex flex-col items-center gap-0.5 py-2 text-[0.68rem] leading-tight ${isActive(pathname, l.href) ? 'text-coffee-dark font-medium' : 'text-coffee-light'}`}>
            <Icon d={l.icon} />
            {l.label}
          </Link>
        ))}
        <button type="button" onClick={() => setMoreOpen(true)} className={`flex flex-col items-center gap-0.5 py-2 text-[0.68rem] leading-tight ${moreActive ? 'text-coffee-dark font-medium' : 'text-coffee-light'}`}>
          <Icon d="M5 12h.01M12 12h.01M19 12h.01" width={3} />
          Daha
        </button>
      </nav>

      {moreOpen && (
        <Sheet title="Daha" onClose={() => setMoreOpen(false)}>
          <div className="bg-white rounded-2xl divide-y divide-beige/60">
            {LINKS.filter(l => !l.tab).map(l => (
              <Link key={l.href} href={l.href} onClick={() => setMoreOpen(false)} className="block px-4 py-3.5 text-text-main">{l.label}</Link>
            ))}
            <a href="/" target="_blank" rel="noreferrer" className="block px-4 py-3.5 text-text-main">Siteyi gör</a>
            <form action={logout}>
              <button type="submit" className="w-full text-left px-4 py-3.5 text-red-600">Çıkış Yap</button>
            </form>
          </div>
          <p className="text-xs text-text-soft mt-3 text-center truncate">{email}</p>
        </Sheet>
      )}

      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 bg-coffee-dark flex-col z-40">
        <div className="px-6 py-7 border-b" style={{ borderColor: 'rgba(139,111,94,0.3)' }}>
          <p className="font-serif text-white text-lg leading-tight">Hande Pehlivan</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-coffee-light)' }}>
            Admin Panel
          </p>
        </div>

        <nav className="flex-1 py-3">
          {LINKS.map(({ href, label }) => {
            const active = isActive(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center px-6 py-3 text-sm transition-colors"
                style={{
                  color: active ? '#fff' : 'var(--color-coffee-light)',
                  backgroundColor: active ? 'rgba(139,111,94,0.35)' : 'transparent',
                }}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="px-6 py-5 border-t" style={{ borderColor: 'rgba(139,111,94,0.3)' }}>
          <p className="text-xs truncate mb-3" style={{ color: 'var(--color-coffee-light)' }}>
            {email}
          </p>
          <form action={logout}>
            <button type="submit" className="text-sm transition-colors text-coffee-light hover:text-white">
              Çıkış Yap
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}

function Icon({ d, width = 1.6 }: { d: string; width?: number }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}
