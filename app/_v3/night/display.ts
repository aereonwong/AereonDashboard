import { Big_Shoulders } from 'next/font/google'

// 👉 Night and gold's headline face, for names and big figures only. One loader, shared by the client
// pages (fonts.ts) and the app's v4 look (Shell.tsx).
const display = Big_Shoulders({ subsets: ['latin'], axes: ['opsz'], variable: '--f-big', display: 'swap', adjustFontFallback: false })
export const nightDisplay = display.variable
