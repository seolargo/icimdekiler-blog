import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useLang, seriesLabel } from './i18n.jsx'
import * as SEARCH from './search.js'

// Her liste sayfasında aynı arama / kategori / sıralama / sayfalama.
// Durum URL'de tutulur (q, seri, sira, sayfa) -> geri gelince korunur, paylaşılabilir.

export const PER_PAGE = 10

export function useListState() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, parseInt(searchParams.get('sayfa') || '1', 10) || 1)
  const query = searchParams.get('q') || ''
  const series = searchParams.get('seri') || null
  const sort = searchParams.get('sira') === 'oncelik' ? 'oncelik' : 'yeni'

  const update = (patch) => {
    const next = new URLSearchParams(searchParams)
    for (const [k, v] of Object.entries(patch)) {
      if (v == null || v === '') next.delete(k)
      else next.set(k, v)
    }
    setSearchParams(next, { replace: true })
  }

  return {
    page,
    query,
    series,
    sort,
    searchParams,
    update,
    setQuery: (v) => update({ q: v || null, sayfa: null }),
    setSeries: (v) => update({ seri: v || null, sayfa: null }),
    setSort: (v) => update({ sira: v === 'oncelik' ? 'oncelik' : null, sayfa: null }),
    goTo: (n) => {
      update({ sayfa: n > 1 ? String(n) : null })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  }
}

// Sayfa dilimi: istenen sayfa listeden taşarsa son sayfaya çekilir.
export function paginate(list, page, per = PER_PAGE) {
  const pageCount = Math.ceil(list.length / per)
  const current = Math.min(page, pageCount || 1)
  return { pageCount, current, visible: list.slice((current - 1) * per, current * per) }
}

// Kriz sıralaması: puana göre azalan; eşitlikte mevcut (yeni önce) sıra korunur.
export function sortByPriority(list, sort) {
  if (sort !== 'oncelik') return list
  return list
    .map((p, i) => [p, i])
    .sort((a, b) => (b[0].priority || 0) - (a[0].priority || 0) || a[1] - b[1])
    .map(([p]) => p)
}

// Seriler ve adetleri (listede ilk görülen sırada).
export function countSeries(list) {
  const counts = new Map()
  for (const p of list) if (p.series) counts.set(p.series, (counts.get(p.series) || 0) + 1)
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
}

// Liste durumu + kaydırma konumu hatırlanır: yazıdan geri dönünce kaldığın yer.
export function useListMemory(ready) {
  const location = useLocation()
  useEffect(() => {
    sessionStorage.setItem('listSearch:' + location.pathname, location.search)
  }, [location.pathname, location.search])

  useEffect(() => {
    const key = 'scroll:' + location.pathname + location.search
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => sessionStorage.setItem(key, String(window.scrollY)))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!ready) return
    const y = sessionStorage.getItem('scroll:' + location.pathname + location.search)
    if (y != null) requestAnimationFrame(() => window.scrollTo(0, parseInt(y, 10)))
  }, [ready, location.pathname, location.search])
}

