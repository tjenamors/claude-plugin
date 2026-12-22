import type { StateHost } from './state-host.types'

/**
 * Claims this session's one chance to autostart. `session.start` runs again on every reload of the
 * mod (a settings change, an update, a respawn), but `$.state` lives as long as the session, so only
 * the first start in a session gets `true`; a start racing it loses on the version check.
 */
export async function claimAutostart($: StateHost): Promise<boolean> {
  const { value, version } = await $.state.get({ plugin: 'tjenamors', key: 'radioAutostartClaimed' })
  if (value === true) return false
  const { isSet } = await $.state.set({ plugin: 'tjenamors', key: 'radioAutostartClaimed' }, true, {
    ifVersion: version,
  })
  return isSet
}
