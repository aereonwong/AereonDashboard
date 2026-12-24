// 👉 What the Night and gold media kit says about the audience — pure, so tests load it directly.
// Client pages show highlights only (Aereon, 24 Dec 2026): no daily figures, no typical-post or
// posting-rate numbers. Nothing here is estimated; a figure that was not read is left out.

export type AgeShare = { key: string; pct: number }
export type AgeGroup = { id: string; label: string; people: number; core: boolean }

const GROUPS: { id: string; label: string; keys: string[]; core: boolean }[] = [
  { id: '18', label: '18 to 24', keys: ['18-24'], core: false },
  { id: '25', label: '25 to 34', keys: ['25-34'], core: true },
  { id: '35', label: '35 to 44', keys: ['35-44'], core: true },
  { id: '45', label: '45 to 54', keys: ['45-54'], core: false },
]

/**
 * One hundred followers by age, in whole people that always add up to 100 (largest remainder).
 * Every age outside the four groups, and any share Instagram leaves out, is "Other".
 * Null when Instagram gave no ages.
 */
export function hundredPeople(ages: AgeShare[]): AgeGroup[] | null {
  if (!ages.length) return null
  const of = (keys: string[]) => ages.filter(a => keys.includes(a.key)).reduce((t, a) => t + a.pct, 0)
  const raw = GROUPS.map(g => ({ ...g, pct: of(g.keys) }))
  const all = [...raw, { id: 'other', label: 'Other ages', keys: [], core: false, pct: Math.max(0, 100 - raw.reduce((t, g) => t + g.pct, 0)) }]
  const sum = all.reduce((t, g) => t + g.pct, 0)
  if (!sum) return null
  const exact = all.map(g => (g.pct / sum) * 100)
  const people = exact.map(Math.floor)
  const order = exact.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0])
  for (let left = 100 - people.reduce((t, n) => t + n, 0), k = 0; left > 0; left--, k++) people[order[k][1]]++
  return all.map((g, i) => ({ id: g.id, label: g.label, core: g.core, people: people[i] })).filter(g => g.people > 0)
}

/** How many of the hundred are in the core ages, 25 to 44. */
export const corePeople = (groups: AgeGroup[]) => groups.filter(g => g.core).reduce((t, g) => t + g.people, 0)

/** The sections of the Night and gold kit, in order: what the tracker reports and Site analytics lists.
 *  'results' is its second page, /mediakit/results. */
export const KIT_PARTS = [
  ['cover', 'Cover'], ['numbers', 'Numbers'], ['work', 'Work'], ['audience', 'Audience'],
  ['services', 'What you can book'], ['brands', 'Brands'], ['contact', 'Contact'], ['results', 'Results page'],
] as const
