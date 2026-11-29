import { usePosts } from '../usePosts.js'
import { useHead } from '../seo.js'
import { useLang } from '../i18n.jsx'
import { useSimpleList, useListMemory, ListToolbar, Pagination } from '../ListKit.jsx'

export default function Rehber() {
  const { posts, loading, error } = usePosts()
  const { t } = useLang()

  useHead({ title: t('guides'), image: '/profile.jpeg' })

  // Rehber paperları şimdilik dışa kapalı: yalnızca başlık listelenir,
  // tıklanamaz/önizlenemez, içi açılamaz.
  const list = posts.filter((p) => p.tab === 'rehber')
  const L = useSimpleList(list, (p) => `${p.belge || ''} ${p.title}`)
  useListMemory(!loading)

  return (
    <>
      {loading && <p className="muted">{t('loading')}</p>}
      {error && <p className="error">{t('error')}: {error.message}</p>}

      {!loading && !error && (
        <>
          <ListToolbar query={L.query} onQuery={L.setQuery} placeholder={t('searchGeneric')} />
          {L.filtered.length === 0 && <p className="muted no-results">{t('noResults')}</p>}
          <ul className="post-list">
            {L.visible.map((post) => (
              <li key={post.slug} className="post-item hidden-item">
                <span className="post-title">{post.title}</span>
              </li>
            ))}
          </ul>
          <Pagination page={L.current} pageCount={L.pageCount} onChange={L.goTo} />
        </>
      )}
    </>
  )
}
