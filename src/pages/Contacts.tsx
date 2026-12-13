import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useLang } from '../i18n/lang'
import { isEmail, isName } from '../lib/validation'
import { useToast } from '../store/store'
import { DemoNote, Field, useTitle } from '../components/ui'

function MapSketch() {
  const { t } = useLang()
  return (
    <figure className="map">
      <svg viewBox="0 0 600 420" role="img" aria-label={t('contacts.map')}>
        <rect width="600" height="420" className="map__bg" />
        {/* кварталы */}
        <g className="map__blocks">
          <rect x="24" y="24" width="150" height="120" />
          <rect x="204" y="24" width="190" height="120" />
          <rect x="424" y="24" width="152" height="120" />
          <rect x="24" y="214" width="150" height="182" />
          <rect x="204" y="214" width="110" height="182" />
          <rect x="344" y="214" width="232" height="182" />
        </g>
        {/* улицы */}
        <g className="map__streets">
          <path d="M0 179 H600" />
          <path d="M189 0 V420" />
          <path d="M409 0 V160" />
          <path d="M329 200 V420" />
        </g>
        <path className="map__park" d="M424 24 h152 v120 h-152z" />
        <text x="300" y="172" className="map__label" textAnchor="middle">
          {t('contacts.street1')}
        </text>
        <text x="180" y="300" className="map__label" transform="rotate(-90 180 300)" textAnchor="middle">
          {t('contacts.street3')}
        </text>
        <text x="500" y="90" className="map__label map__label--muted" textAnchor="middle">
          {t('contacts.philharmonic')}
        </text>
        <text x="100" y="90" className="map__label map__label--muted" textAnchor="middle">
          {t('contacts.tsum')}
        </text>
        <g className="map__pin" transform="translate(258 214)">
          <circle r="22" className="map__pulse" />
          <circle r="9" />
        </g>
        <text x="258" y="262" className="map__label map__label--pin" textAnchor="middle">
          MŌRA
        </text>
      </svg>
    </figure>
  )
}

export default function Contacts() {
  const { t } = useLang()
  useTitle(t('contacts.title'))
  const { push } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'message', string>>>({})
  const [sent, setSent] = useState(false)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!isName(name)) errs.name = t('checkout.err.name')
    if (!isEmail(email)) errs.email = t('contacts.err.email')
    if (message.trim().length < 10) errs.message = t('contacts.err.message')
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0]
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
      return
    }
    setSent(true)
    setName('')
    setEmail('')
    setMessage('')
    push({ message: t('contacts.sent'), tone: 'success' })
  }

  return (
    <div className="contacts-page wrap">
      <header className="page-head">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            連絡
          </span>
          <div>
            <h1>{t('contacts.title')}</h1>
            <p className="lead">{t('contacts.lead')}</p>
          </div>
        </div>
      </header>

      <div className="contacts-grid">
        <div className="contacts-info">
          <dl className="cinfo">
            <div>
              <dt>
                <MapPin size={18} aria-hidden="true" /> {t('contacts.address')}
              </dt>
              <dd>
                <strong>{t('contacts.addressValue')}</strong>
                <span className="muted">{t('contacts.how')}</span>
              </dd>
            </div>
            <div>
              <dt>
                <Clock size={18} aria-hidden="true" /> {t('contacts.hours')}
              </dt>
              <dd>
                <span className="cinfo__row">
                  <span>{t('contacts.weekdays')}</span> <span>8:00–22:00</span>
                </span>
                <span className="cinfo__row">
                  <span>{t('contacts.weekend')}</span> <span>9:00–22:00</span>
                </span>
                <span className="cinfo__row muted">
                  <span>{t('contacts.kitchen')}</span> <span>{t('contacts.kitchenValue')}</span>
                </span>
              </dd>
            </div>
            <div>
              <dt>
                <Phone size={18} aria-hidden="true" /> {t('contacts.phone')}
              </dt>
              <dd>
                <a href="tel:+996312000000">+996 312 00 00 00</a>
              </dd>
            </div>
            <div>
              <dt>
                <Mail size={18} aria-hidden="true" /> {t('contacts.email')}
              </dt>
              <dd>
                <a href="mailto:hello@mora.example">hello@mora.example</a>
              </dd>
            </div>
          </dl>
          <p className="muted cinfo__fake">{t('contacts.fake')}</p>
          <Link to="/reserve" className="btn btn--primary">
            {t('visit.reserve')}
          </Link>
        </div>
        <MapSketch />
      </div>

      <section className="contact-form" aria-labelledby="cf-title">
        <h2 id="cf-title">{t('contacts.formTitle')}</h2>
        <DemoNote k="demo.contact" />
        {sent && (
          <p className="form-ok" role="status">
            {t('contacts.sent')}
          </p>
        )}
        <form onSubmit={onSubmit} noValidate className="fs__grid">
          <Field label={t('contacts.name')} error={errors.name} required>
            {(props) => <input {...props} data-field="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />}
          </Field>
          <Field label={t('contacts.emailField')} error={errors.email} required>
            {(props) => (
              <input {...props} data-field="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            )}
          </Field>
          <Field label={t('contacts.message')} error={errors.message} required className="fs__wide">
            {(props) => <textarea {...props} data-field="message" className="textarea" maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />}
          </Field>
          <div className="fs__wide">
            <button type="submit" className="btn btn--primary">
              {t('contacts.send')}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
