import type { Platform } from '../platform/platform.types'
import { detachedArgv } from './detached-argv'
import { LINUX_OPENERS, WSL_OPENERS } from './opener-candidates'

/**
 * The program that opens a URL in the default browser, per platform, as an argument vector. macOS's
 * `open` and Windows' protocol handler hand over and return at once; the freedesktop openers are
 * started detached. Windows never goes through `cmd /c start`, so no shell ever parses the URL.
 */
const OPENERS: Readonly<Record<Platform, (url: string) => readonly string[]>> = {
  mac: (url) => ['open', url],
  linux: (url) => detachedArgv(url, LINUX_OPENERS),
  wsl: (url) => detachedArgv(url, WSL_OPENERS),
  windows: (url) => ['rundll32', 'url.dll,FileProtocolHandler', url],
}

export function openerArgv(platform: Platform, url: string): readonly string[] {
  return OPENERS[platform](url)
}
