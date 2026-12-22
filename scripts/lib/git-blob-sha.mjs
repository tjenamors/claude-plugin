import { createHash } from 'node:crypto'

/** Git's object id (SHA-1) of a file's bytes as a blob. */
export function gitBlobSha(content) {
  return createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex')
}
