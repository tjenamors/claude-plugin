import type { HostEnv } from '../host/host-env.types'
import type { RunCommand } from '../process/run-command.types'
import { parseUname } from './parse-uname'
import type { Platform } from './platform.types'
import { UNAME_ARGV } from './uname-argv'

/**
 * Finds the platform. Windows and WSL say so in the environment, which is a positive sign; otherwise
 * `uname -s` tells macOS from the rest. A uname that cannot start or fails proves nothing, so the
 * freedesktop way is tried and its own error, if any, reaches the person.
 */
export async function detectPlatform(run: RunCommand, env: HostEnv): Promise<Platform> {
  if (env.os === 'Windows_NT') return 'windows'
  if (env.wslDistro) return 'wsl'
  try {
    const { exitCode, stdout } = await run(UNAME_ARGV)
    return exitCode === 0 ? parseUname(stdout) : 'linux'
  } catch {
    return 'linux'
  }
}
