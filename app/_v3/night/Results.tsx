import './night.css'
import './results.css'
import { nightFonts } from './fonts'
import type { YearResults } from '@/lib/v3/kit-results'
import { PLATFORM, type PlatformId } from '@/lib/v3/platforms'
import { EMAIL } from '@/lib/agent-site'
import { GLYPH } from '@/app/_components/SocialLinks'
import { compact } from '../fmt'
import { BIGGEST, STORIES, STORY_COVER, RESULTS_AS_OF } from './results-posts'
import KitTracker from './KitTracker'
import SavePdf from './SavePdf'

// 👉 Results by platform, a page to win clients with: the year's views, what each platform brings, and
// what one video does when it goes out on all of them. The split is live (lib/social-totals.ts); the
// named posts are dated (results-posts.ts). If the year can't be read, the biggest post leads instead.

/* eslint-disable @next/next/no-img-element */

const ICON: Partial<Record<PlatformId, keyof typeof GLYPH>> = { ig: 'instagram', fb: 'facebook', tt: 'tiktok' }
// Millions keep one decimal here (59.3M): the shared compact() rounds them away.
const big = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M` : compact(n))
const ORDER: PlatformId[] = ['ig', 'tt', 'fb']
const sum = (v: Partial<Record<PlatformId, number>>) => Object.values(v).reduce((t, n) => t + n, 0)

export default function Results({ year, preview }: { year: YearResults | null; preview: boolean }) {
  const ids: PlatformId[] = year ? year.platforms.map(p => p.id) : ['tt', 'fb', 'ig']
  const top = sum(STORIES[0].views)
  return (
    <div className={`ng rs ${nightFonts}`}>
      <KitTracker />
      {preview ? <p className="ng-preview">Preview, only you can see this. It goes live with Night and gold in <a href="/settings#t-deck">Settings</a>.</p> : null}

      <header className="ng-hero rs-hero" data-part="results">
        <img className="ng-hero-photo" src="/img/klcc-sunset.jpg" alt="The Petronas Twin Towers at sunset, framed by office towers" fetchPriority="high" />
        <div className="ng-in ng-hero-in">
          <nav className="ng-nav" aria-label="Media kit">
            <a className="ng-mark" href="/">aereonwong.com</a>
            <span className="ng-nav-links"><a href="/mediakit">Media kit</a></span>
            <a className="ng-btn" href={`mailto:${EMAIL}?subject=Collaboration%20enquiry`}>Work with me</a>
          </nav>
          <h1 className="rs-h1">
            <b className="ng-big">{year ? big(year.views) : BIGGEST.tt!.views}</b>
            <span>{year ? 'views in the last 12 months' : 'views on one video'}</span>
          </h1>
        </div>
      </header>

      <main>
        <section className="ng-night rs-split" aria-labelledby="rs-split">
          <div className="ng-in">
            <h2 id="rs-split">What each platform brings</h2>
            {year ? (
              <div className="rs-bar" role="img" aria-label={`Share of views: ${year.platforms.map(p => `${p.name} ${Math.round(p.share * 100)}%`).join(', ')}`}>
                {year.platforms.map(p => <i key={p.id} className={p.id} style={{ flexGrow: p.share }} />)}
              </div>
            ) : null}
            <ul className="rs-cols">
              {ids.map(id => {
                const p = year?.platforms.find(x => x.id === id)
                const b = BIGGEST[id]
                return (
                  <li key={id} className={id}>
                    <h3>
                      <svg viewBox="0 0 24 24" aria-hidden="true">{GLYPH[ICON[id]!]}</svg>
                      {PLATFORM[id].name}
                    </h3>
                    {p ? (
                      <dl>
                        <div className="lead"><dt>views in 12 months</dt><dd>{big(p.views)}</dd></div>
                        {p.interactions ? <div><dt>interactions</dt><dd>{big(p.interactions)}</dd></div> : null}
                        {p.followers ? <div><dt>followers</dt><dd>{compact(p.followers)}</dd></div> : null}
                      </dl>
                    ) : null}
                    {b ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" data-t={`work-biggest-on-${PLATFORM[id].name.toLowerCase()}`}>
                        <span>Biggest post</span>
                        <b className="ng-big">{b.views} views</b>
                        <span className="t">{b.title}</span>
                        <span>{b.when}</span>
                      </a>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <section className="ng-paper rs-story" aria-labelledby="rs-story">
          <div className="ng-in rs-two">
            <img src={STORY_COVER.src} alt={STORY_COVER.alt} loading="lazy" />
            <div>
              <h2 id="rs-story">Film it once, reach every platform</h2>
              <p className="rs-lede">This Merdeka light-up video went out on Instagram, TikTok and Facebook and passed {big(top)} views.</p>
              <ul className="rs-key" aria-hidden="true">
                {ORDER.map(id => <li key={id}><i className={id} />{PLATFORM[id].name}</li>)}
              </ul>
              <ul className="rs-bars">
                {STORIES.map(s => (
                  <li key={s.title}>
                    <p><b>{s.title}</b> <span>{s.when}</span></p>
                    <div className="row">
                      <span className="stack" role="img" aria-label={ORDER.filter(id => s.views[id]).map(id => `${PLATFORM[id].name} ${compact(s.views[id]!)}`).join(', ')} style={{ width: `${(sum(s.views) / top) * 82}%` }}>
                        {ORDER.filter(id => s.views[id]).map(id => <i key={id} className={id} style={{ flexGrow: s.views[id] }}>{compact(s.views[id]!)}</i>)}
                      </span>
                      <b className="ng-big">{big(sum(s.views))}</b>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="ng-gold" id="contact">
        <div className="ng-in">
          <h2 className="ng-ask">Put your launch in front of them</h2>
          <p className="ng-acts">
            <a className="ng-btn dark" href={`mailto:${EMAIL}?subject=Collaboration%20enquiry`}>{EMAIL}</a>
            <a className="ng-link" href="/mediakit">See the media kit</a>
            <SavePdf />
          </p>
        </div>
        <p className="ng-in ng-foot">
          <span>Post views read on {RESULTS_AS_OF}.</span>
          <span>Views in 12 months: Facebook counts every view on the page; Instagram and TikTok count the posts published in that time.</span>
        </p>
      </footer>
    </div>
  )
}
