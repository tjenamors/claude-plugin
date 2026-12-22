import { matchesName } from './matches-name.mjs'

/**
 * The files of the flat release: those under an included top-level entry, minus each mod's excluded entries
 * (matched on the first path segment inside the mod). `.gitmodules` is never part of it.
 */
export function releaseFiles(paths, { include, modsRoot, modExclude }) {
  const modsPrefix = `${modsRoot}/`
  return paths.filter((path) => {
    const top = path.split('/')[0]
    if (path === '.gitmodules' || !include.includes(top)) return false
    if (!path.startsWith(modsPrefix)) return true
    const [, inMod] = path.slice(modsPrefix.length).split('/')
    return inMod === undefined || !matchesName(inMod, modExclude)
  })
}
