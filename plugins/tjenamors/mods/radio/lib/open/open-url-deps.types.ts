import type { Platform } from '../platform/platform.types'
import type { RunCommand } from '../process/run-command.types'

/** What opening a URL needs from outside: a way to run a program, and the platform to pick it for. */
export type OpenUrlDeps = {
  readonly run: RunCommand
  readonly platform: Platform
}
