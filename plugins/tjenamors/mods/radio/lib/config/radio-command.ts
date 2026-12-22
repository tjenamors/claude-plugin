import { STATION_NAME } from './station-name'

/**
 * The slash command the mod serves: `/tjenamors:radio`. `commands/radio.md` declares it; the engine names a
 * plugin's command `<plugin>:<name>`, and the mod's `command.run` hook answers it. A bare `/radio` cannot be
 * the mod's: it is Claude Code's own, and registering it is refused.
 */
export const RADIO_COMMAND = {
  name: 'tjenamors:radio',
  description: `Open ${STATION_NAME} in your web browser`,
} as const
