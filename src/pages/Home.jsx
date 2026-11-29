import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePosts } from '../usePosts.js'
import { useHead } from '../seo.js'
import { useLang, seriesLabel } from '../i18n.jsx'
import { fold, matchesTokens } from '../search.js'
import { excerpt } from '../excerpt.js'
import ThemeIcon from '../ThemeIcon.jsx'
import {
  useListState, useListMemory, useFullText, paginate, sortByPriority, countSeries,
  Pagination, ListToolbar, ListControls,
} from '../ListKit.jsx'

function Intro() {
  const { t } = useLang()
  return (
    <section className="intro">
      <p>{t('intro1')}</p>
      <p>{t('intro2')}</p>
      <p className="intro-quote">{t('introQuote')}</p>
    </section>
  )
}

function FeaturedShelf({ items, t }) {
  if (!items.length) return null
  return (
    <section className="featured">
      <h2 className="section-head">{t('startHere')}</h2>
      <div className="featured-grid">
        {items.map((post) => (
          <Link key={post.slug} to={`/post/${post.slug}`} className="featured-card">
            {post.thumb && (
              <img
                className="featured-thumb"
                src={`${import.meta.env.BASE_URL}${post.thumb}`}
                alt=""
                loading="lazy"
              />
            )}
            <span className="featured-title">{post.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ThemeGrid({ themes, onPick, t, lang }) {
  if (!themes?.length) return null
  const title = (th) => (lang === 'en' && th.title_en ? th.title_en : th.title)
  const blurb = (th) => (lang === 'en' && th.blurb_en ? th.blurb_en : th.blurb)
  return (
    <section className="themes">
      <h2 className="section-head">{t('themesLabel')}</h2>
      <div className="theme-grid">
        {themes.map((th) => (
          <button
            key={th.id}
            type="button"
            className="theme-card"
            onClick={() => onPick(th.id)}
          >
            <span className="theme-icon"><ThemeIcon id={th.id} /></span>
            <span className="theme-title">{title(th)}</span>
            <span className="theme-blurb">{blurb(th)}</span>
            <span className="theme-more">
              {th.slugs.length} {t('themeCount')} · {t('exploreTheme')}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { posts, loading, error } = usePosts()
  const { t, lang } = useLang()
  const { page, query, series, sort, searchParams, update, setQuery, setSeries, setSort, goTo } =
    useListState()
  const tema = searchParams.get('tema') || null

  useHead({ image: '/profile.jpeg' })

  const setTheme = (v) => {
    update({ tema: v || null, sayfa: null, seri: null, q: null })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Tema haritası + "Buradan başla" seçkisi (public/themes.json) — tembel yüklenir
  const [themes, setThemes] = useState(null)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}themes.json`)
      .then((r) => r.json())
      .then(setThemes)
      .catch(() => {})
  }, [])

  const { index, load: loadIndex } = useFullText(query)
  useListMemory(!loading)

  // Sekmeli yazılar (müzik, rehber) ana "Yazılar" akışında görünmez
  const writings = useMemo(() => posts.filter((p) => !p.tab && !p.bolum), [posts])

  const seriesList = useMemo(() => countSeries(writings), [writings])

  const bySlug = useMemo(() => new Map(writings.map((p) => [p.slug, p])), [writings])
  const themeObj = tema ? themes?.themes.find((th) => th.id === tema) : null
  const featuredPosts = useMemo(
    () => (themes ? themes.featured.map((s) => bySlug.get(s)).filter(Boolean) : []),
    [themes, bySlug],
  )

  // Duvarlar aramaya dahil: katalog yalnızca arama yapılınca çekilir
  const [walls, setWalls] = useState(null)
  useEffect(() => {
    if (!query.trim() || walls) return
    fetch(`${import.meta.env.BASE_URL}duvarlar.json`)
      .then((r) => r.json())
      .then((d) => setWalls(d.walls || []))
      .catch(() => setWalls([]))
  }, [query, walls])

  const wallHits = useMemo(() => {
    const fq = fold(query.trim())
    if (!fq || !walls) return []
    return walls
      .filter((w) =>
        matchesTokens(
          fq,
          fold(`${w.id} ${w.title} ${w.kural} ${w.kirilir} ${w.neden} ${w.kaynak.join(' ')}`),
          true,
        ),
      )
      .slice(0, 4)
  }, [walls, query])

  const filtered = useMemo(() => {
    // Tema seçiliyken küratör sırasını koru
    if (themeObj) return themeObj.slugs.map((s) => bySlug.get(s)).filter(Boolean)
    const fq = fold(query.trim())
    return writings.filter((p) => {
      if (series && p.series !== series) return false
      if (!fq) return true
      const hay =
        fold(p.belge || '') + ' ' + fold(p.title) + ' ' + fold(p.description) + ' ' + (index?.get(p.slug) || '')
      return matchesTokens(fq, hay, true)
    })
  }, [writings, query, series, index, themeObj, bySlug])

  const ordered = useMemo(() => sortByPriority(filtered, sort), [filtered, sort])

  // "Buradan başla" + tema ızgarası yalnızca temiz açılış görünümünde
  // "Buradan başla" seçkisi + tema haritası geçici olarak kapalı: ana sayfa
  // doğrudan yazı listesiyle başlıyor. Geri açmak için public/themes.json
  // içindeki "display" alanını true yap — başka değişiklik gerekmiyor.
  // (Tema filtresi ?tema=... adresiyle çalışmaya devam ediyor.)
  const showLanding =
    themes?.display !== false && !query && !series && !tema && page === 1

  const { pageCount, current, visible } = paginate(ordered, page)

  return (
    <>
      <Intro />

      {loading && <p className="muted">{t('loading')}</p>}
      {error && <p className="error">{t('error')}: {error.message}</p>}

      {!loading && !error && posts.length === 0 && (
        <div className="empty">
          <p>{t('emptyTitle')}</p>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <>
          {showLanding && themes && (
            <>
              <FeaturedShelf items={featuredPosts} t={t} />
              <ThemeGrid themes={themes.themes} onPick={setTheme} t={t} lang={lang} />
              <h2 className="section-head all-head">{t('writings')}</h2>
            </>
          )}

          {themeObj && (
            <div className="theme-head">
              <button type="button" className="back-link" onClick={() => setTheme(null)}>
                {t('allPosts')}
              </button>
              <h2 className="section-head">
                {lang === 'en' && themeObj.title_en ? themeObj.title_en : themeObj.title}
              </h2>
              <p className="muted theme-head-blurb">
                {lang === 'en' && themeObj.blurb_en ? themeObj.blurb_en : themeObj.blurb}
              </p>
            </div>
          )}

          {!themeObj && (
            <ListToolbar
              query={query}
              onQuery={setQuery}
              onFocus={loadIndex}
              seriesList={seriesList}
              series={series}
              onSeries={setSeries}
              total={writings.length}
            />
          )}

          {wallHits.length > 0 && (
            <div className="wall-hits">
              <h3 className="wall-hits-head">{t('wallsFound')}</h3>
              <ul>
                {wallHits.map((w) => (
                  <li key={w.id}>
                    <Link to={`/duvarlar?q=${encodeURIComponent(query.trim())}`}>
                      <span className="wall-hits-id">{w.id}</span>
                      <span className="wall-hits-title">{w.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {ordered.length > 0 && (
            <ListControls
              count={ordered.length}
              showCount={Boolean(query || series)}
              sort={sort}
              onSort={setSort}
            />
          )}

          {ordered.length === 0 ? (
            <p className="muted no-results">{t('noResults')}</p>
          ) : (
            <>
              <ul className="post-list">
                {visible.map((post) => (
                  <li key={post.slug} className="post-item">
                    <Link to={`/post/${post.slug}`} className="post-link">
                      {post.thumb && (
                        <img
                          className="post-thumb"
                          src={`${import.meta.env.BASE_URL}${post.thumb}`}
                          alt=""
                          loading="lazy"
                        />
                      )}
                      <div className="post-body">
                        <span className="post-title">
                          {lang === 'en' && post.title_en ? post.title_en : post.title}
                        </span>
                        {(post.belge || post.series || post.pages > 0 || post.priority) && (
                          <span className="post-series">
                            {post.priority ? (
                              <span
                                className={`post-priority p${post.priority}`}
                                title={t('priorityHint')}
                              >
                                {post.priority}
                              </span>
                            ) : null}
                            {[
                              post.belge,
                              seriesLabel(post.series, lang),
                              post.pages > 0 ? `${post.pages} ${t('pagesUnit')}` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        )}
                        {post.description && (
                          <span className="post-desc">
                            {excerpt(
                              lang === 'en' && post.description_en
                                ? post.description_en
                                : post.description
                            )}
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination page={current} pageCount={pageCount} onChange={goTo} />
            </>
          )}
        </>
      )}
    </>
  )
}
