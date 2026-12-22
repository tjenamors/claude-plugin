/**
 * The plugin's `types/index.d.ts`. The validator reads the state types only from that real file, so the mod's
 * own file is copied. Each mod augments `PluginState.tjenamors`; two such declarations would conflict, so more
 * than one mod with types needs a merged declaration that this does not write yet.
 */
export function renderTypes(mods, header) {
  const typed = mods.filter((mod) => mod.types !== null)
  if (typed.length === 0) return null
  if (typed.length > 1) {
    throw new Error(`more than one mod declares state types (${typed.map((mod) => mod.name).join(', ')}): merge them by hand`)
  }
  const [mod] = typed
  return `${header}\n// Source: mods/${mod.name}/types/index.d.ts\n\n${mod.types}`
}
