// 👉 Results by platform, for clients: the second page of the Night and gold media kit, public only while
// Settings → Client media kit is on "Night and gold". Highlights only, never daily or typical-post figures.
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { readSite } from '@/lib/v3/site'
import { signedIn } from '@/lib/auth'
import { readYearResults } from '@/lib/social-totals'
import Results from '@/app/_v3/night/Results'

export const dynamic = 'force-dynamic'

const TITLE = 'Results by platform, Aereon Wong'
const DESCRIPTION = 'What Aereon Wong’s posts do on Instagram, Facebook and TikTok: views, followers and the biggest posts of the year.'
const image = { url: '/mediakit/og-night.jpg', width: 1200, height: 630, alt: 'Aereon Wong media kit' }

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/mediakit/results' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/mediakit/results', type: 'website', images: [image] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [image.url] },
}

export default async function Page() {
  const [site, year] = await Promise.all([readSite(), readYearResults()])
  const live = site.deck === 'night'
  if (!live && !(await signedIn())) redirect('/mediakit/index.html')
  return <Results year={year} preview={!live} />
}