// PDF tam metin arama indeksi — tembel yüklenir.
export function useFullText(query) {
  const [index, setIndex] = useState(null)
  const req = useRef(null)
  const load = () => {
    if (index || req.current) return
    req.current = fetch(`${import.meta.env.BASE_URL}search-index.json`)
      .then((r) => r.json())
      .then((arr) => setIndex(new Map(arr.map((e) => [e.slug, e.body]))))
      .catch(() => {})
  }
  // Paylaşılan linkte hazır bir sorgu varsa hemen yükle
  useEffect(() => {
    if (query) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { index, load }
}

// Görünür sayfa öğeleri: mevcut sayfayı içeren en fazla `windowSize` ardışık
// sayfa; uçlara olan boşluk '…' ile kısaltılır. Örn. 14 sayfada 1. sayfa:
// 1 2 3 4 5 6 7 8 9 10 … 14
function pageItems(page, pageCount, windowSize = 10) {
  if (pageCount <= windowSize + 1) return Array.from({ length: pageCount }, (_, i) => i + 1)
  let start = Math.max(1, page - Math.floor(windowSize / 2))
  let end = start + windowSize - 1
  if (end > pageCount) {
    end = pageCount
    start = end - windowSize + 1
  }
  const items = []
  if (start > 1) {
    items.push(1)
    if (start > 2) items.push('…')
  }
  for (let i = start; i <= end; i++) items.push(i)
  if (end < pageCount) {
    if (end < pageCount - 1) items.push('…')
    items.push(pageCount)
  }
  return items
}

export function Pagination({ page, pageCount, onChange }) {
  const { t } = useLang()
  if (pageCount <= 1) return null
  return (
    <nav className="pagination" aria-label="Sayfalar">
      <button
        className="page-btn"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label={t('prev')}
      >
        ‹
      </button>
      {pageItems(page, pageCount).map((n, i) =>
        n === '…' ? (
          <span key={`gap-${i}`} className="page-ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={n}
            className={`page-btn${n === page ? ' is-active' : ''}`}
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
          >
            {n}
          </button>
        ),
      )}
      <button
        className="page-btn"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        aria-label={t('next')}
      >
        ›
      </button>
    </nav>
  )
}

// Arama kutusu + kategori çipleri. `seriesList` boşsa çip satırı çizilmez.
export function ListToolbar({ query, onQuery, onFocus, placeholder, seriesList = [], series, onSeries, total }) {
  const { t, lang } = useLang()
  return (
    <div className="discover">
      <input
        type="search"
        className="search-input"
        placeholder={placeholder || t('searchPlaceholder')}
        value={query}
        onFocus={onFocus}
        onChange={(e) => {
          onFocus?.()
          onQuery(e.target.value)
        }}
        aria-label={placeholder || t('searchPlaceholder')}
      />
      {seriesList.length > 0 && (
        <div className="series-chips" role="group" aria-label={t('categories')}>
          <button
            type="button"
            className={`chip${series === null ? ' is-active' : ''}`}
            onClick={() => onSeries(null)}
          >
            {t('all')} <span className="chip-count">{total}</span>
          </button>
          {seriesList.map(({ name, count }) => (
            <button
              key={name}
              type="button"
              className={`chip${series === name ? ' is-active' : ''}`}
              onClick={() => onSeries(series === name ? null : name)}
            >
              {seriesLabel(name, lang)} <span className="chip-count">{count}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Sonuç sayısı + (öncelik puanı olan listelerde) sıralama anahtarı.
export function ListControls({ count, showCount, sort, onSort, showSort = true }) {
  const { t } = useLang()
  if (!showCount && !showSort) return null
  return (
    <div className="list-controls">
      {showCount && (
        <p className="muted result-count">
          {count} {t('results')}
        </p>
      )}
      {showSort && (
        <div className="sort-switch" role="group" aria-label={t('sortLabel')}>
          <button
            type="button"
            className={`sort-btn${sort === 'yeni' ? ' is-active' : ''}`}
            onClick={() => onSort('yeni')}
          >
            {t('sortNewest')}
          </button>
          <button
            type="button"
            className={`sort-btn${sort === 'oncelik' ? ' is-active' : ''}`}
            onClick={() => onSort('oncelik')}
          >
            {t('sortPriority')}
          </button>
        </div>
      )}
    </div>
  )
}

// Basit listeler (proje, öneri, rehber, duvar) için: metin araması + sayfa.
export function useSimpleList(items, haystack) {
  const st = useListState()
  const { fold, matchesTokens } = SEARCH
  const filtered = useMemo(() => {
    const fq = fold(st.query.trim())
    if (!fq) return items
    return items.filter((it) => matchesTokens(fq, fold(haystack(it)), true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, st.query])
  return { ...st, filtered, ...paginate(filtered, st.page) }
}
