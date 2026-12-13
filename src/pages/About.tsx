import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { images } from '../data/images'
import { useLang } from '../i18n/lang'
import { Photo, Reveal, useTitle } from '../components/ui'

export default function About() {
  const { t } = useLang()
  useTitle(t('about.title'))
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const origins = [
    ['about.o1', 'about.o1p', 'about.o1t'],
    ['about.o2', 'about.o2p', 'about.o2t'],
    ['about.o3', 'about.o3p', 'about.o3t'],
  ] as const
  const authors = [...new Map(Object.values(images).map((m) => [m.username, m])).values()].sort((a, b) => a.author.localeCompare(b.author))

  return (
    <div className="about-page">
      <header className="page-head wrap">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            物語
          </span>
          <div>
            <h1>{t('about.title')}</h1>
            <p className="lead about-lead">{t('about.lead')}</p>
          </div>
        </div>
      </header>

      <div className="wrap">
        <Reveal variant="clip" className="about-wide">
          <Photo name="interior-window" alt={t('about.imgWindow')} sizes="100vw" priority />
        </Reveal>
      </div>

      <section className="wrap grid12 about-block" aria-labelledby="about-name">
        <div className="about-block__title">
          <Reveal>
            <h2 id="about-name">{t('about.nameTitle')}</h2>
          </Reveal>
        </div>
        <div className="about-block__text">
          <Reveal delay={0.1}>
            <p className="about-big">{t('about.name')}</p>
          </Reveal>
        </div>
      </section>

      <section className="wrap grid12 about-block" aria-labelledby="about-beans">
        <Reveal variant="clip" className="about-img about-img--left">
          <Photo name="beans-bowl" alt={t('about.imgBeans')} sizes="(min-width: 900px) 34vw, 100vw" />
        </Reveal>
        <div className="about-block__side">
          <Reveal>
            <h2 id="about-beans">{t('about.beansTitle')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('about.beans')}</p>
          </Reveal>
          <div className="table-wrap">
            <table className="origins">
              <thead>
                <tr>
                  <th scope="col">{t('about.origin')}</th>
                  <th scope="col">{t('about.process')}</th>
                  <th scope="col">{t('about.taste')}</th>
                </tr>
              </thead>
              <tbody>
                {origins.map(([o, p, tt]) => (
                  <tr key={o}>
                    <th scope="row">{t(o)}</th>
                    <td>{t(p)}</td>
                    <td>{t(tt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wrap grid12 about-block about-block--tea" aria-labelledby="about-tea">
        <div className="about-block__side about-block__side--left">
          <Reveal>
            <h2 id="about-tea">{t('about.teaTitle')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{t('about.tea')}</p>
          </Reveal>
        </div>
        <div className="about-duo">
          <Reveal variant="clip" className="about-duo__a">
            <Photo name="matcha-sift" alt={t('about.imgMatcha')} sizes="(min-width: 900px) 24vw, 50vw" />
          </Reveal>
          <Reveal variant="clip" className="about-duo__b" delay={0.15}>
            <Photo name="barista-tamp" alt={t('about.imgTamp')} sizes="(min-width: 900px) 30vw, 50vw" />
          </Reveal>
        </div>
      </section>

      <section className="wrap grid12 about-block" aria-labelledby="about-values">
        <div className="about-block__title">
          <Reveal>
            <h2 id="about-values">{t('about.valuesTitle')}</h2>
          </Reveal>
        </div>
        <ul className="values">
          {(['about.v1', 'about.v2', 'about.v3'] as const).map((k, i) => (
            <Reveal as="li" key={k} delay={i * 0.08}>
              {t(k)}
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="wrap about-credits" id="photo-credits" aria-labelledby="credits-title">
        <h2 id="credits-title">{t('about.creditsTitle')}</h2>
        <p className="muted">{t('about.credits')}</p>
        <ul>
          {authors.map((a) => (
            <li key={a.username}>
              <a href={`https://unsplash.com/@${a.username}?utm_source=mora_demo&utm_medium=referral`} target="_blank" rel="noopener noreferrer">
                {a.author}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
