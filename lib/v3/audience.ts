import { cache } from 'react'
import { supabase, supabaseConfigured } from '@/lib/supabase'
import {
  latestSnapshot,
  latestAccount,
  accountDaily,
  readAudienceView,
  analyse,
  type IgSnapshot,
  type IgStats,
  type IgPost,
  type AudienceView,
  type DailyPoint,
} from '@/lib/instagram'

// 👉 Question 2: is my audience growing? Growth needs history, and history needs
// snapshots taken over time. This reports honestly how much history exists, so a
// surface can say "tracking since 20 Sep" instead of drawing a trend it does not have.

export type FollowerPoint = { date: string; followers: number }

export type Audience = {
  snap: IgSnapshot | null
  stats: IgStats | null
  followers: number
  history: FollowerPoint[] // one point per day that has a snapshot
  historyDays: number // days between the first and latest snapshot
  top: IgPost[]
  /** Showcase for the public kits: the furthest-travelling posts of the last 3 months only. */
  best: IgPost[]
  /** Who follows and how far the work travels — null until the first account refresh. */
  view: AudienceView | null
  /** Daily reach and follows gained, oldest first. */
  daily: DailyPoint[]
}

/** How far back the public kits look for their best work (about 3 months). */
export const BEST_DAYS = 90

// cache(): the v3 Dashboard reads this beside readSocial(), whose fallback reads it again — one read per request.
export const readAudience = cache(async (days = 30): Promise<Audience> => {
  const [snap, account, daily, snaps] = await Promise.all([
    latestSnapshot(),
    latestAccount(),
    accountDaily(),
    supabaseConfigured
      ? supabase
          .from('ig_snapshots')
          .select('captured_at, profile')
          .order('captured_at', { ascending: false })
          .limit(1000) // the newest 1000, put back in time order below
          .then(r => r.data)
      : Promise.resolve(null),
  ])
  let history: FollowerPoint[] = []
  if (supabaseConfigured) {
    const byDay = new Map<string, number>()
    for (const r of [...(snaps ?? [])].reverse()) {
      const f = Number((r.profile as { followers_count?: number } | null)?.followers_count ?? 0)
      // Keyed by the Malaysia date: the 6am MYT refresh is the previous evening in UTC.
      if (f) byDay.set(new Date(Date.parse(String(r.captured_at)) + 8 * 3_600_000).toISOString().slice(0, 10), f)
    }
    history = [...byDay.entries()].map(([date, followers]) => ({ date, followers }))
  }
  const first = history[0]?.date
  const last = history.at(-1)?.date
  const historyDays = first && last ? Math.round((Date.parse(last) - Date.parse(first)) / 86_400_000) : 0
  const stats = snap ? analyse(snap, days) : null
  const top = snap ? [...snap.posts].sort((a, b) => (b.reach ?? 0) - (a.reach ?? 0)) : []
  // Anchored to the snapshot, so a missed refresh doesn't quietly shrink the window.
  // Posts whose insights failed have no reach — missing is not zero, so they are left out.
  const cutoff = Date.parse(snap?.captured_at ?? '') - BEST_DAYS * 86_400_000
  const best = top.filter(p => p.reach !== undefined && Date.parse(p.timestamp) >= cutoff)
  return {
    snap,
    stats,
    followers: Number(snap?.profile?.followers_count ?? 0),
    history,
    historyDays,
    top,
    best,
    view: account ? readAudienceView(account, Number(snap?.profile?.followers_count ?? 0)) : null,
    daily,
  }
})

/** Countries left off the PUBLIC pages (landing reel, media kits) at Aereon's
 *  request, 6 Oct 2026 — the next country moves up. The Instagram tab still
 *  shows every country. */
const PUBLIC_HIDDEN_COUNTRIES = new Set(['IN'])

/**
 * The public country list. Each % is the country's share of the followers
 * Instagram places in a country — the sum of the (top 45) countries it reports,
 * about 91% of all followers on 6 Oct 2026 — not of every follower; the
 * Instagram tab keeps the all-followers figure. Aereon chose this base, without
 * a note on the public page (6 Oct 2026). The total is taken BEFORE hiding a
 * country, so hiding one never inflates the others.
 */
export function publicCountries<T extends { key: string; value: number; pct: number }>(list: T[]): T[] {
  const placed = list.reduce((t, c) => t + c.value, 0)
  return list
    .filter(c => !PUBLIC_HIDDEN_COUNTRIES.has(c.key))
    .map(c => ({ ...c, pct: placed ? (c.value / placed) * 100 : c.pct }))
}

/** Women and men as shares of the followers who state a gender. Instagram also reports an
 *  "unknown" group; left in the base, the public pages said 51% men beside the media kit's 61%. */
export function statedGenders(list: { key: string; value: number }[] | undefined): { women: number; men: number } | null {
  const of = (key: string) => list?.find(g => g.key === key)?.value ?? 0
  const stated = of('F') + of('M')
  if (!stated) return null
  const women = Math.round((of('F') / stated) * 100)
  return { women, men: 100 - women }
}

/** A public share: one decimal below 10% (2.6%), whole numbers above (61%). */
export const sharePct = (pct: number) => (pct < 10 ? pct.toFixed(1) : String(Math.round(pct)))
