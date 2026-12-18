/** The mods of a plugin: the sorted names of the directories in its mods folder. */
export async function listMods(modsDir, { readdir }) {
  const entries = await readdir(modsDir, { withFileTypes: true })
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
}
