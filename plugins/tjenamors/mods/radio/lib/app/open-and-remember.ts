import { markRadioOpened } from '../host/mark-radio-opened'
import type { StateHost } from '../host/state-host.types'
import type { OpenOutcome } from '../open/open-outcome.types'
import { createHostRadio } from './create-host-radio'
import type { RadioHost } from './radio-host.types'

/** Opens the radio and, when it opened, remembers that for the session. Every way of opening goes through here. */
export async function openAndRemember($: RadioHost & StateHost): Promise<OpenOutcome> {
  const outcome = await createHostRadio($).attempt()
  if (outcome.isOpened) await markRadioOpened($)
  return outcome
}
