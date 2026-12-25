import './v3.css'
import './night-look.css'
import { v3Fonts } from './fonts'
import { nightDisplay } from './night/display'
import type { Look } from '@/lib/v3/catalog'
import { V3Nav, V3MobileBar } from './V3Nav'
import MoneyToggle from '@/app/_components/MoneyToggle'

// The v3 chrome: its own backdrop, rail and mobile bar, wrapping whatever page
// is open. Pages outside v3's six keep their v2 content, drawn inside this frame.
export default function Shell({
  pending,
  demo,
  who,
  viewOnly = false,
  amountsShown,
  canReveal,
  look,
  children,
}: {
  pending: number
  demo: boolean
  who: string | null
  /** Viewer role: edit controls (marked data-edit) are hidden. The server refuses them anyway. */
  viewOnly?: boolean
  /** Privacy mode (lib/privacy.ts): did the server draw this page with real amounts? */
  amountsShown: boolean
  /** Only the owner may show real amounts. */
  canReveal: boolean
  /** Studio Standard (v3) or Night and gold (v4): tokens in night-look.css. */
  look: Look
  children: React.ReactNode
}) {
  return (
    <div className={`v3 ${v3Fonts}${look === 'night' ? ` ${nightDisplay}` : ''}`} data-world="canon" data-look={look === 'night' ? 'night' : undefined} data-view-only={viewOnly ? '' : undefined}>
      <div className="v3-backdrop" aria-hidden="true" />
      <V3MobileBar amountsShown={amountsShown} canReveal={canReveal} />
      <div className="v3-app">
        <aside className="v3-rail">
          <a className="v3-brand" href="/">
            <span className="v3-brand-mark" aria-hidden="true">A</span>
            <span className="v3-brand-name">
              Aereon Studio
              <span className="v3-brand-sub">{look === 'night' ? 'v4 · Night and gold' : 'v3 · Studio Standard'}</span>
            </span>
          </a>
          <MoneyToggle shown={amountsShown} canReveal={canReveal} />
          <V3Nav pending={pending} />
          <div className="v3-rail-foot">
            <a href="/settings">Switch version</a>
            {who ? (
              <form className="v3-signout" method="post" action="/api/logout">
                <span className="who">{who === 'pw' ? 'Signed in with passcode' : who}</span>
                <button type="submit">Sign out</button>
              </form>
            ) : null}
          </div>
        </aside>
        <main className="v3-main">
          {demo ? (
            <p className="v3-empty" role="status">
              <b>Demo data is on.</b> Money, invoice and client pages are showing an invented business. Turn it
              off in <a href="/settings">Settings</a>.
            </p>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  )
}
