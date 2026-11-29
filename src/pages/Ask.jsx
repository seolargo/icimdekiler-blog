import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { usePosts } from '../usePosts.js'
import { useAsk, useAskFonts, pick, formatDate, SECTION_LABEL, SECTION_EMPTY } from '../useAsk.js'
import { useHead } from '../seo.js'
import { useLang, seriesLabel } from '../i18n.jsx'
import { excerpt } from '../excerpt.js'
import { fold, matchesTokens } from '../search.js'
import {
  useListState, useListMemory, useFullText, paginate, sortByPriority, countSeries,
  Pagination, ListToolbar, ListControls,
} from '../ListKit.jsx'

const stripHtml = (h) => (h || '').replace(/<[^>]+>/g, ' ')

// Bölüm sekmeleri (Aşk, İnsan, Kitaplar, Müzik): düz metin + resim yazıları
// (<bolum>.json) ve bölüme konan PDF belgeleri (manifestte bolum: "<bolum>").
// İkisi tek listede aranır, kategoriye göre süzülür ve sayfalanır.
export default function Ask({ section = 'ask', hideEmpty = false }) {
  const { posts, loading: pLoading, error: pError } = usePosts()
  const { items, loading: aLoading, error: aError } = useAsk(section)
  const { t, lang } = useLang()
  useAskFonts()
  useHead({ title: t(SECTION_LABEL[section]), image: '/profile.jpeg' })

  const { page, query, series, sort, setQuery, setSeries, setSort, goTo } = useListState()
  const { index, load: loadIndex } = useFullText(query)

  const loading = pLoading || aLoading
  const error = pError || aError
  useListMemory(!loading)
  const base = import.meta.env.BASE_URL

  // Önce denemeler, sonra belgeler (her biri kendi içinde yeni önce)
  const entries = useMemo(
    () => [
      ...items.map((item) => ({ kind: 'item', key: 'i:' + item.slug, item })),
      ...posts
        .filter((p) => p.bolum === section && !p.tab)
        .map((post) => ({
          kind: 'paper',
          key: 'p:' + post.slug,
          post,
          series: post.series,
          priority: post.priority,
        })),
    ],
    [items, posts, section],
  )

  const seriesList = useMemo(() => countSeries(entries), [entries])
  const hasPriority = entries.some((e) => e.priority)

  const filtered = useMemo(() => {
    const fq = fold(query.trim())
    return entries.filter((e) => {
      if (series && e.series !== series) return false
      if (!fq) return true
      if (e.kind === 'item') {
        const hay = [e.item.tr, e.item.en]
          .filter(Boolean)
          .map((v) => `${v.title} ${v.excerpt || ''} ${stripHtml(v.html)}`)
          .join(' ')
        return matchesTokens(fq, fold(hay), true)
      }
      const p = e.post
      const hay =
        fold(`${p.belge || ''} ${p.title} ${p.title_en || ''} ${p.description || ''}`) +
        ' ' +
        (index?.get(p.slug) || '')
      return matchesTokens(fq, hay, true)
    })
  }, [entries, query, series, index])

  const ordered = useMemo(() => sortByPriority(filtered, sort), [filtered, sort])
  const { pageCount, current, visible } = paginate(ordered, page)
  const visItems = visible.filter((e) => e.kind === 'item')
  const visPapers = visible.filter((e) => e.kind === 'paper')

  return (
    <div className="ask">
      {loading && <p className="muted">{t('loading')}</p>}
      {error && <p className="error">{t('error')}: {error.message}</p>}

      {!hideEmpty && !loading && !error && entries.length === 0 && (
        <p className="muted">{t(SECTION_EMPTY[section])}</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <>
          <ListToolbar
            query={query}
            onQuery={setQuery}
            onFocus={loadIndex}
            seriesList={seriesList}
            series={series}
            onSeries={setSeries}
            total={entries.length}
          />

          {ordered.length > 0 && (
            <ListControls
              count={ordered.length}
              showCount={Boolean(query || series)}
              sort={sort}
              onSort={setSort}
              showSort={hasPriority}
            />
          )}

          {ordered.length === 0 && <p className="muted no-results">{t('noResults')}</p>}

          {visItems.length > 0 && (
            <ul className="ask-list">
              {visItems.map(({ item }) => {
                const v = pick(item, lang)
                return (
                  <li key={item.slug}>
                    <Link to={`/${section}/${item.slug}`} className="ask-item">
                      {item.cover && <img className="ask-thumb" src={base + item.cover} alt="" loading="lazy" />}
                      <div className="ask-item-body">
                        <span className="ask-item-title">{v.title}</span>
                        <span className="ask-item-date">{formatDate(item.date, lang)}</span>
                        <span className="ask-item-excerpt">{v.excerpt}</span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {visPapers.length > 0 && (
            <ul className="post-list">
              {visPapers.map(({ post }) => (
                <li key={post.slug} className="post-item">
                  <Link to={`/post/${post.slug}`} className="post-link">
                    {post.thumb && <img className="post-thumb" src={base + post.thumb} alt="" loading="lazy" />}
                    <div className="post-body">
                      <span className="post-title">{lang === 'en' && post.title_en ? post.title_en : post.title}</span>
                      <span className="post-series">
                        {post.priority ? (
                          <span className={`post-priority p${post.priority}`} title={t('priorityHint')}>
                            {post.priority}
                          </span>
                        ) : null}
                        {[post.belge, seriesLabel(post.series, lang), post.pages > 0 ? `${post.pages} ${t('pagesUnit')}` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                      {post.description && (
                        <span className="post-desc">
                          {excerpt(lang === 'en' && post.description_en ? post.description_en : post.description)}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Pagination page={current} pageCount={pageCount} onChange={goTo} />
        </>
      )}
    </div>
  )
}
