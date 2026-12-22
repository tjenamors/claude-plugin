import { FAVORITE_FIELDS } from './favorite-fields'
import type { RadioOptions } from './radio-options.types'

const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

/**
 * Reads the engine's option values into RadioOptions: anything but a literal `true` keeps a switch off, and
 * the favorites are the non-empty favorite fields, so there are never more than there are fields.
 */
export function readOptions(raw: Readonly<Record<string, unknown>>): RadioOptions {
  return {
    isAutostart: raw['radioAutostart'] === true,
    isNowPlaying: raw['radioNowPlaying'] === true,
    favorites: FAVORITE_FIELDS.map((field) => trimmed(raw[field])).filter(Boolean),
  }
}
