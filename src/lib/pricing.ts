import { extras, milks, productById, type ExtraId, type Lang, type MilkId, type Product, type SizeId } from '../data/products'

export interface Config {
  size?: SizeId
  milk?: MilkId
  extras: ExtraId[]
}

export function defaultConfig(p: Product): Config {
  return {
    size: p.sizes ? (p.sizes.find((s) => s.id === 'm') ?? p.sizes[0]).id : undefined,
    milk: p.milk ? 'cow' : undefined,
    extras: [],
  }
}

/** Приводит конфигурацию к допустимой для товара (на случай устаревших данных в localStorage). */
export function sanitizeConfig(p: Product, c: Partial<Config>): Config {
  const size = p.sizes?.some((s) => s.id === c.size) ? c.size : defaultConfig(p).size
  const milk = p.milk && milks.some((m) => m.id === c.milk) ? c.milk : defaultConfig(p).milk
  const allowed = new Set(p.extras ?? [])
  const ex = Array.isArray(c.extras) ? [...new Set(c.extras.filter((e) => allowed.has(e)))].sort() : []
  return { size, milk, extras: ex }
}

export function unitPrice(p: Product, c: Config): number {
  const size = p.sizes?.find((s) => s.id === c.size)?.delta ?? 0
  const milk = p.milk ? (milks.find((m) => m.id === c.milk)?.delta ?? 0) : 0
  const ex = c.extras.reduce((sum, id) => sum + (extras.find((e) => e.id === id)?.delta ?? 0), 0)
  return p.price + size + milk + ex
}

export function minPrice(p: Product): number {
  return p.price
}

export function configKey(productId: string, c: Config): string {
  return [productId, c.size ?? '-', c.milk ?? '-', [...c.extras].sort().join('+') || '-'].join('|')
}

export function describeConfig(p: Product, c: Config, lang: Lang): string {
  const parts: string[] = []
  const size = p.sizes?.find((s) => s.id === c.size)
  if (size) parts.push(lang === 'ru' ? `${size.ml} мл` : `${size.ml} ml`)
  if (p.milk && c.milk && c.milk !== 'cow') {
    const m = milks.find((x) => x.id === c.milk)
    if (m) parts.push(m.name[lang].toLowerCase())
  }
  for (const id of c.extras) {
    const e = extras.find((x) => x.id === id)
    if (e) parts.push(e.name[lang].toLowerCase())
  }
  return parts.join(', ')
}

export function productOf(id: string): Product | undefined {
  return productById.get(id)
}
