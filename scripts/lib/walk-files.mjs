/** Every file under a folder, as sorted paths relative to it; `.git` (folder or submodule file) is left out. */
export async function walkFiles(root, { readdir }, prefix = '') {
  const files = []
  const dir = prefix ? `${root}/${prefix}` : root
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === '.git') continue
    const path = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) files.push(...(await walkFiles(root, { readdir }, path)))
    else files.push(path)
  }
  return files.sort()
}
