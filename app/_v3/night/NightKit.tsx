import './night.css'
import { nightFonts } from './fonts'
import { publicCountries, statedGenders, sharePct, type Audience } from '@/lib/v3/audience'
import type { SocialTotals } from '@/lib/social-totals'
import { hundredPeople, corePeople } from '@/lib/v3/kit-night'
import { KIT_BRANDS, logoSize } from '@/lib/v3/brands'
import { socials, combined } from '@/lib/socials'
import { GLYPH } from '@/app/_components/SocialLinks'
import { EMAIL } from '@/lib/agent-site'
import { compact } from '../fmt'
import { LEAD, WORK, SERVICES, WORK_AS_OF, post, cover } from './work'
import KitTracker from './KitTracker'
import SavePdf from './SavePdf'

// 👉 The client media kit in Night and gold (24 Dec 2026), a page that reads on a phone and prints.
// It is there to win clients, so it shows highlights only (Aereon's rule): headline totals, best work,
// who the audience is, what to book. No daily charts, no typical-post or posting-rate figures.
// Overall figures come from lib/social-totals.ts; anything not read is left out, never guessed.

/* eslint-disable @next/next/no-img-element */

const month = (iso?: string | null) =>
  iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : null

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

export default function NightKit({ audience, totals, preview }: { audience: Audience; totals: SocialTotals; preview: boolean }) {
  const { view } = audience
  const fresh = !!view && Date.now() - Date.parse(view.capturedAt) <= 7 * 86_400_000
  const channels = socials(totals.followers.instagram ?? audience.followers, totals.followers.facebook, totals.followers.tiktok)
    .filter(s => s.followers)
    .sort((a, b) => b.followers! - a.followers!)
  const followers = combined(channels)
  const stats = [
    followers ? [compact(followers), `followers on ${WORDS[channels.length] ?? channels.length} platforms`] : null,
    totals.views ? [compact(totals.views), 'views in the last 90 days'] : null,
    totals.bestReach ? [compact(totals.bestReach), 'people reached in the best month'] : null,
    totals.interactions ? [compact(totals.interactions), 'interactions in the last 90 days'] : null,
  ].filter(Boolean) as [string, string][]
  const people = view ? hundredPeople(view.ages) : null
  const core = people ? corePeople(people) : 0
  const countries = view ? publicCountries(view.countries).slice(0, 4) : []
  const genders = statedGenders(view?.genders)
  const newPct = fresh ? (view?.newPeoplePct ?? null) : null
  // Two dates on purpose: the totals and the Instagram audience are read by separate jobs.
  const totalsMonth = month(totals.asOf)
  const audienceMonth = month(view?.capturedAt)

  return (
    <div className={`ng ${nightFonts}`}>
      <KitTracker />
      {preview ? (
        <p className="ng-preview">Preview, only you can see this. Turn it on for clients in <a href="/settings#t-deck">Settings</a>.</p>
      ) : null}

      <header className="ng-hero" data-part="cover">
        <img className="ng-hero-photo" src="/img/klcc-merdeka.jpg" alt="Petronas Twin Towers lit in the colours of the Malaysian flag, photographed from the air at night" fetchPriority="high" />
        <div className="ng-in ng-hero-in">
          <nav className="ng-nav" aria-label="Media kit">
            <a className="ng-mark" href="/">aereonwong.com</a>
            <span className="ng-nav-links">
              <a href="#work">Work</a>
              <a href="#audience">Audience</a>
              <a href="#services">Services</a>
            </span>
            <a className="ng-btn" href="#contact">Work with me</a>
          </nav>
          <h1 className="ng-name">Aereon Wong</h1>
          <p className="ng-lede">
            Tech and travel content creator in Kuala Lumpur. I review phones, cars, hotels and destinations, and film the city from the air.
          </p>
        </div>
      </header>

      <main>
        <section className="ng-night" id="numbers" data-part="numbers" aria-label="Numbers">
          <div className="ng-in">
            {stats.length ? (
              <dl className="ng-stats">
                {stats.map(([v, l]) => (
                  <div key={l}>
                    <dt>{l}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <ul className="ng-channels" aria-label="Followers by platform">
              {channels.map(s => (
                <li key={s.key}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true">{GLYPH[s.key]}</svg>
                    <span>{s.name}</span>
                    <b>{compact(s.followers!)}</b>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ng-night ng-work" id="work" data-part="work" aria-labelledby="ng-work">
          <div className="ng-in">
            <h2 id="ng-work">Work people stopped for</h2>
            <div className="ng-work-grid">
              <a className="ng-lead" href={post(LEAD.id)} target="_blank" rel="noopener noreferrer" data-t="work-merdeka-countdown">
                <img src={cover(LEAD.id)} alt="Fireworks behind the KL skyline on Merdeka eve" />
                <span className="ng-cap"><b className="ng-big">{LEAD.views}</b><span>views. {LEAD.title}, {LEAD.line}</span></span>
              </a>
              <ul className="ng-tiles">
                {WORK.map(w => (
                  <li key={w.id}>
                    <a href={post(w.id)} target="_blank" rel="noopener noreferrer" data-t={`work-${w.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                      <img src={cover(w.id)} alt="" loading="lazy" />
                      <b className="ng-big">{w.views}</b>
                      <span className="ng-tile-t">{w.title}</span>
                      <span className="ng-tile-l">{w.line}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="ng-fine">Views per post on Instagram, {WORK_AS_OF}. Tap any post to open it.</p>
            <p className="ng-more"><a className="ng-btn" href="/mediakit/results" data-t="results">See results by platform</a></p>
          </div>
        </section>

        {people || countries.length || genders ? (
          <section className="ng-paper" id="audience" data-part="audience" aria-labelledby="ng-aud">
            <div className="ng-in ng-two">
              {people ? (
                <div>
                  <h2 id="ng-aud">{core} of every 100 Instagram followers are aged 25 to 44</h2>
                  <div className="ng-people" role="img" aria-label={`One hundred Instagram followers by age: ${people.map(g => `${g.people} ${g.label}`).join(', ')}`}>
                    {people.flatMap(g => Array.from({ length: g.people }, (_, i) => (
                      <svg key={g.id + i} viewBox="0 0 20 34" className={g.core ? 'core' : ''} aria-hidden="true">
                        <circle cx="10" cy="6" r="5.4" />
                        <path d="M2 18a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" />
                      </svg>
                    )))}
                  </div>
                  <ul className="ng-ages">
                    {people.map(g => <li key={g.id} className={g.core ? 'core' : ''}>{g.label} <b>{g.people}%</b></li>)}
                  </ul>
                </div>
              ) : <h2 id="ng-aud">Who is watching</h2>}
              <div className="ng-stack">
                {countries.length ? (
                  <div>
                    <h3>Where they live</h3>
                    <ul className="ng-bars">
                      {countries.map((c, i) => (
                        <li key={c.key}>
                          <span>{c.label}</span>
                          <i aria-hidden="true"><u className={i ? '' : 'top'} style={{ width: `${(c.pct / countries[0].pct) * 100}%` }} /></i>
                          <b>{sharePct(c.pct)}%</b>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {genders ? (
                  <div>
                    <h3>Men and women</h3>
                    <div className="ng-split">
                      <span className="men" style={{ flexGrow: genders.men }}>Men {genders.men}%</span>
                      <span style={{ flexGrow: genders.women }}>Women {genders.women}%</span>
                    </div>
                  </div>
                ) : null}
                {newPct !== null ? (
                  <p className="ng-say"><b>{Math.round(newPct)}% of the people reached do not follow yet.</b> Your brand meets new people, not the same crowd.</p>
                ) : null}
                <p className="ng-fine">Instagram audience{audienceMonth ? `, ${audienceMonth}` : ''}.</p>
              </div>
            </div>
          </section>
        ) : null}

        <section className="ng-paper ng-services" id="services" data-part="services" aria-labelledby="ng-serv">
          <div className="ng-in">
            <h2 id="ng-serv">What you can book</h2>
            <dl className="ng-serv">
              {SERVICES.map(s => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>{s.line}</dd>
                  <dd className="ng-for"><span className="ng-sr">Made for </span>{s.brands}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ng-paper ng-brands" id="brands" data-part="brands" aria-labelledby="ng-brands">
          <div className="ng-in">
            <h2 id="ng-brands">Brands I have made work for</h2>
            <ul className="ng-logos">
              {KIT_BRANDS.map(b => {
                const { w, h } = logoSize(b.aspect)
                return <li key={b.slug}><img src={`/img/brands/${b.slug}.svg`} alt={b.name} style={{ width: w, height: h }} loading="lazy" /></li>
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="ng-gold" id="contact" data-part="contact">
        <div className="ng-in ng-close">
          <img className="ng-face" src="/img/aereon.jpg" alt="Aereon Wong" loading="lazy" />
          <div>
            <h2 className="ng-ask">Tell me your brief and the date</h2>
            <p>Rates and packages on request.</p>
            <p className="ng-acts">
              <a className="ng-btn dark" href={`mailto:${EMAIL}?subject=Collaboration%20enquiry`}>{EMAIL}</a>
              <a className="ng-link" href="tel:+60122100827">+60 12-210 0827</a>
              <SavePdf />
            </p>
          </div>
        </div>
        <p className="ng-in ng-foot"><span>SY Creative Production Sdn. Bhd.</span><span>WeChat @aereon</span>{totalsMonth ? <span>Views and reach as of {totalsMonth}</span> : null}</p>
      </footer>
    </div>
  )
}
