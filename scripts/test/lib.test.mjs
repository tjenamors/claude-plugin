import { test } from 'node:test'
import assert from 'node:assert/strict'

import { listMods } from '../lib/list-mods.mjs'
import { readMod } from '../lib/read-mod.mjs'
import { mergeUserConfig } from '../lib/merge-user-config.mjs'
import { unprefixedKeys } from '../lib/unprefixed-keys.mjs'
import { renderTypes } from '../lib/render-types.mjs'
import { applyUserConfig } from '../lib/apply-user-config.mjs'
import { syncPlan } from '../lib/sync-plan.mjs'

/** An in-memory file system: { path: text } plus directory listings derived from the paths. */
function memoryFs(files) {
  const missing = (path) => Object.assign(new Error(`ENOENT: ${path}`), { code: 'ENOENT' })
  return {
    readFile: async (path) => {
      if (!(path in files)) throw missing(path)
      return files[path]
    },
    readdir: async (dir) => {
      const prefix = `${dir}/`
      const names = new Set()
      for (const path of Object.keys(files)) {
        if (path.startsWith(prefix)) names.add(path.slice(prefix.length).split('/')[0])
      }
      if (names.size === 0) throw missing(dir)
      return [...names].map((name) => ({ name, isDirectory: () => Object.keys(files).some((p) => p.startsWith(`${prefix}${name}/`)) }))
    },
  }
}

const radioManifest = JSON.stringify({
  name: 'tjenamors',
  userConfig: { radioAutostart: { type: 'boolean', default: false } },
})

test('listMods returns the sorted directories of the mods folder', async () => {
  const fs = memoryFs({ 'm/video/x': '', 'm/radio/x': '', 'm/README.md': '' })
  assert.deepEqual(await listMods('m', fs), ['radio', 'video'])
})

test('readMod reads the userConfig and the types of a mod', async () => {
  const fs = memoryFs({
    'm/radio/.claude-plugin/plugin.json': radioManifest,
    'm/radio/types/index.d.ts': 'export type A = 1\n',
  })
  assert.deepEqual(await readMod('m', 'radio', fs), {
    name: 'radio',
    userConfig: { radioAutostart: { type: 'boolean', default: false } },
    types: 'export type A = 1\n',
  })
})

test('readMod gives an empty userConfig and no types when the mod has neither', async () => {
  const fs = memoryFs({ 'm/video/.claude-plugin/plugin.json': '{"name":"tjenamors"}' })
  assert.deepEqual(await readMod('m', 'video', fs), { name: 'video', userConfig: {}, types: null })
})

test('readMod fails on a mod without a manifest', async () => {
  const fs = memoryFs({ 'm/video/README.md': '' })
  await assert.rejects(readMod('m', 'video', fs), /ENOENT/)
})

test('mergeUserConfig keeps every mod key in mod order', () => {
  const merged = mergeUserConfig([
    { name: 'radio', userConfig: { radioA: { type: 'boolean' } } },
    { name: 'video', userConfig: { videoA: { type: 'string' } } },
  ])
  assert.deepEqual(Object.keys(merged), ['radioA', 'videoA'])
})

test('mergeUserConfig refuses a key two mods declare', () => {
  assert.throws(
    () => mergeUserConfig([
      { name: 'radio', userConfig: { autostart: {} } },
      { name: 'video', userConfig: { autostart: {} } },
    ]),
    /autostart.*radio.*video/,
  )
})

test('unprefixedKeys lists the keys that do not start with the mod name', () => {
  assert.deepEqual(
    unprefixedKeys({ name: 'radio', userConfig: { radioAutostart: {}, nowPlaying: {}, radio: {} } }),
    ['nowPlaying', 'radio'],
  )
})

test('renderTypes copies the one mod that declares types, under a header', () => {
  const text = renderTypes([{ name: 'radio', types: 'export type A = 1\n' }, { name: 'video', types: null }], '// head')
  assert.equal(text, '// head\n// Source: mods/radio/types/index.d.ts\n\nexport type A = 1\n')
})

test('renderTypes gives null when no mod declares types', () => {
  assert.equal(renderTypes([{ name: 'radio', types: null }], '// head'), null)
})

test('renderTypes refuses more than one mod with types, which would redeclare PluginState', () => {
  assert.throws(
    () => renderTypes([{ name: 'radio', types: 'a' }, { name: 'video', types: 'b' }], '// head'),
    /radio, video/,
  )
})

test('applyUserConfig replaces userConfig and keeps the other fields and their order', () => {
  const before = JSON.stringify({ name: 'tjenamors', userConfig: { old: {} }, types: './types/index.d.ts' })
  const after = applyUserConfig(before, { radioA: { type: 'boolean' } })
  assert.equal(after, `${JSON.stringify({ name: 'tjenamors', userConfig: { radioA: { type: 'boolean' } }, types: './types/index.d.ts' }, null, 2)}\n`)
})

test('applyUserConfig drops userConfig when no mod has settings', () => {
  const after = applyUserConfig(JSON.stringify({ name: 'tjenamors', userConfig: { old: {} } }), {})
  assert.deepEqual(JSON.parse(after), { name: 'tjenamors' })
})

const pluginFiles = (manifest, types) => ({
  'p/.claude-plugin/plugin.json': manifest,
  ...(types === undefined ? {} : { 'p/types/index.d.ts': types }),
  'p/mods/radio/.claude-plugin/plugin.json': JSON.stringify({ userConfig: { autostart: { type: 'boolean' } } }),
  'p/mods/radio/types/index.d.ts': 'export type A = 1\n',
})

test('syncPlan lists the files whose generated text differs, and warns about unprefixed keys', async () => {
  const fs = memoryFs(pluginFiles('{"name":"tjenamors"}'))
  const plan = await syncPlan({ pluginDir: 'p', modsDir: 'mods', header: '// head' }, fs)
  assert.deepEqual(plan.changes.map((c) => c.path), ['p/.claude-plugin/plugin.json', 'p/types/index.d.ts'])
  assert.equal(plan.changes[1].current, null)
  assert.deepEqual(plan.unprefixed, [{ mod: 'radio', keys: ['autostart'] }])
})

test('syncPlan has no changes when the generated files are up to date', async () => {
  const manifest = applyUserConfig('{"name":"tjenamors"}', { autostart: { type: 'boolean' } })
  const types = renderTypes([{ name: 'radio', types: 'export type A = 1\n' }], '// head')
  const fs = memoryFs(pluginFiles(manifest, types))
  const plan = await syncPlan({ pluginDir: 'p', modsDir: 'mods', header: '// head' }, fs)
  assert.deepEqual(plan.changes, [])
})
