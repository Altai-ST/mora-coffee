/** Номер Кыргызстана: +996 и 9 цифр. Принимаем ввод с пробелами, скобками, дефисами, с 0 или без кода. */
export function normalizeKgPhone(input: string): string | null {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('996')) digits = digits.slice(3)
  else if (digits.startsWith('0') && digits.length === 10) digits = digits.slice(1)
  if (digits.length !== 9) return null
  return `+996 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
}

/** Мягкая маска при вводе: оставляет +996 и группирует цифры. */
export function maskKgPhone(input: string): string {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('996')) digits = digits.slice(3)
  digits = digits.slice(0, 9)
  const groups = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean)
  return groups.length ? `+996 ${groups.join(' ')}` : input.trim() === '' ? '' : '+996 '
}

export const isName = (v: string) => v.trim().replace(/\s+/g, ' ').length >= 2 && /\p{L}/u.test(v)
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
