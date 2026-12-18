/** One mod's settings and state types, read from its own dev manifest and `types/index.d.ts`. */
export async function readMod(modsDir, name, { readFile }) {
  const manifest = JSON.parse(await readFile(`${modsDir}/${name}/.claude-plugin/plugin.json`, 'utf8'))
  let types = null
  try {
    types = await readFile(`${modsDir}/${name}/types/index.d.ts`, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  return { name, userConfig: manifest.userConfig ?? {}, types }
}
