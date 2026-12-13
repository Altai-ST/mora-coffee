import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import type { L, Lang } from '../data/products'
import { usePersistentState } from '../lib/storage'
import { formatPrice } from '../lib/format'
import { strings, type StringKey } from './strings'

type Vars = Record<string, string | number>

interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: StringKey, vars?: Vars) => string
  pick: (l: L) => string
  price: (n: number) => string
}

const Ctx = createContext<LangCtx | null>(null)
const isLang = (v: unknown): v is Lang => v === 'ru' || v === 'en'

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = usePersistentState<Lang>('lang', 'ru', isLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback(
    (key: StringKey, vars?: Vars) => {
      let s = strings[lang][key] ?? strings.ru[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [lang],
  )

  const value = useMemo<LangCtx>(
    () => ({ lang, setLang, t, pick: (l) => l[lang], price: (n) => formatPrice(n, lang) }),
    [lang, setLang, t],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang вне LangProvider')
  return v
}
