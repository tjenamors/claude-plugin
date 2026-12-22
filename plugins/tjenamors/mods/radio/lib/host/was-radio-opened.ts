import type { StateHost } from './state-host.types'

/** True once the mod has opened the radio in this session (by /tjenamors:radio, autostart or a favorite). */
export async function wasRadioOpened($: StateHost): Promise<boolean> {
  return (await $.state.get({ plugin: 'tjenamors', key: 'radioOpened' })).value === true
}
