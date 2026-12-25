import { cookies } from 'next/headers'

// 👉 Which version of the app to draw.
//
// Three dashboard versions live side by side and are chosen per device in
// Settings, in a cookie so the server can read the choice before it draws:
//   · v1 — the original creator view
//   · v2 — the operating picture
//   · v3 — the creator studio, a whole-app redesign in Studio Standard (the default
//     since 2 Oct 2026 — the version Aereon works on). Its other worlds, Contact
//     Sheet and Flight HUD, were removed on 3 Oct 2026.

//   · v4 — v3's pages in the Night and gold look (24 Dec 2026): version stays 'v3', look is 'night'.

import { type Look, type Pick, type Version, type World } from './catalog'
export { VERSIONS, WORLDS, type Look, type Pick, type Version, type World } from './catalog'

const isVersion = (v: string | undefined): v is Version => v === 'v1' || v === 'v2' || v === 'v3'

/** The version this device asked for. Anything unrecognised means v3. */
export async function readVersion(): Promise<{ version: Version; world: World; look: Look; pick: Pick }> {
  try {
    const jar = await cookies()
    const v = jar.get('cfo-dash')?.value
    if (v === 'v4') return { version: 'v3', world: 'canon', look: 'night', pick: 'v4' }
    const version = isVersion(v) ? v : 'v3'
    return { version, world: 'canon', look: 'studio', pick: version } // an old cfo-v3 cookie is ignored
  } catch {
    return { version: 'v3', world: 'canon', look: 'studio', pick: 'v3' }
  }
}
