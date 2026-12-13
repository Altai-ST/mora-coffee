import { useEffect, useRef, useState, ViewTransition } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Check, Heart, Menu as MenuIcon, ShoppingBag, X } from 'lucide-react'
import { useLang } from '../i18n/lang'
import { useCart, useFavorites, useStorageAvailable, useToast } from '../store/store'
import type { StringKey } from '../i18n/strings'

const NAV: { to: string; key: StringKey }[] = [
  { to: '/menu', key: 'nav.menu' },
  { to: '/reserve', key: 'nav.reserve' },
  { to: '/about', key: 'nav.about' },
  { to: '/contacts', key: 'nav.contacts' },
]

function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLang()
  return (
    <button
      type="button"
      className={`lang-btn ${className}`}
      onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
      aria-label={t('lang.switch')}
      title={t('lang.switch')}
    >
      <span lang={lang === 'ru' ? 'en' : 'ru'}>{t('lang.short')}</span>
    </button>
  )
}

function useBump(value: number) {
  const [bump, setBump] = useState(false)
  const prev = useRef(value)
  useEffect(() => {
    if (value > prev.current) {
      setBump(true)
      const id = window.setTimeout(() => setBump(false), 500)
      prev.current = value
      return () => window.clearTimeout(id)
    }
    prev.current = value
  }, [value])
  return bump
}

function Header() {
  const { t } = useLang()
  const { count } = useCart()
  const { ids } = useFavorites()
  const bump = useBump(count)
  const [scrolled, setScrolled] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const burger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // закрываем мобильное меню при переходе на другую страницу
  useEffect(() => {
    dialog.current?.close()
  }, [location.pathname, location.search])

  const openNav = () => {
    dialog.current?.showModal()
    setOpen(true)
  }

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wrap site-header__in">
          <Link to="/" className="wordmark" aria-label={`MŌRA Coffee — ${t('nav.home')}`}>
            MŌRA
          </Link>
          <nav className="site-nav" aria-label={t('nav.main')}>
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="site-nav__link">
                {t(n.key)}
              </NavLink>
            ))}
          </nav>
          <div className="site-header__tools">
            <LangToggle className="hide-sm" />
            <Link to="/menu?f=fav" className="icon-btn badge-host" aria-label={t('fav.aria', { n: ids.length })}>
              <Heart size={20} strokeWidth={1.6} aria-hidden="true" />
              {ids.length > 0 && <span className="badge" aria-hidden="true">{ids.length}</span>}
            </Link>
            <Link to="/cart" className={`icon-btn badge-host ${bump ? 'is-bumping' : ''}`} aria-label={t('cart.aria', { n: count })}>
              <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />
              {count > 0 && <span className="badge" aria-hidden="true">{count}</span>}
            </Link>
            <button
              ref={burger}
              type="button"
              className="icon-btn burger"
              aria-label={t('nav.open')}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={openNav}
            >
              <MenuIcon size={22} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        id="mobile-nav"
        ref={dialog}
        className="mnav"
        aria-label={t('nav.main')}
        onClose={() => {
          setOpen(false)
          burger.current?.focus()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="mnav__in">
          <div className="mnav__top">
            <span className="wordmark" aria-hidden="true">
              MŌRA
            </span>
            <button type="button" className="icon-btn" onClick={() => dialog.current?.close()} aria-label={t('nav.close')} autoFocus>
              <X size={24} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
          <nav
            className="mnav__links"
            aria-label={t('nav.main')}
            onClick={(e) => {
              // закрываем сразу по нажатию, не дожидаясь загрузки страницы
              if ((e.target as HTMLElement).closest('a')) dialog.current?.close()
            }}
          >
            <NavLink to="/" end>
              {t('nav.home')}
            </NavLink>
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to}>
                {t(n.key)}
              </NavLink>
            ))}
            <NavLink to="/cart">{t('nav.cart')}</NavLink>
          </nav>
          <div className="mnav__foot">
            <LangToggle className="lang-btn--wide" />
            <p>
              {t('visit.addressValue')}
              <br />
              {t('visit.hoursValue')}
            </p>
          </div>
        </div>
      </dialog>
    </>
  )
}

function Footer() {
  const { t } = useLang()
  return (
    <footer className="site-footer on-dark">
      <div className="wrap">
        <div className="site-footer__mark" aria-hidden="true">
          MŌRA
        </div>
        <div className="site-footer__grid">
          <p className="site-footer__tag">{t('footer.tagline')}</p>
          <div>
            <h2 className="site-footer__h">{t('footer.nav')}</h2>
            <ul className="site-footer__list">
              <li><Link to="/menu">{t('nav.menu')}</Link></li>
              <li><Link to="/reserve">{t('nav.reserve')}</Link></li>
              <li><Link to="/about">{t('nav.about')}</Link></li>
              <li><Link to="/contacts">{t('nav.contacts')}</Link></li>
              <li><Link to="/cart">{t('nav.cart')}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="site-footer__h">{t('footer.visit')}</h2>
            <p>
              {t('visit.addressValue')}
              <br />
              {t('visit.hoursValue')}
            </p>
          </div>
        </div>
        <div className="site-footer__base">
          <p>{t('demo.site')}</p>
          <p>
            {t('footer.made')}. <Link to="/about#photo-credits">{t('footer.photos')}</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

function Toasts() {
  const { toasts, dismiss } = useToast()
  const { t } = useLang()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone ?? 'default'}`}>
          {toast.tone === 'success' && <Check size={18} aria-hidden="true" className="toast__icon" />}
          <span className="toast__msg">{toast.message}</span>
          {toast.action &&
            (toast.action.to ? (
              <Link className="toast__action" to={toast.action.to} onClick={() => dismiss(toast.id)}>
                {toast.action.label}
              </Link>
            ) : (
              <button
                type="button"
                className="toast__action"
                onClick={() => {
                  toast.action?.onClick?.()
                  dismiss(toast.id)
                }}
              >
                {toast.action.label}
              </button>
            ))}
          <button type="button" className="toast__close" onClick={() => dismiss(toast.id)} aria-label={t('common.close')}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}

export function Layout() {
  const { t } = useLang()
  const storageOk = useStorageAvailable()
  return (
    <>
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>
      <Header />
      {!storageOk && <p className="storage-warning">{t('error.storage')}</p>}
      <ViewTransition default="page">
        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
      </ViewTransition>
      <Footer />
      <Toasts />
      <ScrollRestoration />
    </>
  )
}
