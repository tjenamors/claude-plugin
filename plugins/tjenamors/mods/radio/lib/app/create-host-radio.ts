import { RUN_TIMEOUT_MS } from '../config/run-timeout'
import { readHostEnv } from '../host/read-host-env'
import { createHostRunner } from '../process/create-host-runner'
import { createRadio } from './create-radio'
import type { RadioHost } from './radio-host.types'
import type { Radio } from './radio.types'

/** The radio wired to the engine's host: what a hook builds from its `$`. */
export function createHostRadio($: RadioHost): Radio {
  return createRadio({
    run: createHostRunner($, RUN_TIMEOUT_MS),
    readEnv: () => readHostEnv($),
    readSurfaces: () => $.session.surfaces(),
  })
}
