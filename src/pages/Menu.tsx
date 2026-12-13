import { useEffect, useMemo, useState, ViewTransition } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Search, X } from 'lucide-react'
import { categories, extras, milks, products, type CategoryId, type Product, type Tag } from '../data/products'
import { strings, type StringKey } from '../i18n/strings'
import { useLang } from '../i18n/lang'
import { useFavorites } from '../store/store'
import { HeartButton, Photo, QuickAddButton, useTitle } from '../components/ui'

type FilterId = Tag | 'fav'
type SortId = 'popular' | 'asc' | 'desc'
const FILTERS: { id: FilterId; key: StringKey }[] = [
  { id: 'fav', key: 'menu.f.fav' },
  { id: 'seasonal', key: 'menu.f.seasonal' },
  { id: 'decaf', key: 'menu.f.decaf' },
  { id: 'plant', key: 'menu.f.plant' },
  { id: 'gf', key: 'menu.f.gf' },
  { id: 'cold', key: 'menu.f.cold' },
]
const FILTER_IDS = new Set<string>(FILTERS.map((f) => f.id))
const CAT_IDS = new Set<string>(categories.map((c) => c.id))

const normalize = (s: string) => s.toLowerCase().replaceAll('ё', 'е').normalize('NFKD').replace(/[̀-ͯ]/g, '')

/** Текст для поиска: названия и описания на обоих языках, категория, подписи фильтров. */
const haystack = new Map(
  products.map((p) => {
    const cat = categories.find((c) => c.id === p.category)!
    const tagWords = p.tags.flatMap((t) => [strings.ru[`menu.f.${t}` as StringKey], strings.en[`menu.f.${t}` as StringKey]])
    const optWords = [
      ...(p.milk ? milks.flatMap((m) => [m.name.ru, m.name.en]) : []),
      ...(p.extras ?? []).flatMap((id) => {
        const e = extras.find((x) => x.id === id)!
        return [e.name.ru, e.name.en]
      }),
    ]
    const text = [p.name.ru, p.name.en, p.short.ru, p.short.en, p.description.ru, p.description.en, p.notes?.ru, p.notes?.en, cat.name.ru, cat.name.en, ...tagWords, ...optWords]
    return [p.id, normalize(text.filter(Boolean).join(' '))]
  }),
)

function matches(p: Product, query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const text = haystack.get(p.id)!
  return words.every((w) => text.includes(w))
}

function ProductRow({ p }: { p: Product }) {
  const { t, pick, price } = useLang()
  return (
    <li className="mrow">
      <div className="mrow__img">
        <ViewTransition name={`photo-${p.id}`} share="product-photo" default="none">
          <Photo name={p.image} alt="" sizes="(min-width: 760px) 132px, 96px" />
        </ViewTransition>
      </div>
      <div className="mrow__text">
        <h3 className="mrow__name">
          <Link to={`/menu/${p.id}`} className="mrow__link">
            {pick(p.name)}
          </Link>
        </h3>
        {p.tags.includes('seasonal') && <span className="mrow__flag">{t('common.seasonal')}</span>}
        <p className="mrow__short">{pick(p.short)}</p>
        <p className="mrow__price price">{p.sizes ? t('common.from', { price: price(p.price) }) : price(p.price)}</p>
      </div>
      <div className="mrow__actions">
        <HeartButton productId={p.id} />
        <QuickAddButton productId={p.id} />
      </div>
    </li>
  )
}

