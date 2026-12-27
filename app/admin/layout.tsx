import type { Metadata, Viewport } from 'next'

// Giriş sayfası dahil tüm panel ana ekrana eklenebilir; uygulama ajandayla açılır.
export const metadata: Metadata = {
  title: 'Panel',
  robots: { index: false, follow: false },
  manifest: '/ajanda.webmanifest',
  appleWebApp: { capable: true, title: 'Ajanda', statusBarStyle: 'default' },
}

export const viewport: Viewport = { themeColor: '#FAF7F2', viewportFit: 'cover' }

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>
}
