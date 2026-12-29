import { useCallback, useEffect, useState } from 'react'
import { useHead } from '../seo.js'
import { useLang } from '../i18n.jsx'
import { useAskFonts } from '../useAsk.js'

// Resimler — sanat galerisi düzeninde bir duvar. İçerik public/resimler.json:
//   [{ "file": "dal.jpg", "title": "Dal", "title_en": "Branch",
//      "year": "2026", "medium": "Kâğıt üzerine kurşun kalem",
//      "medium_en": "Pencil on paper", "note": "", "note_en": "" }]
// Görseller public/resimler/ altında durur (public/ içindeki her şey yayına çıkar).
// w, h ve thumb alanlarını scripts/build-resimler.js yazar; thumb yoksa aslı yüklenir.
const url = (path) => `${import.meta.env.BASE_URL}resimler/${path.split('/').map(encodeURIComponent).join('/')}`
const src = (it) => url(it.file)
const thumb = (it) => url(it.thumb || it.file)
const tx = (it, key, lang) => (lang === 'en' && it[`${key}_en`] ? it[`${key}_en`] : it[key] || '')

function Label({ it, lang }) {
  const meta = [it.year, tx(it, 'medium', lang)].filter(Boolean).join(' · ')
  return (
    <>
      <span className="gal-title">{tx(it, 'title', lang)}</span>
      {meta && <span className="gal-meta">{meta}</span>}
    </>
  )
}

// Resim inerken satır satır belirmesin: tamamı gelince yumuşakça görünür.
function WallImage({ it, lang }) {
  const [ready, setReady] = useState(false)
  const show = () => setReady(true)
  return (
    <img
      ref={(el) => el?.complete && show()}
      className={ready ? undefined : 'is-loading'}
      src={thumb(it)}
      alt={tx(it, 'title', lang)}
      width={it.w}
      height={it.h}
      loading="lazy"
      decoding="async"
      onLoad={show}
      onError={show}
    />
  )
}

// Büyük görünüm: aslı inene kadar yerinde küçük kopya durur.
const viewStyle = (it) =>
  it.w && it.h
    ? {
        width: `min(${it.w}px, 1100px, 100vw - 32px, 72vh * ${(it.w / it.h).toFixed(4)})`,
        aspectRatio: `${it.w} / ${it.h}`,
        background: `center / cover url("${thumb(it)}")`,
      }
    : undefined

export default function Resimler() {
  const { t, lang } = useLang()
  const [items, setItems] = useState(null)
  const [open, setOpen] = useState(null) // açık resmin sırası

  useAskFonts()
  useHead({ title: t('paintings'), description: t('galleryIntro'), image: '/profile.jpeg' })

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}resimler.json`)
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d.filter((it) => it && it.file) : []))
      .catch(() => setItems([]))
  }, [])

  const step = useCallback(
    (d) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)),
    [items],
  )

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, step])

  const cur = open !== null && items ? items[open] : null

  return (
    <div className="gallery">
      <header className="gal-head">
        <p className="gal-eyebrow">{t('galleryEyebrow')}</p>
        <h1 className="gal-name">{t('paintings')}</h1>
        <p className="gal-intro">{t('galleryIntro')}</p>
      </header>

      {items === null && <p className="muted gal-status">{t('loading')}</p>}

      {items?.length === 0 && (
        <div className="gal-empty">
          <div className="gal-empty-frame" aria-hidden="true" />
          <p className="gal-status">{t('galleryEmpty')}</p>
        </div>
      )}

      {items?.length > 0 && (
        <ul className="gal-wall">
          {items.map((it, i) => (
            <li key={it.file} className="gal-item">
              <button type="button" className="gal-open" onClick={() => setOpen(i)}>
                <span className="gal-frame">
                  <WallImage it={it} lang={lang} />
                </span>
                <span className="gal-label">
                  <Label it={it} lang={lang} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {cur && (
        <div className="gal-lightbox" role="dialog" aria-modal="true" aria-label={tx(cur, 'title', lang)} onClick={() => setOpen(null)}>
          <figure className="gal-view" onClick={(e) => e.stopPropagation()}>
            <img key={cur.file} src={src(cur)} alt={tx(cur, 'title', lang)} style={viewStyle(cur)} />
            <figcaption className="gal-label">
              <Label it={cur} lang={lang} />
              {tx(cur, 'note', lang) && <span className="gal-note">{tx(cur, 'note', lang)}</span>}
            </figcaption>
          </figure>
          <div className="gal-controls" onClick={(e) => e.stopPropagation()}>
            {items.length > 1 && (
              <button type="button" className="btn" onClick={() => step(-1)} aria-label={t('galleryPrev')}>←</button>
            )}
            <span className="gal-count">{open + 1} / {items.length}</span>
            {items.length > 1 && (
              <button type="button" className="btn" onClick={() => step(1)} aria-label={t('galleryNext')}>→</button>
            )}
            <button type="button" className="btn" onClick={() => setOpen(null)}>{t('close')}</button>
          </div>
        </div>
      )}
    </div>
  )
}
