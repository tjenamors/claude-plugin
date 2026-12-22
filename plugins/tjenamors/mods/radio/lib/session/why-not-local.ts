import { LOCAL_SURFACES } from '../config/local-surfaces'
import type { HostEnv } from '../host/host-env.types'

/**
 * Why a browser opened here would not be seen by the person, or `undefined` when it would: the
 * session must be drawn on this computer (a terminal, the desktop app or VS Code, not only a phone)
 * and must not be a login from another computer over SSH.
 */
export function whyNotLocal(surfaces: readonly string[], env: HostEnv): string | undefined {
  if (!surfaces.some((surface) => LOCAL_SURFACES.has(surface))) return 'the session is not shown on this computer'
  if (env.sshConnection || env.sshTty) return 'the session runs over SSH'
  return undefined
}
