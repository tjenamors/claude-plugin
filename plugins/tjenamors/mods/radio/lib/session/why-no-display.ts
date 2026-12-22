import type { HostEnv } from '../host/host-env.types'
import type { Platform } from '../platform/platform.types'

/** Why there is no screen to show a browser on, or `undefined`: only a Linux without X11 or Wayland lacks one. */
export function whyNoDisplay(platform: Platform, env: HostEnv): string | undefined {
  return platform === 'linux' && !env.display && !env.waylandDisplay ? 'no graphical display' : undefined
}
