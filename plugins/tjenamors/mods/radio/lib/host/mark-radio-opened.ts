import type { StateHost } from './state-host.types'

/** Remembers for the rest of the session that the radio was opened, so a favorite never opens a second tab. */
export async function markRadioOpened($: StateHost): Promise<void> {
  await $.state.set({ plugin: 'tjenamors', key: 'radioOpened' }, true)
}
