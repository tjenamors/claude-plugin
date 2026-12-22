import { listMods } from './list-mods.mjs'
import { readMod } from './read-mod.mjs'
import { mergeUserConfig } from './merge-user-config.mjs'
import { unprefixedKeys } from './unprefixed-keys.mjs'
import { renderTypes } from './render-types.mjs'
import { applyUserConfig } from './apply-user-config.mjs'

async function readOrNull(path, readFile) {
  try {
    return await readFile(path, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

/**
 * What the plugin's generated files should hold, from its mods: { changes: [{ path, current, next }], unprefixed }.
 * Only files whose text differs are listed; `next` null means the file should not exist.
 */
export async function syncPlan({ pluginDir, modsDir, header }, fs) {
  const modsPath = `${pluginDir}/${modsDir}`
  const mods = await Promise.all((await listMods(modsPath, fs)).map((name) => readMod(modsPath, name, fs)))

  const manifestPath = `${pluginDir}/.claude-plugin/plugin.json`
  const typesPath = `${pluginDir}/types/index.d.ts`
  const manifest = await fs.readFile(manifestPath, 'utf8')
  const wanted = [
    { path: manifestPath, current: manifest, next: applyUserConfig(manifest, mergeUserConfig(mods)) },
    { path: typesPath, current: await readOrNull(typesPath, fs.readFile), next: renderTypes(mods, header) },
  ]
  return {
    changes: wanted.filter((file) => file.current !== file.next),
    unprefixed: mods.map((mod) => ({ mod: mod.name, keys: unprefixedKeys(mod) })).filter((entry) => entry.keys.length > 0),
  }
}
