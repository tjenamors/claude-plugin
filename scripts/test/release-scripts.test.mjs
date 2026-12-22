import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, rm, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url))

function run(name, args, cwd) {
  return new Promise((resolve) => {
    execFile(process.execPath, [script(name), ...args], { cwd }, (error, stdout, stderr) => {
      resolve({ code: error ? error.code : 0, stdout, stderr })
    })
  })
}

test('--help describes the flags of both scripts', async () => {
  const build = await run('build-release.mjs', ['--help'])
  assert.equal(build.code, 0)
  for (const flag of ['--out', '--src', '--include', '--mods-root', '--mod-exclude', '--dry-run']) assert.match(build.stdout, new RegExp(flag))
  const publish = await run('publish-release.mjs', ['--help'])
  assert.equal(publish.code, 0)
  for (const flag of ['--dir', '--repo', '--message', '--branch', '--dry-run']) assert.match(publish.stdout, new RegExp(flag))
})

test('a missing required flag fails', async () => {
  assert.equal((await run('build-release.mjs', [])).code, 2)
  const publish = await run('publish-release.mjs', ['--dir', 'x'])
  assert.equal(publish.code, 2)
  assert.match(publish.stderr, /--repo is required/)
})

test('build-release copies a flat tree without submodule, dev or agent files', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'build-release-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const files = {
    '.gitmodules': '',
    'README.md': '',
    'package.json': '{}',
    'plugins/tjenamors/.claude-plugin/plugin.json': '{}',
    'plugins/tjenamors/mods/radio/.git': 'gitdir: x',
    'plugins/tjenamors/mods/radio/AGENTS.md': '',
    'plugins/tjenamors/mods/radio/CLAUDE.md': '',
    'plugins/tjenamors/mods/radio/hooks/register.ts': '',
    'plugins/tjenamors/mods/radio/test/a.spec.ts': '',
  }
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(dir, 'src', path, '..'), { recursive: true })
    await writeFile(join(dir, 'src', path), text)
  }
  const dry = await run('build-release.mjs', ['--src', 'src', '--out', 'out', '--dry-run'], dir)
  assert.equal(dry.code, 0)
  await assert.rejects(readdir(join(dir, 'out')))
  const { code } = await run('build-release.mjs', ['--src', 'src', '--out', 'out'], dir)
  assert.equal(code, 0)
  assert.deepEqual((await readdir(join(dir, 'out'), { recursive: true })).sort(), [
    'README.md',
    'plugins',
    'plugins/tjenamors',
    'plugins/tjenamors/.claude-plugin',
    'plugins/tjenamors/.claude-plugin/plugin.json',
    'plugins/tjenamors/mods',
    'plugins/tjenamors/mods/radio',
    'plugins/tjenamors/mods/radio/hooks',
    'plugins/tjenamors/mods/radio/hooks/register.ts',
  ])
})
