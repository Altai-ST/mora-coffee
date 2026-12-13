import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, CalendarCheck } from 'lucide-react'
import { useLang } from '../i18n/lang'
import { formatLongDate, fromISODate, minutesToTime, shortMonth, toISODate, weekdayShort } from '../lib/format'
import { isName, maskKgPhone, normalizeKgPhone } from '../lib/validation'
import { useReservations, useToast, type Reservation, type Zone } from '../store/store'
import { DemoNote, Field, Photo, QtyStepper, Reveal, useTitle } from '../components/ui'
import type { StringKey } from '../i18n/strings'

const ZONES: { id: Zone; cap: number; name: StringKey; note: StringKey }[] = [
  { id: 'window', cap: 4, name: 'reserve.zone.window', note: 'reserve.zone.windowNote' },
  { id: 'bar', cap: 2, name: 'reserve.zone.bar', note: 'reserve.zone.barNote' },
  { id: 'table', cap: 8, name: 'reserve.zone.table', note: 'reserve.zone.tableNote' },
]
const SLOTS = Array.from({ length: 27 }, (_, i) => minutesToTime(8 * 60 + i * 30)) // 08:00–21:00

/** Детерминированная «занятость» для демо: одна и та же дата всегда выглядит одинаково. */
function isTaken(date: string, time: string) {
  let h = 2166136261
  for (const ch of date + time) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return (h >>> 0) % 100 < 26
}

