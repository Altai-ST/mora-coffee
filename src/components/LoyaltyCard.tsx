import { useEffect, useRef, useState } from 'react'
import { Gift, Stamp } from 'lucide-react'
import { useLang } from '../i18n/lang'
import { CARD_SIZE, useLoyalty, useToast } from '../store/store'

export function LoyaltyCard() {
  const { t } = useLang()
  const { stamps, total, rewards, addStamps, claim } = useLoyalty()
  const { push } = useToast()
  const filled = Math.min(stamps, CARD_SIZE)
  const prev = useRef(filled)
  const [fresh, setFresh] = useState<number | null>(null)

  useEffect(() => {
    if (filled > prev.current) {
      setFresh(filled - 1)
      const id = window.setTimeout(() => setFresh(null), 700)
      prev.current = filled
      return () => window.clearTimeout(id)
    }
    prev.current = filled
  }, [filled])

  const level = total >= 30 ? t('loyalty.level2') : total >= 10 ? t('loyalty.level1') : t('loyalty.level0')
  const full = stamps >= CARD_SIZE

  return (
    <div className="loyalty">
      <div className="loyalty__card" role="group" aria-label={t('loyalty.progress', { n: filled })}>
        <div className="loyalty__card-head">
          <span className="loyalty__brand">MŌRA</span>
          <span className="kanji kanji--inline loyalty__kanji" aria-hidden="true">
            印
          </span>
        </div>
        <ol className="loyalty__stamps">
          {Array.from({ length: CARD_SIZE }, (_, i) => (
            <li
              key={i}
              className={`loyalty__slot ${i < filled ? 'is-filled' : ''} ${i === fresh ? 'is-fresh' : ''} ${i === CARD_SIZE - 1 ? 'is-gift' : ''}`}
            >
              <span className="visually-hidden">
                {t('loyalty.stamp', { n: i + 1 })}: {i < filled ? '✓' : '—'}
              </span>
              {i < filled ? (
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <path d="M20 4.5a15.5 15.5 0 1 1-12.7 6.6" pathLength={1} />
                  <path className="dot" d="M20 20h.01" />
                </svg>
              ) : i === CARD_SIZE - 1 ? (
                <Gift size={18} strokeWidth={1.4} aria-hidden="true" />
              ) : null}
            </li>
          ))}
        </ol>
        <p className="loyalty__progress" aria-live="polite">
          {full ? t('loyalty.full') : t('loyalty.left', { n: CARD_SIZE - filled })}
        </p>
      </div>

      <div className="loyalty__actions">
        {full ? (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              if (claim()) push({ message: t('loyalty.claimed'), tone: 'success', action: { label: t('common.openCart'), to: '/cart' } })
            }}
          >
            <Gift size={18} aria-hidden="true" />
            {t('loyalty.claim')}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              addStamps(1)
              push({ message: t('loyalty.demoStampDone'), tone: 'success' })
            }}
          >
            <Stamp size={18} aria-hidden="true" />
            {t('loyalty.demoStamp')}
            <span className="demo-badge">{t('demo.badge')}</span>
          </button>
        )}
        <p className="loyalty__meta">
          <span>{t('loyalty.level', { level })}</span>
          {rewards > 0 && <span className="loyalty__rewards">{t('loyalty.rewards', { n: rewards })}</span>}
        </p>
        <p className="loyalty__note">{t('loyalty.levelNote', { n: total })}</p>
      </div>
    </div>
  )
}
