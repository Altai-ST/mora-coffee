import { Link } from 'react-router'
import { useLang } from '../i18n/lang'
import { useTitle } from '../components/ui'

export default function NotFound() {
  const { t } = useLang()
  useTitle(t('notFound.title'))
  return (
    <div className="notfound wrap">
      <svg className="notfound__enso" viewBox="0 0 120 120" aria-hidden="true">
        <path d="M50.6 6.8 A54 54 0 1 1 29 15.8" pathLength={1} />
      </svg>
      <h1>{t('notFound.title')}</h1>
      <p className="lead">{t('notFound.text')}</p>
      <div className="notfound__actions">
        <Link to="/" className="btn btn--primary">
          {t('notFound.home')}
        </Link>
        <Link to="/menu" className="btn btn--ghost">
          {t('hero.menu')}
        </Link>
      </div>
    </div>
  )
}
