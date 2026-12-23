// The daily Instagram archive step (lib/ig-fetch.ts): fills a gap in ig_posts and adds finished
// 30-day windows, and never saves part of a listing.
import test from 'node:test'
import assert from 'node:assert/strict'
import { archivePosts, archivePeriods, refreshArchive } from '../lib/ig-fetch.ts'

const DAY = 86_400_000
const iso = t => new Date(t).toISOString()

/** A stand-in for Supabase: one stored newest value, and every upsert kept. */
function fakeDb(row) {
  const saved = []
  const q = { select: () => q, not: () => q, order: () => q, limit: async () => ({ data: row ? [row] : [], error: null }) }
  return { saved, from: () => ({ ...q, upsert: async r => (saved.push(...[r].flat()), { error: null }) }) }
}
/** Instagram's media list, newest first: one post a day back from `now`. */
const media = (now, count, breakAt = Infinity) => async (_slug, args) => {
  const start = Number(args.after ?? 0)
  if (start >= breakAt) return { data: { data: [] } }
  const data = Array.from({ length: Math.min(args.limit, count - start) }, (_, i) => ({ id: start + i, timestamp: iso(now - (start + i) * DAY), permalink: `https://x/reel/c${start + i}/` }))
  const next = start + data.length
  return { data: { data, paging: next < count ? { cursors: { after: String(next) } } : {} } }
}

test('archivePosts reads back past the newest stored post, so a long gap is filled', async () => {
  const now = Date.UTC(2026, 11, 23)
  const db = fakeDb({ posted_at: iso(now - 76 * DAY) })
  await archivePosts(media(now, 400), db, 'u')
  const oldest = Math.min(...db.saved.map(r => Date.parse(r.posted_at)))
  assert.ok(oldest < now - 83 * DAY, 'reaches the stored post plus the week of overlap')
  assert.equal(db.saved[0].shortcode, 'c0')
  assert.equal(db.saved[0].likes, null, 'a hidden like count is missing, not 0')
})

test('archivePosts saves nothing when the listing is cut short', async () => {
  const now = Date.UTC(2026, 11, 23)
  const db = fakeDb({ posted_at: iso(now - 76 * DAY) })
  await assert.rejects(archivePosts(media(now, 400, 24), db, 'u'), /empty page/)
  assert.equal(db.saved.length, 0)
  const far = fakeDb({ posted_at: iso(now - 900 * DAY) })
  await assert.rejects(archivePosts(media(now, 2000), far, 'u'), /ig:backfill/)
  assert.equal(far.saved.length, 0)
})

const split = { total_value: { breakdowns: [{ results: [{ dimension_values: ['FOLLOWER'], value: 1 }, { dimension_values: ['NON_FOLLOWER'], value: 9 }] }] } }
const insights = async (_s, a) => ({ data: { data: a.breakdown ? a.metric.map(name => ({ name, ...split })) : a.metric.map(name => ({ name, total_value: { value: 10 } })) } })

test('archivePeriods adds only finished windows, back to back', async () => {
  const until = Date.UTC(2026, 9, 7)
  const db = fakeDb({ until: iso(until) })
  assert.equal(await archivePeriods(insights, db, 'u', until + 77 * DAY), 2)
  assert.deepEqual(db.saved.map(r => [r.since, r.until]), [[iso(until), iso(until + 30 * DAY)], [iso(until + 30 * DAY), iso(until + 60 * DAY)]])
  assert.equal(await archivePeriods(insights, fakeDb({ until: iso(until) }), 'u', until + 31 * DAY), 0, 'waits for Instagram to finish counting')
})

test('a window with an empty format split or a missing total is asked for again, not stored', async () => {
  const until = Date.UTC(2026, 9, 7)
  const partial = [
    async (s, a) => (a.breakdown === 'media_product_type' ? { data: { data: [] } } : insights(s, a)),
    async (s, a) => { const r = await insights(s, a); if (!a.breakdown) r.data.data = r.data.data.filter(x => x.name !== 'views'); return r },
  ]
  for (const exec of partial) {
    const db = fakeDb({ until: iso(until) })
    await assert.rejects(archivePeriods(exec, db, 'u', until + 40 * DAY), /left out part/)
    assert.equal(db.saved.length, 0)
  }
})

test('a window with a missing split is not stored, and the refresh carries on with a warning', async () => {
  const db = fakeDb({ until: iso(Date.now() - 40 * DAY), posted_at: iso(Date.now()) })
  const r = await refreshArchive(async (s, a) => (a.breakdown === 'follow_type' ? { data: { data: [] } } : s.includes('MEDIA') ? { successful: false, error: 'rate limit' } : insights(s, a)), db, 'u')
  assert.equal(db.saved.length, 0)
  assert.equal(r.warnings.length, 2)
})
