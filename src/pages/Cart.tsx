import { Link } from 'react-router'
import { Trash2 } from 'lucide-react'
import { productById, products, seasonal } from '../data/products'
import { useLang } from '../i18n/lang'
import { describeConfig, unitPrice } from '../lib/pricing'
import { useCart, useLoyalty, useToast } from '../store/store'
import { Photo, QtyStepper, useTitle } from '../components/ui'
import { ProductMini } from './Product'

export function OrderTotals({ delivery }: { delivery?: number | null }) {
  const { t, price } = useLang()
  const { subtotal, discount, total } = useCart()
  return (
    <dl className="totals">
      <div>
        <dt>{t('cart.subtotal')}</dt>
        <dd className="price">{price(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="totals__discount">
          <dt>{t('cart.discount')}</dt>
          <dd className="price">−{price(discount)}</dd>
        </div>
      )}
      {delivery !== null && (
        <div>
          <dt>{t('cart.delivery')}</dt>
          <dd>{delivery === undefined ? <span className="muted">{t('cart.deliveryNote')}</span> : delivery ? <span className="price">{price(delivery)}</span> : t('checkout.free')}</dd>
        </div>
      )}
      <div className="totals__sum">
        <dt>{t('cart.total')}</dt>
        <dd className="price">{price(total + (delivery ?? 0))}</dd>
      </div>
    </dl>
  )
}

export function RewardToggle() {
  const { t } = useLang()
  const { rewards } = useLoyalty()
  const { useReward, setUseReward, drinkCount } = useCart()
  if (rewards < 1 || drinkCount < 1) return null
  return (
    <label className="reward">
      <input type="checkbox" checked={useReward} onChange={(e) => setUseReward(e.target.checked)} />
      <span>
        <strong>{t('cart.useReward')}</strong>
        <span className="muted"> {t('cart.rewardHint')}</span>
      </span>
    </label>
  )
}

export default function Cart() {
  const { t, pick, price, lang } = useLang()
  useTitle(t('cart.title'))
  const { lines, count, setQty, remove, restore, clear, drinkCount } = useCart()
  const { push } = useToast()

  const inCart = new Set(lines.map((l) => l.productId))
  const upsell = lines.length
    ? [...new Set(lines.flatMap((l) => productById.get(l.productId)?.pairing ?? []))].filter((id) => !inCart.has(id)).slice(0, 3)
    : [...seasonal.map((p) => p.id), ...[...products].sort((a, b) => b.popularity - a.popularity).map((p) => p.id)]
        .filter((id, i, arr) => arr.indexOf(id) === i)
        .slice(0, 3)

  return (
    <div className="cart-page wrap">
      <header className="page-head">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            注文
          </span>
          <div>
            <h1>{t('cart.title')}</h1>
            {count > 0 && <p className="lead">{t('cart.items', { n: count })}</p>}
          </div>
        </div>
      </header>

      {lines.length === 0 ? (
        <div className="cart-empty">
          <h2>{t('cart.empty')}</h2>
          <p className="muted">{t('cart.emptyText')}</p>
          <Link to="/menu" className="btn btn--primary">
            {t('hero.menu')}
          </Link>
        </div>
      ) : (
        <div className="cart-grid">
          <section aria-label={t('cart.title')}>
            <ul className="clines">
              {lines.map((l, index) => {
                const p = productById.get(l.productId)!
                const unit = unitPrice(p, l.config)
                const opts = describeConfig(p, l.config, lang)
                return (
                  <li key={l.key} className="cline">
                    <Link to={`/menu/${p.id}`} className="cline__img" tabIndex={-1} aria-hidden="true">
                      <Photo name={p.image} alt="" sizes="112px" />
                    </Link>
                    <div className="cline__body">
                      <h2 className="cline__name">
                        <Link to={`/menu/${p.id}`}>{pick(p.name)}</Link>
                      </h2>
                      {opts && <p className="cline__opts">{opts}</p>}
                      <p className="cline__unit muted price">{price(unit)}</p>
                    </div>
                    <div className="cline__controls">
                      <QtyStepper value={l.qty} onChange={(n) => setQty(l.key, n)} label={`${t('common.qty')}: ${pick(p.name)}`} />
                      <p className="cline__sum price">{price(unit * l.qty)}</p>
                      <button
                        type="button"
                        className="icon-btn cline__remove"
                        aria-label={t('cart.removeAria', { name: pick(p.name) })}
                        title={t('cart.remove')}
                        onClick={() => {
                          const removed = remove(l.key)
                          if (removed)
                            push({
                              message: t('cart.removed', { name: pick(p.name) }),
                              action: { label: t('common.undo'), onClick: () => restore(removed, index) },
                            })
                        }}
                      >
                        <Trash2 size={18} strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              className="link cart-clear"
              onClick={() => {
                const snapshot = [...lines]
                clear()
                push({
                  message: t('cart.cleared'),
                  action: { label: t('common.undo'), onClick: () => snapshot.forEach((l, i) => restore(l, i)) },
                })
              }}
            >
              {t('cart.clear')}
            </button>
          </section>

          <aside className="summary" aria-labelledby="summary-title">
            <h2 id="summary-title" className="summary__title">
              {t('cart.summary')}
            </h2>
            <RewardToggle />
            <OrderTotals />
            {drinkCount > 0 && <p className="summary__stamps">{t('cart.stamps', { n: drinkCount })}</p>}
            <Link to="/checkout" className="btn btn--primary btn--block">
              {t('cart.checkout')}
            </Link>
          </aside>
        </div>
      )}

      {upsell.length > 0 && (
        <section className="pairing" aria-labelledby="upsell-title">
          <h2 id="upsell-title">{t('cart.upsell')}</h2>
          <ul className="pminis">
            {upsell.map((id) => (
              <ProductMini key={id} id={id} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
