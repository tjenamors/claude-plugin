import type { HostEnv } from '../host/host-env.types'
import type { RunCommand } from '../process/run-command.types'

/** What the radio needs from outside: run a program, read the environment, see where the session is drawn. */
export type RadioDeps = {
  readonly run: RunCommand
  readonly readEnv: () => Promise<HostEnv>
  readonly readSurfaces: () => Promise<readonly string[]>
}
