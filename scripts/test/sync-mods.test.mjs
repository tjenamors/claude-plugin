import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../sync-mods.mjs', import.meta.url))

function run(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [script, ...args], (error, stdout, stderr) => {
      resolve({ code: error ? error.code : 0, stdout, stderr })
    })
  })
}

async function fixture(t, userConfig = { radioAutostart: { type: 'boolean', default: false } }) {
  const dir = await mkdtemp(join(tmpdir(), 'sync-mods-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await mkdir(join(dir, '.claude-plugin'), { recursive: true })
  await mkdir(join(dir, 'mods/radio/.claude-plugin'), { recursive: true })
  await mkdir(join(dir, 'mods/radio/types'), { recursive: true })
  await writeFile(join(dir, '.claude-plugin/plugin.json'), '{"name":"tjenamors"}\n')
  await writeFile(join(dir, 'mods/radio/.claude-plugin/plugin.json'), JSON.stringify({ userConfig }))
  await writeFile(join(dir, 'mods/radio/types/index.d.ts'), 'export type A = 1\n')
  return dir
}

test('--help describes the flags', async () => {
  const { code, stdout } = await run(['--help'])
  assert.equal(code, 0)
  for (const flag of ['--plugin-dir', '--mods-dir', '--check', '--dry-run', '--require-prefix']) assert.match(stdout, new RegExp(flag))
})

test('an unknown flag fails', async () => {
  const { code, stderr } = await run(['--nope'])
  assert.equal(code, 2)
  assert.match(stderr, /nope/)
})

test('--check fails and names the stale files, writing nothing', async (t) => {
  const dir = await fixture(t)
  const { code, stderr } = await run(['--plugin-dir', dir, '--check'])
  assert.equal(code, 1)
  assert.match(stderr, /plugin\.json/)
  assert.match(stderr, /index\.d\.ts/)
  assert.equal(await readFile(join(dir, '.claude-plugin/plugin.json'), 'utf8'), '{"name":"tjenamors"}\n')
})

test('--dry-run lists the files and writes nothing', async (t) => {
  const dir = await fixture(t)
  const { code, stdout } = await run(['--plugin-dir', dir, '--dry-run'])
  assert.equal(code, 0)
  assert.match(stdout, /would write .*plugin\.json/)
  assert.equal(await readFile(join(dir, '.claude-plugin/plugin.json'), 'utf8'), '{"name":"tjenamors"}\n')
})

test('a run writes the files, after which --check passes', async (t) => {
  const dir = await fixture(t)
  assert.equal((await run(['--plugin-dir', dir])).code, 0)
  assert.deepEqual(JSON.parse(await readFile(join(dir, '.claude-plugin/plugin.json'), 'utf8')).userConfig, {
    radioAutostart: { type: 'boolean', default: false },
  })
  assert.match(await readFile(join(dir, 'types/index.d.ts'), 'utf8'), /export type A = 1/)
  assert.equal((await run(['--plugin-dir', dir, '--check'])).code, 0)
})

test('unprefixed keys warn, and fail with --require-prefix', async (t) => {
  const dir = await fixture(t, { autostart: { type: 'boolean' } })
  const warned = await run(['--plugin-dir', dir])
  assert.equal(warned.code, 0)
  assert.match(warned.stderr, /radio: autostart/)
  const failed = await run(['--plugin-dir', dir, '--check', '--require-prefix'])
  assert.equal(failed.code, 1)
  assert.match(failed.stderr, /radio: autostart/)
})
