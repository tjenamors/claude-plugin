#!/usr/bin/env node
// Builds the flat release of the marketplace: the plugin with its mods copied in, no submodules, no dev files.
import { parseArgs } from 'node:util'
import { readdir, mkdir, copyFile, rm } from 'node:fs/promises'
import { walkFiles } from './lib/walk-files.mjs'
import { releaseFiles } from './lib/release-files.mjs'
import { copyFiles } from './lib/copy-files.mjs'

const HELP = `Usage: node scripts/build-release.mjs --out DIR [options]

Copies the marketplace into DIR as one flat tree: the top-level entries in --include, with each mod's files
in place of its submodule, minus the entries in --mod-exclude. .gitmodules and .git are never copied.

Options:
  --out DIR             output folder, emptied first (required)
  --src DIR             repository to build from (default: .)
  --include LIST        comma-separated top-level entries to copy
                        (default: .claude-plugin,plugins,README.md,LICENSE,SECURITY.md,CHANGELOG.md,docs)
  --mods-root DIR       mods folder, relative to --src (default: plugins/tjenamors/mods)
  --mod-exclude LIST    comma-separated names left out of each mod; a trailing * matches a prefix
                        (default: .claude,.claude-plugin,.github,.editorconfig,.gitignore,.node-version,AGENTS.md,CLAUDE.md,
                        coverage,node_modules,package.json,package-lock.json,scripts,test,tsconfig*,types)
  --dry-run             copy nothing; list the files
  -h, --help            show this help`

const list = (text) => text.split(',').map((item) => item.trim()).filter(Boolean)

let options
try {
  ;({ values: options } = parseArgs({
    options: {
      out: { type: 'string' },
      src: { type: 'string', default: '.' },
      include: { type: 'string', default: '.claude-plugin,plugins,README.md,LICENSE,SECURITY.md,CHANGELOG.md,docs' },
      'mods-root': { type: 'string', default: 'plugins/tjenamors/mods' },
      'mod-exclude': {
        type: 'string',
        default:
          '.claude,.claude-plugin,.github,.editorconfig,.gitignore,.node-version,AGENTS.md,CLAUDE.md,coverage,node_modules,package.json,package-lock.json,scripts,test,tsconfig*,types',
      },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }))
  if (!options.help && !options.out) throw new Error('--out is required')
} catch (error) {
  console.error(`${error.message}\n\n${HELP}`)
  process.exit(2)
}

if (options.help) {
  console.log(HELP)
  process.exit(0)
}

const files = releaseFiles(await walkFiles(options.src, { readdir }), {
  include: list(options.include),
  modsRoot: options['mods-root'],
  modExclude: list(options['mod-exclude']),
})

if (options['dry-run']) {
  for (const file of files) console.log(file)
} else {
  await rm(options.out, { recursive: true, force: true })
  await copyFiles(files, { from: options.src, to: options.out }, { mkdir, copyFile })
  console.log(`copied ${files.length} files to ${options.out}`)
}
