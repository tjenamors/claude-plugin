/** The plugin's userConfig: every mod's settings, in mod order. Two mods may not declare the same key. */
export function mergeUserConfig(mods) {
  const merged = {}
  const owner = {}
  for (const mod of mods) {
    for (const [key, field] of Object.entries(mod.userConfig)) {
      if (key in merged) throw new Error(`userConfig key "${key}" is declared by both ${owner[key]} and ${mod.name}`)
      merged[key] = field
      owner[key] = mod.name
    }
  }
  return merged
}
