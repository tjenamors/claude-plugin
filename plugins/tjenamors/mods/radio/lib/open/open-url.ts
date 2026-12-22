import { errorMessage } from '../util/error-message'
import { describeExit } from './describe-exit'
import { isWebUrl } from './is-web-url'
import type { OpenOutcome } from './open-outcome.types'
import type { OpenUrlDeps } from './open-url-deps.types'
import { openerArgv } from './opener-argv'

/** Opens `url` in the default browser. Never rejects: every failure is an outcome with its reason. */
export async function openUrl({ run, platform }: OpenUrlDeps, url: string): Promise<OpenOutcome> {
  if (!isWebUrl(url)) return { isOpened: false, url, reason: 'not an https URL' }
  const argv = openerArgv(platform, url)
  try {
    const result = await run(argv)
    return result.exitCode === 0 ? { isOpened: true, url } : { isOpened: false, url, reason: describeExit(argv, result) }
  } catch (error) {
    return { isOpened: false, url, reason: errorMessage(error) }
  }
}
