import { DETACHED_SCRIPT } from './detached-script'

/** The argument vector that opens `url` with the first of `openers` found, detached (see DETACHED_SCRIPT). */
export function detachedArgv(url: string, openers: readonly string[]): readonly string[] {
  return ['sh', '-c', DETACHED_SCRIPT, 'sh', url, ...openers]
}
