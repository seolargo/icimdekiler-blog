import { usePosts } from '../usePosts.js'
import { useHead } from '../seo.js'
import { useLang } from '../i18n.jsx'
import { useSimpleList } from '../ListKit.jsx'
import Ask from './Ask.jsx'

export default function Muzik() {
  const { posts, loading, error } = usePosts()
  const { t } = useLang()

  useHead({ title: t('music'), image: '/profile.jpeg' })

  // Müzik paperları şimdilik dışa kapalı: yalnızca başlık listelenir,
  // tıklanamaz/önizlenemez, içi açılamaz. Arama kutusu üstteki bölüm
  // listesinde; aynı sorgu (?q=) bu başlıkları da süzer.
  const list = posts.filter((p) => p.tab === 'muzik')
  const { filtered } = useSimpleList(list, (p) => `${p.belge || ''} ${p.title}`)

  return (
    <>
      <Ask section="muzik" hideEmpty />
      {loading && <p className="muted">{t('loading')}</p>}
      {error && <p className="error">{t('error')}: {error.message}</p>}

      {!loading && !error && (
        <ul className="post-list">
          {filtered.map((post) => (
            <li key={post.slug} className="post-item hidden-item">
              <span className="post-title">{post.title}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
