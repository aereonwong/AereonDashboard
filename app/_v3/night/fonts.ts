import { Big_Shoulders, Geist } from 'next/font/google'

// 👉 Night and gold's type: Big Shoulders for the name and headline figures only, Geist for the rest.
const display = Big_Shoulders({ subsets: ['latin'], axes: ['opsz'], variable: '--f-big', display: 'swap', adjustFontFallback: false })
const geist = Geist({ subsets: ['latin'], variable: '--f-geist', display: 'swap' })

export const nightFonts = `${display.variable} ${geist.variable}`
