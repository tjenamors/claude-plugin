import { gitBlobSha } from './git-blob-sha.mjs'
import { retry } from './retry.mjs'

/**
 * Makes `files` ([{ path, content: Buffer }]) the next commit of `branch` in `repo` ("owner/name") through the
 * GitHub REST API, so the commit is made (and signed) by GitHub for the token's owner. The branch keeps its own
 * history: the new commit's parent is the branch's last commit, or none when the branch does not exist yet.
 * `api(method, path, body)` resolves to the parsed response and rejects with `status` on an HTTP error. GitHub can
 * refuse a commit on a tree it has only just made (HTTP 422, "Tree SHA does not exist"); the commit is then tried
 * again after each of `delays` (ms), waited through `sleep(ms)`.
 */
export async function publishRelease({ repo, branch, message, files, dryRun }, { api, delays = [], sleep }) {
  const base = `repos/${repo}/git`
  const head = await branchHead(`${base}/ref/heads/${branch}`, api)
  const previous = head ? await treeBlobs(base, head, api) : new Map()

  const shas = files.map((file) => gitBlobSha(file.content))
  const changed = files.filter((file, i) => previous.get(file.path) !== shas[i])
  const paths = new Set(files.map((file) => file.path))
  const removed = [...previous.keys()].filter((path) => !paths.has(path)).length
  const summary = { first: !head, changed: changed.length, removed }

  if (head && changed.length === 0 && removed === 0) return { published: false, ...summary }
  if (dryRun) return { published: false, ...summary, dryRun: true }

  for (const file of changed) {
    await api('POST', `${base}/blobs`, { content: file.content.toString('base64'), encoding: 'base64' })
  }
  const tree = await api('POST', `${base}/trees`, {
    tree: files.map((file, i) => ({ path: file.path, mode: '100644', type: 'blob', sha: shas[i] })),
  })
  const commit = await retry(() => api('POST', `${base}/commits`, { message, tree: tree.sha, parents: head ? [head] : [] }), {
    when: (error) => error.status === 422,
    delays,
    sleep,
  })
  if (head) await api('PATCH', `${base}/refs/heads/${branch}`, { sha: commit.sha })
  else await api('POST', `${base}/refs`, { ref: `refs/heads/${branch}`, sha: commit.sha })
  return { published: true, ...summary, commit: commit.sha }
}

async function branchHead(path, api) {
  try {
    return (await api('GET', path)).object.sha
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

async function treeBlobs(base, head, api) {
  const commit = await api('GET', `${base}/commits/${head}`)
  const listing = await api('GET', `${base}/trees/${commit.tree.sha}?recursive=1`)
  if (listing.truncated) throw new Error(`the tree of ${head} is too large to list (truncated)`)
  return new Map(listing.tree.filter((entry) => entry.type === 'blob').map((entry) => [entry.path, entry.sha]))
}
