/** The settings of a mod that break the rule "every key starts with the mod name" (radioAutostart, not autostart). */
export function unprefixedKeys(mod) {
  return Object.keys(mod.userConfig).filter((key) => !(key.startsWith(mod.name) && key.length > mod.name.length))
}
