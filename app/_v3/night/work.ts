// 👉 What the Night and gold client pages show of Aereon's work, carried over from the slide deck
// (public/mediakit/index.html): same posts, services and brand names. Covers are saved locally, so nothing
// expires. View counts were read on the posts in October 2026 (WORK_AS_OF) — say so wherever they show.
// No amounts and no private client detail: only posts and brands already public.

export const WORK_AS_OF = 'October 2026'

export type Work = { id: string; views: string; title: string; line: string }
export const post = (id: string) => `https://www.instagram.com/p/${id}/`
export const cover = (id: string) => `/mediakit/img/posts/${id}.jpg`

/** The lead piece, then six across tech, travel and events — strongest first. */
export const LEAD: Work = { id: 'DcisOenTazA', views: '1.13M', title: 'Merdeka countdown', line: 'KL skyline from the air' }
export const WORK: Work[] = [
  { id: 'DN7TF5Pk_wB', views: '537K', title: 'KL Tower fireworks', line: 'Merdeka 2025' },
  { id: 'DOswfGSk69c', views: '244K', title: 'Samsung Galaxy S25 FE', line: 'Malaysia Day in KL' },
  { id: 'DN-RN5ik1cq', views: '148K', title: 'Dubai', line: 'Places to explore' },
  { id: 'DUSV9BHkwXD', views: '83K', title: 'HONOR Magic8 Pro', line: 'Places to explore in KL' },
  { id: 'Dd8M5MfTqp6', views: '82K', title: 'adidas F1 activation', line: 'KLCC' },
  { id: 'DZeRAwVk3Ca', views: '52K', title: 'Brunei', line: 'Through my lens' },
]

export const SERVICES: { name: string; line: string; brands: string }[] = [
  { name: 'Tech reviews', line: 'Launch reels, real-world camera tests and side-by-side comparisons.', brands: 'Samsung, Huawei, HONOR, Google Pixel, Xiaomi, vivo' },
  { name: 'Travel', line: 'Destination guides, hotel stays and attractions across Asia and the Middle East.', brands: 'Tourism Malaysia, Dubai, Brunei, Singapore, Hyatt' },
  { name: 'Drone', line: 'Landmark lightings, drone shows, fireworks and brand activations.', brands: 'KLCC, adidas, Public Bank, KL Tower, Lazada' },
  { name: 'Production', line: 'Concept, shoot and edit for content your own channels publish.', brands: 'W Kuala Lumpur, PlayStation, Genting Highlands' },
  { name: 'Events', line: 'Launches, roadshows and fairs, posted while people can still join.', brands: 'CelcomDigi, ASUS, MOG Eyewear' },
]
