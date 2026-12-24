import type { PlatformId } from '@/lib/v3/platforms'
import { cover, post } from './work'

// 👉 The posts the results page leads with. Views were read on each platform on RESULTS_AS_OF, from the
// posts of the 12 months before it. Aereon's own public posts only; no client is named as one.

export const RESULTS_AS_OF = '24 December 2026'

/** The biggest post of the year on each platform. */
export const BIGGEST: Partial<Record<PlatformId, { views: string; title: string; when: string; url: string }>> = {
  tt: { views: '3.7M', title: 'Ombak KLCC, a week before the mall opened', when: 'Video, August 2026', url: 'https://www.tiktok.com/@aereon.wong/video/7673319956125191445' },
  fb: { views: '1.5M', title: 'Kuala Lumpur glowing red for Chinese New Year', when: 'Photo, February 2026', url: 'https://www.facebook.com/1868111391229029/posts/1659016448805192' },
  ig: { views: '1.1M', title: 'Merdeka countdown over the KL skyline', when: 'Photo, August 2026', url: post('DcisOenTazA') },
}

export type Story = { title: string; when: string; views: Partial<Record<PlatformId, number>> }
/** One video each, posted to more than one platform. Views of that video on each, added up. */
export const STORIES: Story[] = [
  { title: 'Twin Towers light up for Merdeka', when: 'August 2026', views: { ig: 687701, tt: 588554, fb: 440391 } },
  { title: 'Snow falls at KLCC', when: 'November 2026', views: { ig: 371055, fb: 299182, tt: 217151 } },
  { title: 'Twin Towers turn teal', when: 'September 2026', views: { ig: 425075, fb: 207983 } },
]
export const STORY_COVER = { src: cover('DcpsQK_Tw9k'), alt: 'The Petronas Twin Towers lit in the colours of the Malaysian flag, filmed from above' }
