import { useState, ViewTransition } from 'react'
import { Link, useParams } from 'react-router'
import { Check, ShoppingBag } from 'lucide-react'
import { categories, extras, milks, productById, type ExtraId, type MilkId, type Product as P, type SizeId } from '../data/products'
import { useLang } from '../i18n/lang'
import { defaultConfig, unitPrice, type Config } from '../lib/pricing'
import { useCart, useToast } from '../store/store'
import { AnimatedPrice, HeartButton, Photo, QtyStepper, QuickAddButton, useTitle } from '../components/ui'
import NotFound from './NotFound'

export function ProductMini({ id }: { id: string }) {
  const { t, pick, price } = useLang()
  const p = productById.get(id)
  if (!p) return null
  return (
    <li className="pmini">
      <Link to={`/menu/${p.id}`} className="pmini__img" tabIndex={-1} aria-hidden="true">
        <Photo name={p.image} alt="" sizes="(min-width: 760px) 220px, 40vw" />
      </Link>
      <div className="pmini__body">
        <h3 className="pmini__name">
          <Link to={`/menu/${p.id}`}>{pick(p.name)}</Link>
        </h3>
        <p className="price muted">{p.sizes ? t('common.from', { price: price(p.price) }) : price(p.price)}</p>
      </div>
      <QuickAddButton productId={p.id} />
    </li>
  )
}

function Delta({ value }: { value: number }) {
  const { price, t } = useLang()
  return <span className="choice__meta">{value > 0 ? `+${price(value)}` : t('product.free')}</span>
}

function Configurator({ p }: { p: P }) {
  const { t, pick, price } = useLang()
  const { add } = useCart()
  const { push } = useToast()
  const [config, setConfig] = useState<Config>(() => defaultConfig(p))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const unit = unitPrice(p, config)
  const total = unit * qty

  const toggleExtra = (id: ExtraId) =>
    setConfig((c) => ({ ...c, extras: c.extras.includes(id) ? c.extras.filter((x) => x !== id) : [...c.extras, id].sort() }))

  const submit = () => {
    add(p.id, config, qty)
    push({ message: t('common.added', { name: pick(p.name) }), tone: 'success', action: { label: t('common.openCart'), to: '/cart' } })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <form
      className="pconf"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      {p.sizes && (
        <fieldset className="pconf__group">
          <legend className="pconf__legend">{t('product.size')}</legend>
          <div className="pconf__choices">
            {p.sizes.map((s) => (
              <label key={s.id} className="choice">
                <input
                  type="radio"
                  name="size"
                  value={s.id}
                  checked={config.size === s.id}
                  onChange={() => setConfig((c) => ({ ...c, size: s.id as SizeId }))}
                />
                <span className="choice__face">
                  {t('common.ml', { n: s.ml })}
                  {s.delta > 0 && <span className="choice__meta">+{price(s.delta)}</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {p.milk && (
        <fieldset className="pconf__group">
          <legend className="pconf__legend">{t('product.milk')}</legend>
          <div className="pconf__choices">
            {milks.map((m) => (
              <label key={m.id} className="choice">
                <input
                  type="radio"
                  name="milk"
                  value={m.id}
                  checked={config.milk === m.id}
                  onChange={() => setConfig((c) => ({ ...c, milk: m.id as MilkId }))}
                />
                <span className="choice__face">
                  {pick(m.name)}
                  {m.delta > 0 && <span className="choice__meta">+{price(m.delta)}</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {p.extras && p.extras.length > 0 && (
        <fieldset className="pconf__group">
          <legend className="pconf__legend">{t('product.extras')}</legend>
          <div className="pconf__choices">
            {p.extras.map((id) => {
              const e = extras.find((x) => x.id === id)!
              return (
                <label key={id} className="choice">
                  <input type="checkbox" name="extras" value={id} checked={config.extras.includes(id)} onChange={() => toggleExtra(id)} />
                  <span className="choice__face">
                    {pick(e.name)}
                    <Delta value={e.delta} />
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      <div className="pconf__buy">
        <div className="pconf__qty">
          <span className="pconf__legend" id="qty-label">
            {t('common.qty')}
          </span>
          <QtyStepper value={qty} onChange={setQty} label={t('common.qty')} />
        </div>
        <div className="pconf__total">
          <span className="pconf__legend">{t('product.total')}</span>
          <AnimatedPrice value={total} className="pconf__price" />
        </div>
      </div>

      <div className="pconf__actions">
        <button type="submit" className={`btn btn--primary pconf__add ${added ? 'is-added' : ''}`}>
          {added ? <Check size={18} aria-hidden="true" /> : <ShoppingBag size={18} aria-hidden="true" />}
          <span>{t('product.addFor', { price: price(total) })}</span>
        </button>
        <HeartButton productId={p.id} withLabel />
      </div>

      {/* липкая панель на телефоне */}
      <div className="pconf__sticky" aria-hidden="true">
        <AnimatedPrice value={total} className="pconf__sticky-price" />
        <button type="submit" className="btn btn--primary" tabIndex={-1}>
          {added ? <Check size={18} /> : <ShoppingBag size={18} />}
          {t('common.add')}
        </button>
      </div>
    </form>
  )
}

export default function Product() {
  const { id = '' } = useParams()
  const p = productById.get(id)
  const { t, pick } = useLang()
  useTitle(p ? pick(p.name) : t('notFound.title'))
  if (!p) return <NotFound />
  const cat = categories.find((c) => c.id === p.category)!

  return (
    <article className="product wrap" key={p.id}>
      <nav className="crumbs" aria-label={t('product.breadcrumbs')}>
        <ol>
          <li>
            <Link to="/menu">{t('menu.title')}</Link>
          </li>
          <li>
            <Link to={`/menu?cat=${cat.id}`}>{pick(cat.name)}</Link>
          </li>
          <li aria-current="page">{pick(p.name)}</li>
        </ol>
      </nav>

      <div className="product__grid">
        <div className="product__media">
          <ViewTransition name={`photo-${p.id}`} share="product-photo" default="none">
            <Photo name={p.image} alt={pick(p.name)} priority sizes="(min-width: 900px) 46vw, 100vw" className="product__img" />
          </ViewTransition>
          <span className="kanji product__kanji" aria-hidden="true">
            {cat.kanji}
          </span>
        </div>

        <div className="product__info">
          {p.tags.includes('seasonal') && <p className="product__flag">{t('season.title')}, {t('season.until')}</p>}
          <h1 className="product__title">{pick(p.name)}</h1>
          <p className="product__short">{pick(p.short)}</p>
          <p className="product__desc">{pick(p.description)}</p>
          {(p.notes || p.portion) && (
            <dl className="product__facts">
              {p.notes && (
                <div>
                  <dt>{t('product.notes')}</dt>
                  <dd>{pick(p.notes)}</dd>
                </div>
              )}
              {p.portion && (
                <div>
                  <dt>{t('product.portion')}</dt>
                  <dd>{pick(p.portion)}</dd>
                </div>
              )}
            </dl>
          )}
          <Configurator key={p.id} p={p} />
        </div>
      </div>

      {p.pairing.length > 0 && (
        <section className="pairing" aria-labelledby="pairing-title">
          <h2 id="pairing-title">{t('product.pairing')}</h2>
          <ul className="pminis">
            {p.pairing.map((pid) => (
              <ProductMini key={pid} id={pid} />
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
