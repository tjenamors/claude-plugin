import type { EnvHost } from '../host/env-host.types'
import type { SurfacesHost } from '../host/surfaces-host.types'
import type { ProcessHost } from '../process/process-host.types'

/** The part of the engine's `$` the radio runs on. */
export type RadioHost = ProcessHost & EnvHost & SurfacesHost
