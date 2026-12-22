import { dirname } from 'node:path/posix'

/** Copies each relative path from one folder to another, making parent folders as needed. */
export async function copyFiles(paths, { from, to }, { mkdir, copyFile }) {
  for (const path of paths) {
    await mkdir(dirname(`${to}/${path}`), { recursive: true })
    await copyFile(`${from}/${path}`, `${to}/${path}`)
  }
}
