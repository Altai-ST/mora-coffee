import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { categories, products, seasonal } from '../data/products'
import { useLang } from '../i18n/lang'
import { LoyaltyCard } from '../components/LoyaltyCard'
import { Photo, QuickAddButton, Reveal, useTitle } from '../components/ui'

type Tone = 'light' | 'dark' | 'kinari'

/** Плавная смена фона страницы, когда секция пересекает середину экрана. */
function useSectionTone() {
  const root = useRef<HTMLDivElement>(null)
  const [tone, setTone] = useState<Tone>('light')
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setTone(((e.target as HTMLElement).dataset.tone as Tone) ?? 'light')
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    el.querySelectorAll('[data-tone]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return { root, tone }
}

function Hero() {
  const { t, price } = useLang()
  return (
    <section className="hero" data-tone="light" aria-labelledby="hero-title">
      <div className="wrap">
        <h1 id="hero-title" className="hero__mark">
          <span className="visually-hidden">MŌRA Coffee</span>
          <span className="hero__letters" aria-hidden="true">
            <span className="hero__l" style={{ '--i': 0 } as CSSProperties}>
              <span>M</span>
            </span>
            <span className="hero__o">
              <svg className="hero__macron" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M3 6 C 30 3.5, 70 3.5, 97 5" pathLength={1} />
              </svg>
              <span className="hero__cup">
                <Photo name="hero-cup" alt="" priority sizes="(min-width: 900px) 24vw, 22vw" />
              </span>
              <svg className="hero__enso" viewBox="0 0 120 120">
                <path className="enso-main" d="M50.6 6.8 A54 54 0 1 1 29 15.8" pathLength={1} />
                <path className="enso-dry" d="M58 4.2 A56 56 0 1 1 22.5 18.5" pathLength={1} />
              </svg>
            </span>
            <span className="hero__l" style={{ '--i': 1 } as CSSProperties}>
              <span>R</span>
            </span>
            <span className="hero__l" style={{ '--i': 2 } as CSSProperties}>
              <span>A</span>
            </span>
          </span>
        </h1>

        <div className="hero__grid">
          <div className="hero__body">
            <p className="hero__lead">{t('hero.lead')}</p>
            <p className="hero__text">{t('hero.text')}</p>
            <div className="hero__actions">
              <Link to="/menu" className="btn btn--primary">
                {t('hero.menu')}
              </Link>
              <Link to="/reserve" className="btn btn--ghost">
                {t('hero.reserve')}
              </Link>
            </div>
          </div>
          <aside className="hero__aside">
            <span className="kanji hero__kanji" aria-hidden="true">
              間
            </span>
            <div>
              <p className="hero__caption">
                {t('hero.caption')} <span className="price">{price(280)}</span>
              </p>
              <p className="hero__meta">
                <span>{t('hero.address')}</span>
                <span>{t('hero.hours')}</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function Ma() {
  const { t } = useLang()
  const facts = [
    ['ma.f1t', 'ma.f1'],
    ['ma.f2t', 'ma.f2'],
    ['ma.f3t', 'ma.f3'],
  ] as const
  return (
    <section className="ma" data-tone="light" aria-labelledby="ma-title">
      <div className="wrap grid12">
        <Reveal variant="clip" className="ma__img">
          <Photo name="interior-counter" alt={t('ma.imgAlt')} sizes="(min-width: 900px) 42vw, 82vw" eager />
        </Reveal>
        <div className="ma__text">
          <span className="kanji ma__kanji" aria-hidden="true">
            間
          </span>
          <Reveal>
            <h2 id="ma-title">{t('ma.title')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('ma.p1')}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="muted">{t('ma.p2')}</p>
          </Reveal>
          <dl className="ma__facts">
            {facts.map(([title, text], i) => (
              <Reveal key={title} delay={0.1 * i}>
                <dt>{t(title)}</dt>
                <dd>{t(text)}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Season() {
  const { t, pick, price } = useLang()
  return (
    <section className="season on-dark" data-tone="dark" aria-labelledby="season-title">
      <div className="wrap">
        <header className="season__head">
          <span className="kanji season__kanji" aria-hidden="true">
            季節
          </span>
          <div>
            <Reveal>
              <h2 id="season-title">{t('season.title')}</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="season__text">{t('season.text')}</p>
            </Reveal>
          </div>
          <p className="season__until">{t('season.until')}</p>
        </header>

        <div className="season__grid">
          {seasonal.map((p, i) => (
            <article key={p.id} className={`season__item season__item--${i}`}>
              <Link to={`/menu/${p.id}`} className="season__media" tabIndex={-1} aria-hidden="true">
                <Reveal variant="clip">
                  <Photo name={p.image} alt="" sizes={i === 0 ? '(min-width: 900px) 46vw, 100vw' : '(min-width: 900px) 32vw, 80vw'} />
                </Reveal>
              </Link>
              <div className="season__info">
                <div>
                  <h3>
                    <Link to={`/menu/${p.id}`}>{pick(p.name)}</Link>
                  </h3>
                  <p className="season__short">{pick(p.short)}</p>
                </div>
                <div className="season__buy">
                  <span className="price">{t('common.from', { price: price(p.price) })}</span>
                  <QuickAddButton productId={p.id} className="icon-btn--light" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Ritual() {
  const { t } = useLang()
  const steps = [
    ['ritual.s1t', 'ritual.s1'],
    ['ritual.s2t', 'ritual.s2'],
    ['ritual.s3t', 'ritual.s3'],
    ['ritual.s4t', 'ritual.s4'],
  ] as const
  return (
    <section className="ritual" data-tone="kinari" aria-labelledby="ritual-title">
      <div className="wrap grid12">
        <div className="ritual__media">
          <Reveal variant="clip" className="ritual__img">
            <Photo name="bloom" alt={t('ritual.imgAlt')} sizes="(min-width: 900px) 36vw, 100vw" />
          </Reveal>
        </div>
        <div className="ritual__body">
          <span className="kanji kanji--inline ritual__kanji" aria-hidden="true">
            儀式
          </span>
          <Reveal>
            <h2 id="ritual-title">{t('ritual.title')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('ritual.text')}</p>
          </Reveal>
          <ol className="ritual__steps">
            {steps.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={0.05 * i}>
                <span className="ritual__num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{t(title)}</h3>
                  <p>{t(text)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Link to="/menu/v60" className="btn btn--primary">
            {t('ritual.order')}
          </Link>
        </div>
      </div>
    </section>
  )
}

function Excerpt() {
  const { t, pick, price } = useLang()
  const picks = ['flat-white', 'cappuccino', 'v60', 'matcha-latte', 'cheesecake', 'katsu-sando'].map(
    (id) => products.find((p) => p.id === id)!,
  )
  const [active, setActive] = useState(picks[0].id)
  const activeProduct = picks.find((p) => p.id === active)!
  return (
    <section className="excerpt" data-tone="light" aria-labelledby="excerpt-title">
      <div className="wrap grid12">
        <div className="excerpt__aside">
          <span className="kanji kanji--inline excerpt__kanji" aria-hidden="true">
            献立
          </span>
          <Reveal>
            <h2 id="excerpt-title">{t('excerpt.title')}</h2>
          </Reveal>
          <div className="excerpt__preview" aria-hidden="true">
            <Photo key={active} name={activeProduct.image} alt="" sizes="30vw" className="excerpt__preview-img" />
          </div>
          <Link to="/menu" className="link">
            {t('excerpt.all')}
          </Link>
        </div>
        <ul className="excerpt__list">
          {picks.map((p) => {
            const cat = categories.find((c) => c.id === p.category)!
            return (
              <li key={p.id} onMouseEnter={() => setActive(p.id)} onFocus={() => setActive(p.id)}>
                <Link to={`/menu/${p.id}`} className="excerpt__row">
                  <span className="excerpt__name">{pick(p.name)}</span>
                  <span className="excerpt__dots" aria-hidden="true" />
                  <span className="price">{p.sizes ? t('common.from', { price: price(p.price) }) : price(p.price)}</span>
                  <span className="excerpt__desc">
                    {pick(cat.name)}. {pick(p.short)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Loyalty() {
  const { t } = useLang()
  return (
    <section className="loyalty-sec" data-tone="light" aria-labelledby="loyalty-title">
      <div className="wrap grid12">
        <div className="loyalty-sec__text">
          <Reveal>
            <h2 id="loyalty-title">{t('loyalty.title')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('loyalty.text')}</p>
          </Reveal>
        </div>
        <div className="loyalty-sec__card">
          <LoyaltyCard />
        </div>
      </div>
    </section>
  )
}

function Visit() {
  const { t } = useLang()
  return (
    <section className="visit" data-tone="kinari" aria-labelledby="visit-title">
      <div className="wrap grid12">
        <Reveal variant="clip" className="visit__img">
          <Photo name="interior-table" alt={t('visit.imgAlt')} sizes="(min-width: 900px) 50vw, 100vw" />
        </Reveal>
        <div className="visit__body">
          <span className="kanji kanji--inline visit__kanji" aria-hidden="true">
            訪問
          </span>
          <Reveal>
            <h2 id="visit-title">{t('visit.title')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('visit.text')}</p>
          </Reveal>
          <dl className="visit__dl">
            <div>
              <dt>{t('visit.address')}</dt>
              <dd>{t('visit.addressValue')}</dd>
            </div>
            <div>
              <dt>{t('visit.hours')}</dt>
              <dd>{t('visit.hoursValue')}</dd>
            </div>
          </dl>
          <div className="visit__actions">
            <Link to="/reserve" className="btn btn--primary">
              {t('visit.reserve')}
            </Link>
            <Link to="/contacts" className="btn btn--ghost">
              {t('visit.contacts')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  useTitle()
  const { root, tone } = useSectionTone()
  return (
    <div ref={root} className="home" data-page-tone={tone}>
      <Hero />
      <Ma />
      <Season />
      <Ritual />
      <Excerpt />
      <Loyalty />
      <Visit />
    </div>
  )
}
