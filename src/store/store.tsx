import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Context, type ReactNode } from 'react'
import { isDrink, productById } from '../data/products'
import { configKey, sanitizeConfig, unitPrice, type Config } from '../lib/pricing'
import { isArray, isObject, usePersistentState } from '../lib/storage'
import { toISODate } from '../lib/format'

/* ───────────── Уведомления ───────────── */

export interface Toast {
  id: number
  message: string
  tone?: 'default' | 'success'
  action?: { label: string; to?: string; onClick?: () => void }
}

interface ToastCtx {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
}
const ToastContext = createContext<ToastCtx | null>(null)

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)
  const timers = useRef(new Map<number, number>())

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
  }, [])

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = ++seq.current
      setToasts((list) => [...list.slice(-2), { ...t, id }])
      timers.current.set(id, window.setTimeout(() => dismiss(id), t.action ? 6000 : 4000))
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss])
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/* ───────────── Корзина ───────────── */

export interface CartLine {
  key: string
  productId: string
  config: Config
  qty: number
}

interface CartCtx {
  lines: CartLine[]
  count: number
  subtotal: number
  drinkCount: number
  add: (productId: string, config: Config, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => CartLine | undefined
  restore: (line: CartLine, index: number) => void
  clear: () => void
  useReward: boolean
  setUseReward: (v: boolean) => void
  discount: number
  total: number
}
const CartContext = createContext<CartCtx | null>(null)

const MAX_QTY = 20

function sanitizeLines(raw: unknown[]): CartLine[] {
  const out = new Map<string, CartLine>()
  for (const item of raw) {
    if (!isObject(item) || typeof item.productId !== 'string') continue
    const p = productById.get(item.productId)
    if (!p) continue
    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(item.qty) || 1)))
    const config = sanitizeConfig(p, isObject(item.config) ? (item.config as Partial<Config>) : {})
    const key = configKey(p.id, config)
    const prev = out.get(key)
    out.set(key, { key, productId: p.id, config, qty: Math.min(MAX_QTY, (prev?.qty ?? 0) + qty) })
  }
  return [...out.values()]
}

function CartProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = usePersistentState<unknown[]>('cart', [], isArray)
  const lines = useMemo(() => sanitizeLines(raw), [raw])
  const [useReward, setUseReward] = useState(false)
  const { rewards } = useLoyalty()

  const update = useCallback((fn: (lines: CartLine[]) => CartLine[]) => setRaw((r) => fn(sanitizeLines(r))), [setRaw])

  const add = useCallback(
    (productId: string, config: Config, qty = 1) =>
      update((ls) => {
        const p = productById.get(productId)
        if (!p) return ls
        const c = sanitizeConfig(p, config)
        const key = configKey(productId, c)
        const existing = ls.find((l) => l.key === key)
        if (existing) return ls.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        return [...ls, { key, productId, config: c, qty: Math.min(MAX_QTY, qty) }]
      }),
    [update],
  )

  const setQty = useCallback(
    (key: string, qty: number) =>
      update((ls) => ls.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : l))),
    [update],
  )

  const linesRef = useRef(lines)
  linesRef.current = lines
  const remove = useCallback(
    (key: string) => {
      const removed = linesRef.current.find((l) => l.key === key)
      update((ls) => ls.filter((l) => l.key !== key))
      return removed
    },
    [update],
  )
  const restore = useCallback(
    (line: CartLine, index: number) =>
      update((ls) => {
        if (ls.some((l) => l.key === line.key)) return ls
        const next = [...ls]
        next.splice(Math.min(index, next.length), 0, line)
        return next
      }),
    [update],
  )
  const clear = useCallback(() => setRaw([]), [setRaw])

  const value = useMemo<CartCtx>(() => {
    let subtotal = 0
    let count = 0
    let drinkCount = 0
    let priciestDrink = 0
    for (const l of lines) {
      const p = productById.get(l.productId)!
      const unit = unitPrice(p, l.config)
      subtotal += unit * l.qty
      count += l.qty
      if (isDrink(p)) {
        drinkCount += l.qty
        priciestDrink = Math.max(priciestDrink, unit)
      }
    }
    const rewardActive = useReward && rewards > 0 && drinkCount > 0
    const discount = rewardActive ? Math.min(400, priciestDrink) : 0
    return {
      lines, count, subtotal, drinkCount, add, setQty, remove, restore, clear,
      useReward: rewardActive, setUseReward, discount, total: subtotal - discount,
    }
  }, [lines, add, setQty, remove, restore, clear, useReward, rewards])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/* ───────────── Избранное ───────────── */

interface FavCtx {
  ids: string[]
  has: (id: string) => boolean
  toggle: (id: string) => boolean
}
const FavContext = createContext<FavCtx | null>(null)
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

