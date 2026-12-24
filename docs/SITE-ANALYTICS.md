# Site analytics and the /mediakit deck

<!-- Moved out of the root CLAUDE.md on 30 Oct 2026 so it loads only when needed. Unchanged text. -->

## Site analytics (16 Oct 2026)

**Site analytics** is its own nav group (after Social): who visits the public pages and what they do —
`/analytics/landing` (Landing page, `/`) and `/analytics/link` (Link page, `/hello`), 7/30/90 days; `/analytics` redirects. `/links` is setup only. All from `site_visits` via `/api/track` (no IP, daily
visitor hash, owner and bots never counted). The landing logs `/land/…` events (`LANDING_EVENT` in `lib/site-visits.ts`)
from `app/_components/LandingTracker.tsx`: version seen, scroll 25–100%, visible time 10s–10m, browser language, and
every tap — named from `data-t` or the link's target by `lib/landing-taps.ts`, so all landing versions are covered.
Maths `lib/landing-insights.ts` (tested), read `lib/site-stats.ts`. **Bot filter** (`splitBots` in
`lib/hello-insights.ts`, both pages, from `CHECKS_FROM` = 17 Oct 2026): a daily visitor counts only if they scrolled,
stayed 10s+ visible, tapped, or opened the page in an app (Instagram, Facebook…); the rest — crawlers that run JS from
data-centre cities (Council Bluffs, Ashburn, Boardman) and instant bounces — are shown only as a "left out" count.
/hello sends the same scroll/time signals (`EngagementTracker`).

## Client media kit deck — /mediakit (18 Oct 2026)

Public and searchable (in the sitemap and llms.txt; Aereon's call, 18 Oct) 9-slide deck at `aereonwong.com/mediakit`:
static files in `public/mediakit/` (index.html, images, `og.jpg` share card, the PDF), served by a rewrite in
`next.config.ts` and listed in `PUBLIC_PREFIX` (`lib/agent-site.ts`; bump `KIT_UPDATED` there when the deck changes).
Built by hand outside the app (HTML → Chrome PDF), so its figures are a dated snapshot, not live; per-platform follower
numbers are shown here on purpose (Aereon's call for the client deck). To update: edit `index.html`, re-export the PDF.
Linked from the nav (Social → Media kit), every landing version's top bar (`kit-top`; the classic CTA row has `kit-cta`) and /hello's "Media Kit" link
(id `kit`, a stored link edited on /links, pointed at `/mediakit?utm_source=hello` on 18 Oct).
**Analytics:** the page's own inline script sends `/mediakit` + `/kit/…` beacons (`KIT_EVENT` in `lib/site-visits.ts`:
slides seen, scroll, time, language, taps — `work-<post>`, `pdf`, `mail`, socials); read on Site analytics →
Media kit (`/analytics/mediakit`, maths `lib/kit-insights.ts`, tested). Keep `KIT_SLIDES` in step with the deck.
**Private share links (19 Oct 2026):** on that page Aereon types a brand and gets `aereonwong.com/mediakit?r=<6 random
chars>` (`lib/kit-links-config.ts`: no 0/o/1/l/i). Code → brand lives only in one `records` row (doc / setting /
title `kit-links`; read `lib/kit-links.ts`, saved by `lib/kit-links-actions.ts`, owner/admin only). The deck sends the
code in the `utm_source` column; `analyseKit(…, names)` swaps it for the brand under sources and counts each link's
visitors / reached Contact / posts / PDF / email. Brand names must never reach the public page.

## Client media kit, Night and gold — the second version (24 Dec 2026)

Settings → **Client media kit** picks what `/mediakit` shows, for everyone: the slide deck above (`deck: 'slides'`, the
default) or **Night and gold** (`deck: 'night'`, `lib/v3/site.ts`). The address never changes: `proxy.ts` rewrites
`/mediakit` to `app/mediakit/night` when it is on, and falls back to the deck if the setting can't be read in 2 seconds.
Opening `/mediakit/night` directly while it is off works only when signed in (a preview); others go to `/mediakit`.

- **It is there to win clients** (Aereon, 24 Dec): headline totals, best work, audience, what to book, brands, contact.
  Never daily figures, typical-post views or posting rate: too much detail, and it exposes the account's analytics.
- Code `app/_v3/night/` (page, `night.css` scoped under `.ng`, `work.ts` for posts/services). Totals are live
  (`socialTotals()`); post view counts are dated by `WORK_AS_OF`, so change both together.
- The PDF is the browser's own print (two tall pages, `@media print` in `night.css`), so its figures are never stale.
- Tracking: same `/kit/…` beacons, with `/kit/part/<id>` for sections (`KIT_PARTS` in `lib/v3/kit-night.ts`; keep the
  `KIT_EVENT` pattern in step). The root `Tracker` sends the `?r=` share code. "Reached the end" counts Contact in either version.
- **Results by platform, `/mediakit/results`**: its second page, public only while Night and gold is on. The one public
  page that splits by platform (Aereon, 24 Dec): each platform's views, interactions and followers over 12 months from the
  stored `social_totals` rows (`readYearResults()`, maths `lib/v3/kit-results.ts`, tested). No daily, typical-post or
  posting-rate figures. The named posts are in `app/_v3/night/results-posts.ts` with the day their views were read.
