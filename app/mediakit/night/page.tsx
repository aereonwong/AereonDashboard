// 👉 The Night and gold media kit — what aereonwong.com/mediakit shows when Settings → Client media kit
// is on "Night and gold" (proxy.ts sends /mediakit here). The slide deck in public/mediakit stays as the
// other choice. Until it is switched on, only a signed-in person can open this address.
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { readSite } from '@/lib/v3/site'
import { signedIn } from '@/lib/auth'
import { readAudience } from '@/lib/v3/audience'
import { socialTotals } from '@/lib/social-totals'
import NightKit from '@/app/_v3/night/NightKit'

export const dynamic = 'force-dynamic'

const TITLE = 'Aereon Wong Media Kit'
const DESCRIPTION = 'Tech and travel content creator in Kuala Lumpur. Audience, best work, services and brands, and how to book.'
const image = { url: '/mediakit/og-night.jpg', width: 1200, height: 630, alt: 'Aereon Wong media kit' }

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/mediakit' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/mediakit', type: 'website', images: [image] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [image.url] },
}

export default async function Page() {
  const [site, audience, totals] = await Promise.all([readSite(), readAudience(), socialTotals()])
  const live = site.deck === 'night'
  if (!live && !(await signedIn())) redirect('/mediakit/index.html') // the deck itself, so a failed read here can never loop
  return <NightKit audience={audience} totals={totals} preview={!live} />
}
