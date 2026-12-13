import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AlertCircle, Heart, Info, Minus, Plus } from 'lucide-react'
import { images, type ImageName } from '../data/images'
import { productById } from '../data/products'
import { useLang } from '../i18n/lang'
import { defaultConfig } from '../lib/pricing'
import { useCart, useFavorites, useToast } from '../store/store'
import type { StringKey } from '../i18n/strings'

/* ───── Фото с srcset и размерами (без скачков вёрстки) ───── */

const BASE = import.meta.env.BASE_URL

export function Photo({
  name,
  alt,
  sizes = '100vw',
  priority = false,
  eager = false,
  className,
  style,
}: {
  name: ImageName
  alt: string
  sizes?: string
  priority?: boolean
  /** грузить сразу, без высокого приоритета (для фото, которое на телефоне попадает в первый экран) */
  eager?: boolean
  className?: string
  style?: CSSProperties
}) {
  const meta = images[name]
  return (
    <img
      src={`${BASE}images/${name}-1280.webp`}
      srcSet={`${BASE}images/${name}-640.webp 640w, ${BASE}images/${name}-1280.webp ${meta.w}w`}
      sizes={sizes}
      width={meta.w}
      height={meta.h}
      alt={alt}
      loading={priority || eager ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
      style={style}
    />
  )
}

/* ───── Появление при прокрутке ───── */

let observer: IntersectionObserver | null = null
function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          observer?.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  return observer
}

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = getObserver()
    if (!io) {
      el.classList.add('is-in')
      return
    }
    io.observe(el)
    return () => io.unobserve(el)
  }, [])
  return ref
}

export function Reveal({
  children,
  as: Tag = 'div',
  variant,
  delay = 0,
  className,
}: {
  children: ReactNode
  as?: 'div' | 'section' | 'figure' | 'li' | 'p' | 'header'
  variant?: 'clip'
  delay?: number
  className?: string
}) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <Tag
      ref={ref as never}
      data-reveal={variant ?? ''}
      className={className}
      style={delay ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}

/* ───── Заголовок вкладки ───── */

export function useTitle(title?: string) {
  const { t } = useLang()
  useEffect(() => {
    document.title = title ? `${title} — ${t('meta.suffix')}` : t('meta.title')
  }, [title, t])
}

/* ───── Демо-пометка ───── */

export function DemoNote({ k }: { k: StringKey }) {
  const { t } = useLang()
  return (
    <p className="demo-note">
      <Info size={18} aria-hidden="true" />
      <span>
        <span className="demo-badge">{t('demo.badge')}</span> {t(k)}
      </span>
    </p>
  )
}

/* ───── Избранное ───── */

export function HeartButton({ productId, withLabel = false, className = '' }: { productId: string; withLabel?: boolean; className?: string }) {
  const { has, toggle } = useFavorites()
  const { t, pick } = useLang()
  const { push } = useToast()
  const [pop, setPop] = useState(false)
  const active = has(productId)
  const p = productById.get(productId)
  if (!p) return null
  const label = active ? t('common.favRemove') : t('common.favAdd')
  return (
    <button
      type="button"
      className={`heart ${withLabel ? 'btn btn--ghost' : 'icon-btn'} ${pop ? 'is-popping' : ''} ${className}`}
      aria-pressed={active}
      aria-label={withLabel ? undefined : `${label}: ${pick(p.name)}`}
      title={withLabel ? undefined : label}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const added = toggle(productId)
        setPop(added)
        if (added) window.setTimeout(() => setPop(false), 450)
        push({ message: t(added ? 'common.favAdded' : 'common.favRemoved', { name: pick(p.name) }) })
      }}
    >
      <Heart size={20} strokeWidth={1.6} aria-hidden="true" />
      {withLabel && <span>{label}</span>}
    </button>
  )
}

/* ───── Быстрое добавление в корзину ───── */

export function useQuickAdd() {
  const { add } = useCart()
  const { push } = useToast()
  const { t, pick } = useLang()
  return (productId: string) => {
    const p = productById.get(productId)
    if (!p) return
    add(productId, defaultConfig(p), 1)
    push({ message: t('common.added', { name: pick(p.name) }), tone: 'success', action: { label: t('common.openCart'), to: '/cart' } })
  }
}

export function QuickAddButton({ productId, className = '' }: { productId: string; className?: string }) {
  const quickAdd = useQuickAdd()
  const { t, pick } = useLang()
  const [done, setDone] = useState(false)
  const p = productById.get(productId)
  if (!p) return null
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--outline quick-add ${done ? 'is-done' : ''} ${className}`}
      aria-label={t('common.addAria', { name: pick(p.name) })}
      title={t('common.add')}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        quickAdd(productId)
        setDone(true)
        window.setTimeout(() => setDone(false), 700)
      }}
    >
      <Plus size={20} strokeWidth={1.6} aria-hidden="true" />
    </button>
  )
}

/* ───── Количество ───── */

export function QtyStepper({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string }) {
  const { t } = useLang()
  return (
    <div className="stepper" role="group" aria-label={label ?? t('common.qty')}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t('common.decrease')}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t('common.increase')}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

/* ───── Плавно меняющаяся цена ───── */

export function AnimatedPrice({ value, className = '' }: { value: number; className?: string }) {
  const { price } = useLang()
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = from.current
    if (start === value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value
      setShown(value)
      return
    }
    const t0 = performance.now()
    const dur = 380
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur)
      const eased = 1 - Math.pow(1 - k, 3)
      const v = Math.round(start + (value - start) * eased)
      setShown(v)
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      from.current = value
    }
  }, [value])
  return <span className={`price ${className}`}>{price(shown)}</span>
}

/* ───── Поле формы ───── */

export function Field({
  label,
  error,
  hint,
  required,
  children,
  className = '',
}: {
  label: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
  children: (props: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string; required?: boolean }) => ReactNode
}) {
  const id = useId()
  const { t } = useLang()
  const describedBy = [hint && !error ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${className}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {required && <span className="visually-hidden"> ({t('common.required')})</span>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, required })}
      {hint && !error && (
        <span className="field__hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field__error" id={`${id}-err`}>
          <AlertCircle size={15} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  )
}
