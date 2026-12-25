import { Geist } from 'next/font/google'
import { nightDisplay } from './display'

// 👉 Night and gold's type on the client pages: Big Shoulders for the name and headline figures, Geist for the rest.
const geist = Geist({ subsets: ['latin'], variable: '--f-geist', display: 'swap' })

export const nightFonts = `${nightDisplay} ${geist.variable}`
