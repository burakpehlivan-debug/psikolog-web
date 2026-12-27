import { createAdminClient } from '@/lib/supabase/admin'
import type { Post } from '@/lib/types'
import Link from 'next/link'
import { togglePostStatus } from './actions'
import DeletePostButton from '@/components/admin/DeletePostButton'

function formatDate(str: string) {
  const d = new Date(str)
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default async function AdminBlogPage() {
  const admin = createAdminClient()
  const { data: posts } = await admin
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })

  const allPosts = (posts ?? []) as Post[]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-2xl text-coffee-dark">Blog Yazıları</h1>
        <Link
          href="/admin/blog/yeni"
          className="bg-coffee-dark text-white text-sm px-5 py-2.5 rounded-lg hover:bg-coffee transition-colors"
        >
          + Yeni Yazı
        </Link>
      </div>

      {allPosts.length === 0 ? (
        <div
          className="bg-white rounded-2xl p-12 text-center"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <p className="text-text-soft mb-4">Henüz yazı yok.</p>
          <Link
            href="/admin/blog/yeni"
            className="text-coffee-dark text-sm underline underline-offset-2"
          >
            İlk yazıyı oluştur
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
          <ul className="divide-y divide-beige/60">
            {allPosts.map((post) => (
              <li key={post.id} className="px-4 py-4 md:px-6 md:flex md:items-center md:gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-main line-clamp-2">{post.title}</p>
                  <p className="text-xs text-text-soft">
                    {[post.category, formatDate(post.created_at)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-4 mt-2 md:mt-0">
                  <form action={togglePostStatus}>
                    <input type="hidden" name="id" value={post.id} />
                    <input type="hidden" name="status" value={post.status} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-colors"
                      style={
                        post.status === 'published'
                          ? { background: 'rgba(34,197,94,0.12)', color: '#15803d' }
                          : { background: 'rgba(107,84,72,0.10)', color: 'var(--color-text-soft)' }
                      }
                      title="Durumu değiştir"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: post.status === 'published' ? '#16a34a' : 'var(--color-beige-mid)' }}
                      />
                      {post.status === 'published' ? 'Yayında' : 'Taslak'}
                    </button>
                  </form>
                  <Link
                    href={`/admin/blog/${post.id}/duzenle`}
                    className="ml-auto text-coffee-dark text-sm py-1.5 hover:underline underline-offset-2"
                  >
                    Düzenle
                  </Link>
                  <DeletePostButton id={post.id} title={post.title} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
