import { test } from 'node:test'
import assert from 'node:assert/strict'

import { matchesName } from '../lib/matches-name.mjs'
import { walkFiles } from '../lib/walk-files.mjs'
import { releaseFiles } from '../lib/release-files.mjs'
import { copyFiles } from '../lib/copy-files.mjs'
import { publishRelease } from '../lib/publish-release.mjs'
import { gitBlobSha } from '../lib/git-blob-sha.mjs'
import { retry } from '../lib/retry.mjs'

/** A directory listing over { path: text }, as readdir with withFileTypes. */
function memoryReaddir(files) {
  return async (dir) => {
    const prefix = dir === '.' ? '' : `${dir}/`
    const names = new Map()
    for (const path of Object.keys(files)) {
      if (!path.startsWith(prefix)) continue
      const [name, ...rest] = path.slice(prefix.length).split('/')
      names.set(name, names.get(name) || rest.length > 0)
    }
    return [...names].map(([name, isDir]) => ({ name, isDirectory: () => isDir }))
  }
}

test('matchesName matches exact names and trailing-* prefixes', () => {
  assert.equal(matchesName('test', ['test']), true)
  assert.equal(matchesName('tsconfig.node.json', ['tsconfig*']), true)
  assert.equal(matchesName('lib', ['test', 'tsconfig*']), false)
})

test('walkFiles lists every file under a folder, sorted, without .git', async () => {
  const readdir = memoryReaddir({ 'a/x.md': '', 'a/b/y.ts': '', 'a/.git': '', 'a/b/.git/HEAD': '' })
  assert.deepEqual(await walkFiles('a', { readdir }), ['b/y.ts', 'x.md'])
})

const repo = [
  '.claude-plugin/marketplace.json',
  '.github/workflows/ci.yml',
  '.gitmodules',
  'README.md',
  'package.json',
  'plugins/tjenamors/.claude-plugin/plugin.json',
  'plugins/tjenamors/types/index.d.ts',
  'plugins/tjenamors/mods/radio/hooks/register.ts',
  'plugins/tjenamors/mods/radio/lib/a.ts',
  'plugins/tjenamors/mods/radio/test/a.spec.ts',
  'plugins/tjenamors/mods/radio/tsconfig.test.json',
  'plugins/tjenamors/mods/radio/LICENSE',
]

test('releaseFiles keeps the included top-level entries and drops excluded entries of each mod', () => {
  const files = releaseFiles(repo, {
    include: ['.claude-plugin', 'plugins', 'README.md'],
    modsRoot: 'plugins/tjenamors/mods',
    modExclude: ['test', 'tsconfig*'],
  })
  assert.deepEqual(files, [
    '.claude-plugin/marketplace.json',
    'README.md',
    'plugins/tjenamors/.claude-plugin/plugin.json',
    'plugins/tjenamors/types/index.d.ts',
    'plugins/tjenamors/mods/radio/hooks/register.ts',
    'plugins/tjenamors/mods/radio/lib/a.ts',
    'plugins/tjenamors/mods/radio/LICENSE',
  ])
})

test('releaseFiles never keeps .gitmodules, even when included', () => {
  assert.deepEqual(releaseFiles(['.gitmodules'], { include: ['.gitmodules'], modsRoot: 'm', modExclude: [] }), [])
})

test('copyFiles makes each parent folder and copies each file', async () => {
  const calls = []
  const fs = {
    mkdir: async (dir, opts) => calls.push(['mkdir', dir, opts.recursive]),
    copyFile: async (from, to) => calls.push(['copy', from, to]),
  }
  await copyFiles(['a/b.txt', 'c.txt'], { from: 'src', to: 'out' }, fs)
  assert.deepEqual(calls, [
    ['mkdir', 'out/a', true],
    ['copy', 'src/a/b.txt', 'out/a/b.txt'],
    ['mkdir', 'out', true],
    ['copy', 'src/c.txt', 'out/c.txt'],
  ])
})

test('gitBlobSha is the git object id of a blob', () => {
  // `printf hello | git hash-object --stdin`
  assert.equal(gitBlobSha(Buffer.from('hello')), 'b6fc4c620b67d95f953a5c1c1230aaab5db5a1b0')
})

/** A GitHub REST API double over a repository of { refs, commits, trees }; records each call. */
function fakeApi({ head = null, files = {} } = {}) {
  const calls = []
  const notFound = () => Object.assign(new Error('Not Found'), { status: 404 })
  const api = async (method, path, body) => {
    calls.push(`${method} ${path}`)
    if (method === 'GET' && path === 'repos/o/r/git/ref/heads/release') {
      if (!head) throw notFound()
      return { object: { sha: head } }
    }
    if (method === 'GET' && path === `repos/o/r/git/commits/${head}`) return { tree: { sha: 'tree0' } }
    if (method === 'GET' && path === 'repos/o/r/git/trees/tree0?recursive=1') {
      return { truncated: false, tree: Object.entries(files).map(([p, sha]) => ({ path: p, type: 'blob', sha })) }
    }
    if (method === 'POST' && path === 'repos/o/r/git/blobs') return { sha: gitBlobSha(Buffer.from(body.content, 'base64')) }
    if (method === 'POST' && path === 'repos/o/r/git/trees') return { sha: 'tree1', body }
    if (method === 'POST' && path === 'repos/o/r/git/commits') return { sha: 'commit1', body }
    if (path.startsWith('repos/o/r/git/refs')) return {}
    throw new Error(`unexpected ${method} ${path}`)
  }
  return { calls, api }
}

