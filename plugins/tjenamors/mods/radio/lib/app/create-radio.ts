import { SITE_URL } from '../config/site-url'
import type { OpenOutcome } from '../open/open-outcome.types'
import { openUrl } from '../open/open-url'
import { detectPlatform } from '../platform/detect-platform'
import { whyNoDisplay } from '../session/why-no-display'
import { whyNotLocal } from '../session/why-not-local'
import type { RadioDeps } from './radio-deps.types'
import type { Radio } from './radio.types'

/**
 * Composes the radio: open the site only where the person would see the browser (drawn on this
 * computer, not over SSH, a screen to show on), on the platform's own opener, and say how it went.
 */
export function createRadio({ run, readEnv, readSurfaces }: RadioDeps, url: string = SITE_URL): Radio {
  const attempt = async (): Promise<OpenOutcome> => {
    const env = await readEnv()
    const notLocal = whyNotLocal(await readSurfaces(), env)
    if (notLocal) return { isOpened: false, url, reason: notLocal }
    const platform = await detectPlatform(run, env)
    const noDisplay = whyNoDisplay(platform, env)
    if (noDisplay) return { isOpened: false, url, reason: noDisplay }
    return openUrl({ run, platform }, url)
  }
  return { attempt }
}
