import type { Lang } from '../data/products'
import { strings } from '../i18n/strings'

export function formatPrice(value: number, lang: Lang): string {
  const n = Math.round(value)
  if (lang === 'ru') {
    // узкий неразрывный пробел между тысячами и неразрывный перед «сом»
    return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} сом`
  }
  return `${n.toLocaleString('en-US')} som`
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function weekdayShort(d: Date, lang: Lang): string {
  return strings[lang]['date.weekdays'].split(',')[d.getDay()]
}

export function formatLongDate(d: Date, lang: Lang): string {
  const months = strings[lang]['date.months'].split(',')
  return lang === 'ru' ? `${d.getDate()} ${months[d.getMonth()]}` : `${months[d.getMonth()]} ${d.getDate()}`
}

export function shortMonth(d: Date, lang: Lang): string {
  const m = strings[lang]['date.months'].split(',')[d.getMonth()]
  return lang === 'ru' ? m.slice(0, 3) : m.slice(0, 3)
}

export function minutesToTime(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}