function FavoritesProvider({ children }: { children: ReactNode }) {
  const [stored, setIds] = usePersistentState<string[]>('favorites', [], isStringArray)
  const ids = useMemo(() => stored.filter((id) => productById.has(id)), [stored])
  const idsRef = useRef(ids)
  idsRef.current = ids
  const toggle = useCallback(
    (id: string) => {
      const willAdd = !idsRef.current.includes(id)
      setIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
      return willAdd
    },
    [setIds],
  )
  const value = useMemo(() => ({ ids, has: (id: string) => ids.includes(id), toggle }), [ids, toggle])
  return <FavContext.Provider value={value}>{children}</FavContext.Provider>
}

/* ───────────── Карта гостя и заказы ───────────── */

export const CARD_SIZE = 8

export interface OrderRecord {
  id: string
  createdAt: string
  mode: 'pickup' | 'delivery'
  total: number
  stamps: number
  items: { name: string; qty: number; price: number; options: string }[]
}

interface Loyalty {
  stamps: number
  total: number
  rewards: number
}
interface LoyaltyCtx extends Loyalty {
  addStamps: (n: number) => void
  claim: () => boolean
  spendReward: () => void
  reset: () => void
  orders: OrderRecord[]
  addOrder: (o: OrderRecord) => void
}
const LoyaltyContext = createContext<LoyaltyCtx | null>(null)
const isLoyalty = (v: unknown): v is Loyalty =>
  isObject(v) && [v.stamps, v.total, v.rewards].every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
const isOrders = (v: unknown): v is OrderRecord[] => Array.isArray(v) && v.every((o) => isObject(o) && typeof o.id === 'string')

function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [card, setCard] = usePersistentState<Loyalty>('loyalty', { stamps: 0, total: 0, rewards: 0 }, isLoyalty)
  const [orders, setOrders] = usePersistentState<OrderRecord[]>('orders', [], isOrders)
  const cardRef = useRef(card)
  cardRef.current = card

  const value = useMemo<LoyaltyCtx>(
    () => ({
      ...card,
      orders,
      addStamps: (n) => setCard((c) => ({ ...c, stamps: c.stamps + n, total: c.total + n })),
      claim: () => {
        if (cardRef.current.stamps < CARD_SIZE) return false
        setCard((c) => (c.stamps < CARD_SIZE ? c : { ...c, stamps: c.stamps - CARD_SIZE, rewards: c.rewards + 1 }))
        return true
      },
      spendReward: () => setCard((c) => ({ ...c, rewards: Math.max(0, c.rewards - 1) })),
      reset: () => setCard({ stamps: 0, total: 0, rewards: 0 }),
      addOrder: (o) => setOrders((list) => [o, ...list].slice(0, 20)),
    }),
    [card, orders, setCard, setOrders],
  )
  return <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>
}

/* ───────────── Брони ───────────── */

export type Zone = 'window' | 'bar' | 'table'
export interface Reservation {
  id: string
  date: string
  time: string
  guests: number
  zone: Zone
  name: string
  phone: string
  comment: string
  createdAt: string
}
interface ResCtx {
  reservations: Reservation[]
  add: (r: Reservation) => void
  cancel: (id: string) => void
}
const ResContext = createContext<ResCtx | null>(null)
const isReservations = (v: unknown): v is Reservation[] =>
  Array.isArray(v) && v.every((r) => isObject(r) && typeof r.id === 'string' && typeof r.date === 'string' && typeof r.time === 'string')

function ReservationsProvider({ children }: { children: ReactNode }) {
  const [list, setList] = usePersistentState<Reservation[]>('reservations', [], isReservations)
  // прошедшие брони не показываем
  const [today] = useState(() => toISODate(new Date()))
  const reservations = useMemo(
    () => list.filter((r) => r.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [list, today],
  )
  const value = useMemo<ResCtx>(
    () => ({
      reservations,
      add: (r) => setList((l) => [...l, r]),
      cancel: (id) => setList((l) => l.filter((r) => r.id !== id)),
    }),
    [reservations, setList],
  )
  return <ResContext.Provider value={value}>{children}</ResContext.Provider>
}

/* ───────────── Подключение ───────────── */

export function StoreProvider({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <LoyaltyProvider>
        <CartProvider>
          <FavoritesProvider>
            <ReservationsProvider>{children}</ReservationsProvider>
          </FavoritesProvider>
        </CartProvider>
      </LoyaltyProvider>
    </ToastProvider>
  )
}

function use<T>(ctx: Context<T | null>, name: string): T {
  const v = useContext(ctx)
  if (!v) throw new Error(`${name} вне StoreProvider`)
  return v
}
export const useToast = () => use(ToastContext, 'useToast')
export const useCart = () => use(CartContext, 'useCart')
export const useFavorites = () => use(FavContext, 'useFavorites')
export const useLoyalty = () => use(LoyaltyContext, 'useLoyalty')
export const useReservations = () => use(ResContext, 'useReservations')

/** Следит, доступно ли localStorage (приватный режим и т.п.). */
export function useStorageAvailable() {
  const [ok, setOk] = useState(true)
  useEffect(() => {
    try {
      const k = 'mora:probe'
      window.localStorage.setItem(k, '1')
      window.localStorage.removeItem(k)
    } catch {
      setOk(false)
    }
  }, [])
  return ok
}
