import type { buildStudio } from '@/lib/v3/studio'
import { rmFull, pct } from '../fmt'

// 👉 Dashboard v4's first viewport (Night and gold): what you invoiced this year as one big figure, its
// months with the best one in gold and last year marked on each, then the three figures that follow from
// it. Same numbers as the v3 cards, from the same buildStudio() — nothing is worked out here.

export default function NightHero({
  s,
  followers,
  followersNote,
}: {
  s: ReturnType<typeof buildStudio>
  followers: string | null
  followersNote: string
}) {
  const up = (s.pacePct ?? 0) >= 0
  const max = Math.max(1, ...s.pace.map(p => Math.max(p.nowMonth ?? 0, p.beforeMonth)))
  const best = s.bestMonth ? Number(s.bestMonth.key.slice(5)) - 1 : -1
  const hasBest = (s.pace[best]?.nowMonth ?? 0) > 0
  const running = s.year === Number(s.today.slice(0, 4)) // a past year is closed: nothing left to project
  const nowIdx = running ? Number(s.today.slice(5, 7)) - 1 : -1
  const basis = s.projectionYears ? `Your usual season, ${s.projectionYears} past years` : 'At this pace'
  return (
    <section className="v3-night nh" aria-label="Key figures">
      <div className="nh-top">
        <a className="nh-lead" href="#on-track">
          <span className="nh-label">Invoiced in {s.year}</span>
          <span className="nh-big">{rmFull(s.ytd)}</span>
          <span className="nh-note">
            {s.pacePct !== null ? (
              <>
                <b className={up ? 'v3-up' : 'v3-down'}>{pct(s.pacePct)}</b> on {s.year - 1}{running ? ' at this point' : ''} ({rmFull(s.lastYtd)})
              </>
            ) : (
              `No ${s.year - 1} invoices to compare against`
            )}
          </span>
        </a>
        <figure className="nh-chart">
          <div className="nh-bars" role="img" aria-label={`Invoiced each month of ${s.year}, with ${s.year - 1} marked${hasBest ? `. Best month: ${s.pace[best].month}, ${rmFull(s.pace[best].nowMonth ?? 0)}` : ''}`}>
            {s.pace.map((p, i) => (
              <div
                key={p.month}
                className="nh-col"
                data-best={hasBest && i === best ? '' : undefined}
                data-tip={`${p.month}${i === nowIdx ? ' so far' : ''}\n${p.nowMonth !== null ? `${s.year}: ${rmFull(p.nowMonth)}\n` : ''}${s.year - 1}${i === nowIdx ? ', whole month' : ''}: ${rmFull(p.beforeMonth)}`}
              >
                <div className="nh-plot">
                  {p.nowMonth ? <i style={{ height: `${(p.nowMonth / max) * 100}%` }} /> : null}
                  {p.beforeMonth > 0 ? <u style={{ bottom: `${(p.beforeMonth / max) * 100}%` }} /> : null}
                </div>
                <span>{p.month}</span>
              </div>
            ))}
          </div>
          <figcaption>
            {hasBest ? <span><i className="best" />{s.pace[best].month}, your best month</span> : null}
            <span><i className="now" />{s.year}</span>
            <span><i className="before" />{s.year - 1}</span>
          </figcaption>
        </figure>
      </div>
      <div className="nh-rest">
        <a href="#on-track">
          <span className="nh-label">{running ? 'Heading for' : `${s.year} closed at`}</span>
          <span className="nh-mid">{rmFull(s.projection)}</span>
          <span className="nh-note">{[running ? basis : '', s.lastFull ? `${s.year - 1} closed at ${rmFull(s.lastFull)}` : ''].filter(Boolean).join(', ')}</span>
        </a>
        <a href="#owed">
          <span className="nh-label">Owed to me</span>
          <span className="nh-mid">{rmFull(s.owedTotal)}</span>
          <span className="nh-note">
            {s.owed.length} tracked unpaid, last 120 days{s.untracked ? `, ${s.untracked} not tracked yet` : ''}
          </span>
        </a>
        <a href="#audience">
          <span className="nh-label">Followers, every platform</span>
          <span className="nh-mid">{followers ?? '—'}</span>
          <span className="nh-note">{followersNote}</span>
        </a>
      </div>
    </section>
  )
}