export default function Menu() {
  const { t, pick } = useLang()
  useTitle(t('menu.title'))
  const [params, setParams] = useSearchParams()
  const { ids: favIds } = useFavorites()

  const cat = (CAT_IDS.has(params.get('cat') ?? '') ? params.get('cat') : 'all') as CategoryId | 'all'
  const active = useMemo(() => new Set((params.get('f') ?? '').split(',').filter((f) => FILTER_IDS.has(f)) as FilterId[]), [params])
  const sort = (['popular', 'asc', 'desc'].includes(params.get('sort') ?? '') ? params.get('sort') : 'popular') as SortId
  const urlQuery = params.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  // синхронизация, если адрес поменялся снаружи (например, ссылка «Избранное» в шапке)
  useEffect(() => setQuery(urlQuery), [urlQuery])

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v == null || v === '' || (k === 'cat' && v === 'all') || (k === 'sort' && v === 'popular')) next.delete(k)
      else next.set(k, v)
    }
    // flushSync: смена фильтра — не переход между страницами, анимация страницы не нужна
    setParams(next, { replace: true, preventScrollReset: true, flushSync: true })
  }

  const toggleFilter = (id: FilterId) => {
    const next = new Set(active)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    update({ f: [...next].join(',') })
  }

  const list = useMemo(() => {
    let out = products.filter((p) => (cat === 'all' || p.category === cat) && (!query.trim() || matches(p, query)))
    for (const f of active) out = out.filter((p) => (f === 'fav' ? favIds.includes(p.id) : p.tags.includes(f)))
    if (sort === 'popular') out = [...out].sort((a, b) => b.popularity - a.popularity)
    if (sort === 'asc') out = [...out].sort((a, b) => a.price - b.price)
    if (sort === 'desc') out = [...out].sort((a, b) => b.price - a.price)
    return out
  }, [cat, query, active, sort, favIds])

  const grouped = sort === 'popular' && cat === 'all'
  const hasFilters = cat !== 'all' || active.size > 0 || query.trim() !== '' || sort !== 'popular'
  const onlyFavEmpty = active.has('fav') && favIds.length === 0

  return (
    <div className="menu-page">
      <header className="page-head wrap">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            献立
          </span>
          <div>
            <h1>{t('menu.title')}</h1>
            <p className="lead">{t('menu.lead')}</p>
          </div>
        </div>
      </header>

      <div className="wrap menu-tools">
        <form className="menu-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="menu-q" className="visually-hidden">
            {t('menu.search')}
          </label>
          <Search size={18} aria-hidden="true" className="menu-search__icon" />
          <input
            id="menu-q"
            type="search"
            className="input menu-search__input"
            placeholder={t('menu.searchPh')}
            value={query}
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value)
              update({ q: e.target.value })
            }}
          />
          {query && (
            <button type="button" className="icon-btn menu-search__clear" aria-label={t('menu.clearSearch')} onClick={() => update({ q: null })}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </form>
        <div className="menu-sort">
          <label htmlFor="menu-sort" className="visually-hidden">
            {t('menu.sort')}
          </label>
          <select id="menu-sort" className="select" value={sort} onChange={(e) => update({ sort: e.target.value })}>
            <option value="popular">{t('menu.sort.popular')}</option>
            <option value="asc">{t('menu.sort.asc')}</option>
            <option value="desc">{t('menu.sort.desc')}</option>
          </select>
        </div>
        <div className="menu-filters" role="group" aria-label={t('menu.filters')}>
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={active.has(f.id)} onClick={() => toggleFilter(f.id)}>
              {t(f.key)}
              {f.id === 'fav' && favIds.length > 0 && <span className="chip__count">{favIds.length}</span>}
            </button>
          ))}
        </div>
      </div>

      <nav className="menu-cats" aria-label={t('menu.categories')}>
        <div className="wrap menu-cats__in">
          {[{ id: 'all' as const, label: t('menu.all') }, ...categories.map((c) => ({ id: c.id, label: pick(c.name) }))].map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => update({ cat: c.id })}>
              {c.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="wrap menu-results">
        <p className="menu-count" aria-live="polite">
          {t('menu.count', { n: list.length })}
        </p>

        {list.length === 0 ? (
          <div className="menu-empty">
            <h2>{t('menu.empty')}</h2>
            <p className="muted">{onlyFavEmpty ? t('menu.emptyFav') : t('menu.emptyText')}</p>
            {hasFilters && (
              <button type="button" className="btn btn--ghost" onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true, flushSync: true })}>
                {t('menu.reset')}
              </button>
            )}
          </div>
        ) : grouped ? (
          categories.map((c) => {
            const items = list.filter((p) => p.category === c.id)
            if (!items.length) return null
            return (
              <section key={c.id} className="menu-group" aria-labelledby={`cat-${c.id}`}>
                <header className="menu-group__head">
                  <span className="kanji" aria-hidden="true">
                    {c.kanji}
                  </span>
                  <div>
                    <h2 id={`cat-${c.id}`}>{pick(c.name)}</h2>
                    <p className="muted">{pick(c.lead)}</p>
                  </div>
                </header>
                <ul className="mlist">
                  {items.map((p) => (
                    <ProductRow key={p.id} p={p} />
                  ))}
                </ul>
              </section>
            )
          })
        ) : (
          <ul className="mlist">
            {list.map((p) => (
              <ProductRow key={p.id} p={p} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
