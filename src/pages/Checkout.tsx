import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { productById } from '../data/products'
import { useLang } from '../i18n/lang'
import { describeConfig, unitPrice } from '../lib/pricing'
import { minutesToTime } from '../lib/format'
import { isName, maskKgPhone, normalizeKgPhone } from '../lib/validation'
import { useCart, useLoyalty, useToast, type OrderRecord } from '../store/store'
import { DemoNote, Field, Photo, useTitle } from '../components/ui'
import { OrderTotals, RewardToggle } from './Cart'

const DELIVERY_FEE = 150
const FREE_FROM = 2000
const MIN_DELIVERY = 800

type Mode = 'pickup' | 'delivery'
type Errors = Partial<Record<'name' | 'phone' | 'address' | 'time', string>>

function todaySlots(mode: Mode): string[] {
  const now = new Date()
  const lead = mode === 'pickup' ? 30 : 75
  const start = Math.ceil((now.getHours() * 60 + now.getMinutes() + lead) / 15) * 15
  const out: string[] = []
  for (let m = Math.max(start, 8 * 60 + 30); m <= 21 * 60 + 30; m += 15) out.push(minutesToTime(m))
  return out
}

export default function Checkout() {
  const { t, pick, price, lang } = useLang()
  useTitle(t('checkout.title'))
  const cart = useCart()
  const loyalty = useLoyalty()
  const { push } = useToast()

  const [mode, setMode] = useState<Mode>('pickup')
  const [when, setWhen] = useState<'asap' | 'later'>('asap')
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [apt, setApt] = useState('')
  const [comment, setComment] = useState('')
  const [payment, setPayment] = useState<'card' | 'cash'>('card')
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<OrderRecord | null>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)

  const slots = useMemo(() => todaySlots(mode), [mode])
  const afterDiscount = cart.total
  const deliveryFee = mode === 'delivery' ? (afterDiscount >= FREE_FROM ? 0 : DELIVERY_FEE) : 0
  const belowMin = mode === 'delivery' && afterDiscount < MIN_DELIVERY

  const validate = (): Errors => {
    const e: Errors = {}
    if (!isName(name)) e.name = t('checkout.err.name')
    if (!normalizeKgPhone(phone)) e.phone = t('checkout.err.phone')
    if (mode === 'delivery' && address.trim().length < 5) e.address = t('checkout.err.address')
    if (when === 'later' && !slots.includes(time)) e.time = t('checkout.err.time')
    return e
  }

  // после первой попытки отправки ошибки обновляются по мере исправления
  useEffect(() => {
    if (submitted) setErrors(validate())
  }, [name, phone, address, time, when, mode, lang])

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length || belowMin) {
      summaryRef.current?.focus()
      return
    }
    setBusy(true)
    await new Promise((r) => setTimeout(r, 900))
    const now = new Date()
    const order: OrderRecord = {
      id: `MR-${String(now.getDate()).padStart(2, '0')}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: now.toISOString(),
      mode,
      total: cart.total + deliveryFee,
      stamps: cart.drinkCount,
      items: cart.lines.map((l) => {
        const p = productById.get(l.productId)!
        return { name: pick(p.name), qty: l.qty, price: unitPrice(p, l.config) * l.qty, options: describeConfig(p, l.config, lang) }
      }),
    }
    loyalty.addOrder(order)
    if (cart.drinkCount) loyalty.addStamps(cart.drinkCount)
    if (cart.useReward) loyalty.spendReward()
    cart.setUseReward(false)
    cart.clear()
    setBusy(false)
    setDone(order)
    window.scrollTo({ top: 0 })
    push({ message: t('checkout.successToast'), tone: 'success' })
  }

  if (done) {
    return (
      <div className="checkout-page wrap">
        <section className="done" aria-labelledby="done-title">
          <CheckCircle2 size={40} strokeWidth={1.3} className="done__icon" aria-hidden="true" />
          <h1 id="done-title" ref={doneRef} tabIndex={-1}>
            {t('checkout.successTitle', { id: done.id })}
          </h1>
          <DemoNote k="demo.order" />
          <p className="lead">{done.mode === 'pickup' ? t('checkout.successPickup') : t('checkout.successDelivery')}</p>
          <ul className="done__items">
            {done.items.map((it, i) => (
              <li key={i}>
                <span>
                  {it.name} × {it.qty}
                  {it.options && <span className="muted"> — {it.options}</span>}
                </span>
                <span className="price">{price(it.price)}</span>
              </li>
            ))}
            <li className="done__total">
              <span>{t('cart.total')}</span>
              <span className="price">{price(done.total)}</span>
            </li>
          </ul>
          {done.stamps > 0 && <p>{t('checkout.successStamps', { n: done.stamps })}</p>}
          <div className="done__actions">
            <Link to="/menu" className="btn btn--primary">
              {t('checkout.again')}
            </Link>
            <Link to="/reserve" className="btn btn--ghost">
              {t('checkout.bookToo')}
            </Link>
          </div>
        </section>
      </div>
    )
  }

  if (cart.lines.length === 0) {
    return (
      <div className="checkout-page wrap">
        <header className="page-head">
          <h1>{t('checkout.title')}</h1>
        </header>
        <div className="cart-empty">
          <h2>{t('checkout.empty')}</h2>
          <p className="muted">{t('checkout.emptyText')}</p>
          <Link to="/menu" className="btn btn--primary">
            {t('hero.menu')}
          </Link>
        </div>
      </div>
    )
  }

  const hasErrors = submitted && (Object.keys(errors).length > 0 || belowMin)

  return (
    <div className="checkout-page wrap">
      <header className="page-head">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            注文
          </span>
          <div>
            <h1>{t('checkout.title')}</h1>
          </div>
        </div>
      </header>

      <form className="cart-grid" onSubmit={onSubmit} noValidate>
        <div className="checkout-form">
          <DemoNote k="demo.order" />

          <div ref={summaryRef} tabIndex={-1} className="form-alert-host">
            {hasErrors && (
              <p className="form-alert" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                {belowMin && Object.keys(errors).length === 0 ? t('checkout.minOrder', { price: price(MIN_DELIVERY) }) : t('checkout.errors')}
              </p>
            )}
          </div>

          <fieldset className="fs">
            <legend className="fs__legend">{t('checkout.how')}</legend>
            <div className="options">
              {(['pickup', 'delivery'] as const).map((m) => (
                <label key={m} className="option">
                  <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} />
                  <span className="option__face">
                    <strong>{t(m === 'pickup' ? 'checkout.pickup' : 'checkout.delivery')}</strong>
                    <span className="muted">{t(m === 'pickup' ? 'checkout.pickupNote' : 'checkout.deliveryNote')}</span>
                  </span>
                </label>
              ))}
            </div>
            {belowMin && (
              <p className="field__error fs__note">
                <AlertCircle size={15} aria-hidden="true" />
                {t('checkout.minOrder', { price: price(MIN_DELIVERY) })}
              </p>
            )}
          </fieldset>

          <fieldset className="fs">
            <legend className="fs__legend">{t('checkout.when')}</legend>
            <div className="pconf__choices">
              <label className="choice">
                <input type="radio" name="when" checked={when === 'asap'} onChange={() => setWhen('asap')} />
                <span className="choice__face">{t('checkout.asap')}</span>
              </label>
              <label className="choice">
                <input type="radio" name="when" checked={when === 'later'} onChange={() => setWhen('later')} disabled={slots.length === 0} />
                <span className="choice__face">{t('checkout.later')}</span>
              </label>
            </div>
            {slots.length === 0 && <p className="field__hint">{t('checkout.laterOff')}</p>}
            {when === 'later' && (
              <Field label={t('checkout.time')} error={errors.time} required className="fs__field">
                {(props) => (
                  <select {...props} className="select" value={time} onChange={(e) => setTime(e.target.value)}>
                    <option value="">—</option>
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            )}
          </fieldset>

          <fieldset className="fs">
            <legend className="fs__legend">{t('checkout.contacts')}</legend>
            <div className="fs__grid">
              <Field label={t('checkout.name')} error={errors.name} required>
                {(props) => <input {...props} className="input" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />}
              </Field>
              <Field label={t('checkout.phone')} error={errors.phone} hint={t('checkout.phoneHint')} required>
                {(props) => (
                  <input
                    {...props}
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+996 555 123 456"
                    value={phone}
                    onChange={(e) => setPhone(maskKgPhone(e.target.value))}
                  />
                )}
              </Field>
              {mode === 'delivery' && (
                <>
                  <Field label={t('checkout.address')} error={errors.address} required>
                    {(props) => <input {...props} className="input" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} />}
                  </Field>
                  <Field label={t('checkout.apt')}>
                    {(props) => <input {...props} className="input" autoComplete="address-line2" value={apt} onChange={(e) => setApt(e.target.value)} />}
                  </Field>
                </>
              )}
              <Field label={t('checkout.comment')} className="fs__wide">
                {(props) => (
                  <textarea {...props} className="textarea" maxLength={300} placeholder={t('checkout.commentPh')} value={comment} onChange={(e) => setComment(e.target.value)} />
                )}
              </Field>
            </div>
          </fieldset>

          <fieldset className="fs">
            <legend className="fs__legend">{t('checkout.payment')}</legend>
            <div className="pconf__choices">
              <label className="choice">
                <input type="radio" name="payment" checked={payment === 'card'} onChange={() => setPayment('card')} />
                <span className="choice__face">{t('checkout.payCard')}</span>
              </label>
              <label className="choice">
                <input type="radio" name="payment" checked={payment === 'cash'} onChange={() => setPayment('cash')} />
                <span className="choice__face">{t('checkout.payCash')}</span>
              </label>
              <label className="choice">
                <input type="radio" name="payment" disabled />
                <span className="choice__face choice__face--off">{t('checkout.payOnline')}</span>
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="summary" aria-labelledby="co-summary">
          <h2 id="co-summary" className="summary__title">
            {t('cart.summary')}
          </h2>
          <ul className="summary__lines">
            {cart.lines.map((l) => {
              const p = productById.get(l.productId)!
              return (
                <li key={l.key}>
                  <Photo name={p.image} alt="" sizes="56px" className="summary__thumb" />
                  <span className="summary__name">
                    {pick(p.name)} × {l.qty}
                    <span className="muted">{describeConfig(p, l.config, lang)}</span>
                  </span>
                  <span className="price">{price(unitPrice(p, l.config) * l.qty)}</span>
                </li>
              )
            })}
          </ul>
          <RewardToggle />
          <OrderTotals delivery={mode === 'delivery' ? deliveryFee : null} />
          <button type="submit" className="btn btn--primary btn--block" disabled={busy} aria-busy={busy}>
            {busy ? t('checkout.submitting') : t('checkout.submit')}
          </button>
          <Link to="/cart" className="link summary__back">
            {t('cart.title')}
          </Link>
        </aside>
      </form>
    </div>
  )
}
