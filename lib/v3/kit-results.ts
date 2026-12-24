// 👉 The client results page's platform split — pure, so tests load it directly. It reads the stored
// 12-month rows (social_totals, window 365) and keeps highlights only: followers, views, interactions.
import { PLATFORM, PLATFORM_ORDER, type PlatformId } from './platforms.ts'
import type { TotalsRow } from './social-math.ts'

export type PlatformResult = { id: PlatformId; name: string; followers: number | null; views: number; interactions: number | null; share: number }
export type YearResults = { views: number; day: string; platforms: PlatformResult[] }

const num = (v: number | string | null | undefined) => (v === null || v === undefined ? null : Number(v)) // bigint arrives as a string

/**
 * The year's views by platform, biggest first. Null unless the stored overall figure is whole: a total
 * missing a platform would undersell, and the 'all' row is already null when one is stale or unread.
 */
export function yearResults(rows: TotalsRow[]): YearResults | null {
  const year = rows.filter(r => Number(r.window_days) === 365)
  const all = year.find(r => r.platform === 'all')
  const total = num(all?.views)
  if (!all || !total) return null
  const platforms = PLATFORM_ORDER.flatMap(id => {
    const r = year.find(x => x.platform === id)
    const views = num(r?.views)
    return r && views ? [{ id, name: PLATFORM[id].name, followers: num(r.followers), views, interactions: num(r.interactions), share: views / total }] : []
  }).sort((a, b) => b.views - a.views)
  return platforms.length ? { views: total, day: all.day, platforms } : null
}