const a = Buffer.from('a')
const b = Buffer.from('b')
const publish = (extra) => ({ repo: 'o/r', branch: 'release', message: 'release: abc', dryRun: false, ...extra })

test('publishRelease starts the branch with a root commit when it does not exist', async () => {
  const gh = fakeApi()
  const result = await publishRelease(publish({ files: [{ path: 'a.md', content: a }] }), gh)
  assert.deepEqual(result, { published: true, first: true, commit: 'commit1', changed: 1, removed: 0 })
  assert.deepEqual(gh.calls, [
    'GET repos/o/r/git/ref/heads/release',
    'POST repos/o/r/git/blobs',
    'POST repos/o/r/git/trees',
    'POST repos/o/r/git/commits',
    'POST repos/o/r/git/refs',
  ])
})

test('publishRelease uploads only changed files and commits on top of the branch', async () => {
  const gh = fakeApi({ head: 'commit0', files: { 'a.md': gitBlobSha(a), 'old.md': 'x' } })
  const result = await publishRelease(publish({ files: [{ path: 'a.md', content: a }, { path: 'b.md', content: b }] }), gh)
  assert.deepEqual(result, { published: true, first: false, commit: 'commit1', changed: 1, removed: 1 })
  assert.equal(gh.calls.filter((call) => call === 'POST repos/o/r/git/blobs').length, 1)
  assert.equal(gh.calls.at(-1), 'PATCH repos/o/r/git/refs/heads/release')
})

test('publishRelease does nothing when the branch already holds the release', async () => {
  const gh = fakeApi({ head: 'commit0', files: { 'a.md': gitBlobSha(a) } })
  const result = await publishRelease(publish({ files: [{ path: 'a.md', content: a }] }), gh)
  assert.deepEqual(result, { published: false, first: false, changed: 0, removed: 0 })
  assert.ok(!gh.calls.some((call) => call.startsWith('POST') || call.startsWith('PATCH')))
})

test('publishRelease writes nothing in a dry run', async () => {
  const gh = fakeApi({ head: 'commit0', files: {} })
  const result = await publishRelease(publish({ files: [{ path: 'a.md', content: a }], dryRun: true }), gh)
  assert.deepEqual(result, { published: false, first: false, changed: 1, removed: 0, dryRun: true })
  assert.ok(!gh.calls.some((call) => call.startsWith('POST') || call.startsWith('PATCH')))
})

test('publishRelease refuses a truncated tree listing', async () => {
  const gh = fakeApi({ head: 'commit0' })
  const api = async (method, path, body) => {
    const answer = await gh.api(method, path, body)
    return path.endsWith('?recursive=1') ? { ...answer, truncated: true } : answer
  }
  await assert.rejects(publishRelease(publish({ files: [] }), { api }), /truncated/)
})

test('publishRelease passes on an error other than a missing branch', async () => {
  const api = async () => {
    throw Object.assign(new Error('Bad credentials'), { status: 401 })
  }
  await assert.rejects(publishRelease(publish({ files: [] }), { api }), /Bad credentials/)
})

test('retry answers with the first success and waits each delay before a new try', async () => {
  const waits = []
  let tries = 0
  const value = await retry(async () => (++tries < 3 ? Promise.reject(Object.assign(new Error('lag'), { status: 422 })) : 'ok'), {
    when: (error) => error.status === 422,
    delays: [10, 20, 40],
    sleep: async (ms) => waits.push(ms),
  })
  assert.equal(value, 'ok')
  assert.deepEqual(waits, [10, 20])
})

test('retry passes on an error it should not retry, and the last error once the delays run out', async () => {
  const sleep = async () => {}
  const boom = Object.assign(new Error('Bad credentials'), { status: 401 })
  await assert.rejects(retry(async () => Promise.reject(boom), { when: (e) => e.status === 422, delays: [1], sleep }), /Bad credentials/)
  let tries = 0
  const lag = async () => Promise.reject(Object.assign(new Error(`lag ${++tries}`), { status: 422 }))
  await assert.rejects(retry(lag, { when: (e) => e.status === 422, delays: [1, 1], sleep }), /lag 3/)
})

test('publishRelease retries the commit while GitHub does not see the new tree yet (HTTP 422)', async () => {
  const gh = fakeApi({ head: 'commit0', files: {} })
  let refused = 0
  const api = async (method, path, body) => {
    if (method === 'POST' && path === 'repos/o/r/git/commits' && refused++ < 2) {
      throw Object.assign(new Error('gh: Tree SHA does not exist (HTTP 422)'), { status: 422 })
    }
    return gh.api(method, path, body)
  }
  const waits = []
  const result = await publishRelease(publish({ files: [{ path: 'a.md', content: a }] }), {
    api,
    delays: [5, 10, 20],
    sleep: async (ms) => waits.push(ms),
  })
  assert.equal(result.commit, 'commit1')
  assert.deepEqual(waits, [5, 10])
})