export default function Reserve() {
  const { t, lang } = useLang()
  useTitle(t('reserve.title'))
  const { reservations, add, cancel } = useReservations()
  const { push } = useToast()

  const days = useMemo(() => {
    const base = new Date()
    return Array.from({ length: 14 }, (_, i) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + i))
  }, [])
  const [date, setDate] = useState(() => toISODate(days[0]))
  const [time, setTime] = useState('')
  const [guests, setGuests] = useState(2)
  const [zone, setZone] = useState<Zone>('window')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<Partial<Record<'time' | 'name' | 'phone', string>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [justBooked, setJustBooked] = useState<Reservation | null>(null)
  const alertRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  const slotState = useMemo(() => {
    const now = new Date()
    const isToday = date === toISODate(now)
    const nowMin = now.getHours() * 60 + now.getMinutes() + 30
    return SLOTS.map((s) => {
      const [h, m] = s.split(':').map(Number)
      const past = isToday && h * 60 + m < nowMin
      const mine = reservations.some((r) => r.date === date && r.time === s)
      return { time: s, disabled: past || mine || isTaken(date, s) }
    })
  }, [date, reservations])
  const anyFree = slotState.some((s) => !s.disabled)

  // если выбранное время стало недоступно (смена даты), сбрасываем
  useEffect(() => {
    if (time && slotState.find((s) => s.time === time)?.disabled) setTime('')
  }, [slotState, time])

  // подбираем зону по количеству гостей
  useEffect(() => {
    const current = ZONES.find((z) => z.id === zone)!
    if (guests > current.cap) setZone(ZONES.find((z) => z.cap >= guests)!.id)
  }, [guests, zone])

  const validate = () => {
    const e: typeof errors = {}
    if (!time) e.time = t('reserve.err.time')
    if (!isName(name)) e.name = t('checkout.err.name')
    if (!normalizeKgPhone(phone)) e.phone = t('checkout.err.phone')
    return e
  }
  useEffect(() => {
    if (submitted) setErrors(validate())
    // повторная проверка при исправлении полей
  }, [time, name, phone, lang]) // eslint-disable-line

  useEffect(() => {
    if (justBooked) successRef.current?.focus()
  }, [justBooked])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) {
      alertRef.current?.focus()
      return
    }
    setBusy(true)
    await new Promise((r) => setTimeout(r, 700))
    const r: Reservation = {
      id: `R${Date.now().toString(36)}`,
      date,
      time,
      guests,
      zone,
      name: name.trim(),
      phone: normalizeKgPhone(phone)!,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    }
    add(r)
    setBusy(false)
    setJustBooked(r)
    setSubmitted(false)
    setTime('')
    setComment('')
    push({ message: t('reserve.success'), tone: 'success' })
  }

  const describe = (r: Reservation) => {
    const d = fromISODate(r.date)
    return `${weekdayShort(d, lang)}, ${formatLongDate(d, lang)}`
  }

  return (
    <div className="reserve-page wrap">
      <header className="page-head">
        <div className="page-head__row">
          <span className="kanji" aria-hidden="true">
            予約
          </span>
          <div>
            <h1>{t('reserve.title')}</h1>
            <p className="lead">{t('reserve.lead')}</p>
          </div>
        </div>
      </header>

      <div className="reserve-grid">
        <div className="reserve-media">
          <Reveal variant="clip" className="reserve-media__img">
            <Photo name="interior-window" alt={t('reserve.imgAlt')} sizes="(min-width: 960px) 38vw, 100vw" />
          </Reveal>
        </div>

        <div className="reserve-main">
          {justBooked && (
            <div className="done done--inline" ref={successRef} tabIndex={-1} role="status">
              <CalendarCheck size={28} strokeWidth={1.4} className="done__icon" aria-hidden="true" />
              <div>
                <h2>{t('reserve.success')}</h2>
                <p>{t('reserve.successText', { date: describe(justBooked), time: justBooked.time, n: justBooked.guests })}</p>
              </div>
            </div>
          )}

          <form className="reserve-form" onSubmit={onSubmit} noValidate>
            <DemoNote k="demo.booking" />
            <div ref={alertRef} tabIndex={-1} className="form-alert-host">
              {submitted && Object.keys(errors).length > 0 && (
                <p className="form-alert" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  {t('checkout.errors')}
                </p>
              )}
            </div>

            <fieldset className="fs">
              <legend className="fs__legend">{t('reserve.date')}</legend>
              <div className="dates">
                {days.map((d, i) => {
                  const iso = toISODate(d)
                  const label = i === 0 ? t('reserve.today') : i === 1 ? t('reserve.tomorrow') : weekdayShort(d, lang)
                  return (
                    <button
                      key={iso}
                      type="button"
                      className="date"
                      aria-pressed={date === iso}
                      aria-label={`${label}, ${formatLongDate(d, lang)}`}
                      onClick={() => setDate(iso)}
                    >
                      <span className="date__wd">{label}</span>
                      <span className="date__d">{d.getDate()}</span>
                      <span className="date__m">{shortMonth(d, lang)}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <fieldset className="fs">
              <legend className="fs__legend">{t('reserve.time')}</legend>
              {anyFree ? (
                <div className="slots">
                  {slotState.map((s) => (
                    <label key={s.time} className="choice slot">
                      <input type="radio" name="time" value={s.time} checked={time === s.time} disabled={s.disabled} onChange={() => setTime(s.time)} />
                      <span className="choice__face">
                        {s.time}
                        {s.disabled && <span className="visually-hidden"> — {t('reserve.booked')}</span>}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="muted">{t('reserve.noSlots')}</p>
              )}
              {errors.time && (
                <p className="field__error fs__note">
                  <AlertCircle size={15} aria-hidden="true" />
                  {errors.time}
                </p>
              )}
            </fieldset>

            <div className="fs fs--row">
              <div>
                <span className="fs__legend" id="guests-label">
                  {t('reserve.guests')}
                </span>
                <QtyStepper value={guests} onChange={setGuests} min={1} max={8} label={t('reserve.guests')} />
              </div>
            </div>

            <fieldset className="fs">
              <legend className="fs__legend">{t('reserve.zone')}</legend>
              <div className="options options--3">
                {ZONES.map((z) => (
                  <label key={z.id} className="option">
                    <input type="radio" name="zone" value={z.id} checked={zone === z.id} disabled={guests > z.cap} onChange={() => setZone(z.id)} />
                    <span className="option__face">
                      <strong>{t(z.name)}</strong>
                      <span className="muted">{guests > z.cap ? t('reserve.zoneTooSmall', { n: guests }) : t(z.note)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="fs fs__grid">
              <Field label={t('reserve.name')} error={errors.name} required>
                {(props) => <input {...props} className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />}
              </Field>
              <Field label={t('reserve.phone')} error={errors.phone} hint={t('checkout.phoneHint')} required>
                {(props) => (
                  <input
                    {...props}
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+996 555 123 456"
                    value={phone}
                    onChange={(e) => setPhone(maskKgPhone(e.target.value))}
                  />
                )}
              </Field>
              <Field label={t('reserve.comment')} className="fs__wide">
                {(props) => (
                  <textarea {...props} className="textarea" maxLength={300} placeholder={t('reserve.commentPh')} value={comment} onChange={(e) => setComment(e.target.value)} />
                )}
              </Field>
            </div>

            <div className="reserve-submit">
              {time && (
                <p className="reserve-submit__sum">
                  {t('reserve.summary', { date: describe({ date } as Reservation), time })}, {t('reserve.guestsN', { n: guests })}
                </p>
              )}
              <button type="submit" className="btn btn--primary" disabled={busy} aria-busy={busy}>
                {busy ? t('reserve.submitting') : t('reserve.submit')}
              </button>
            </div>
          </form>

          {reservations.length > 0 && (
            <section className="mine" aria-labelledby="mine-title">
              <h2 id="mine-title">{t('reserve.mine')}</h2>
              <ul>
                {reservations.map((r) => {
                  const z = ZONES.find((x) => x.id === r.zone)
                  return (
                    <li key={r.id} className="mine__item">
                      <div>
                        <strong>
                          {describe(r)}, {r.time}
                        </strong>
                        <span className="muted">
                          {t('reserve.guestsN', { n: r.guests })}, {z ? t(z.name).toLowerCase() : ''}
                        </span>
                      </div>
                      {confirmId === r.id ? (
                        <div className="mine__confirm" role="group" aria-label={t('reserve.cancelConfirm')}>
                          <span>{t('reserve.cancelConfirm')}</span>
                          <button
                            type="button"
                            className="btn btn--ghost"
                            onClick={() => {
                              cancel(r.id)
                              setConfirmId(null)
                              if (justBooked?.id === r.id) setJustBooked(null)
                              push({ message: t('reserve.cancelled') })
                            }}
                          >
                            {t('reserve.cancelYes')}
                          </button>
                          <button type="button" className="link" onClick={() => setConfirmId(null)} autoFocus>
                            {t('reserve.cancelNo')}
                          </button>
                        </div>
                      ) : (
                        <button type="button" className="link" onClick={() => setConfirmId(r.id)}>
                          {t('reserve.cancel')}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
