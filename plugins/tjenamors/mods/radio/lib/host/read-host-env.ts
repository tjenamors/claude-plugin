import type { EnvHost } from './env-host.types'
import type { HostEnv } from './host-env.types'

/**
 * Reads the variables the mod decides by. The engine wants each name as a literal at the call
 * (`claude plugin validate` lists them), so they are spelled out here rather than looped over.
 */
export async function readHostEnv($: EnvHost): Promise<HostEnv> {
  const [os, wslDistro, sshConnection, sshTty, display, waylandDisplay] = await Promise.all([
    $.env.get('OS'),
    $.env.get('WSL_DISTRO_NAME'),
    $.env.get('SSH_CONNECTION'),
    $.env.get('SSH_TTY'),
    $.env.get('DISPLAY'),
    $.env.get('WAYLAND_DISPLAY'),
  ])
  return { os, wslDistro, sshConnection, sshTty, display, waylandDisplay }
}
