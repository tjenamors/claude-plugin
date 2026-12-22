#!/usr/bin/env node
// Publishes a built release folder as the next commit of a branch, through the GitHub API (commits signed by GitHub).
import { parseArgs } from 'node:util'
import { execFile } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { readdir, readFile } from 'node:fs/promises'
import { walkFiles } from './lib/walk-files.mjs'
import { publishRelease } from './lib/publish-release.mjs'

const HELP = `Usage: node scripts/publish-release.mjs --dir DIR --repo OWNER/NAME --message TEXT [options]

Makes the files of DIR (from build-release.mjs) the next commit of --branch in --repo, through the GitHub REST
API with the gh CLI's login or GH_TOKEN, so GitHub makes and signs the commit. Does nothing when unchanged.

Options:
  --dir DIR           built release folder (required)
  --repo OWNER/NAME   GitHub repository (required)
  --message TEXT      commit message (required)
  --branch NAME       release branch (default: release)
  --retry-delays MS   comma-separated waits before trying a commit again that GitHub refused with HTTP 422
                      because it does not see the new tree yet (default: 1000,2000,4000,8000)
  --dry-run           write nothing; report what would change
  -h, --help          show this help`

let options
try {
  ;({ values: options } = parseArgs({
    options: {
      dir: { type: 'string' },
      repo: { type: 'string' },
      message: { type: 'string' },
      branch: { type: 'string', default: 'release' },
      'retry-delays': { type: 'string', default: '1000,2000,4000,8000' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }))
  if (!options.help) for (const name of ['dir', 'repo', 'message']) if (!options[name]) throw new Error(`--${name} is required`)
  options.delays = options['retry-delays'].split(',').map(Number)
  if (options.delays.some((ms) => !Number.isInteger(ms) || ms < 0)) throw new Error('--retry-delays takes whole milliseconds, e.g. 1000,2000')
} catch (error) {
  console.error(`${error.message}\n\n${HELP}`)
  process.exit(2)
}

if (options.help) {
  console.log(HELP)
  process.exit(0)
}

/** The GitHub REST API through `gh api`; an HTTP error rejects with its status. */
const api = (method, path, body) =>
  new Promise((resolve, reject) => {
    const child = execFile('gh', ['api', '-X', method, path, ...(body ? ['--input', '-'] : [])], { maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (!error) return resolve(stdout ? JSON.parse(stdout) : {})
      const status = Number(/HTTP (\d{3})/.exec(stderr)?.[1]) || undefined
      reject(Object.assign(new Error(stderr.trim() || error.message), { status }))
    })
    if (body) child.stdin.end(JSON.stringify(body))
  })

const paths = await walkFiles(options.dir, { readdir })
const files = await Promise.all(paths.map(async (path) => ({ path, content: await readFile(`${options.dir}/${path}`) })))
const result = await publishRelease(
  { repo: options.repo, branch: options.branch, message: options.message, files, dryRun: options['dry-run'] },
  { api, delays: options.delays, sleep },
)
const counts = `${result.changed} changed, ${result.removed} removed`
if (result.dryRun) console.log(`dry run: ${options.branch} would get ${counts}${result.first ? ' (first release)' : ''}`)
else if (result.published) console.log(`published ${options.branch} ${result.commit.slice(0, 7)}: ${counts}${result.first ? ' (first release)' : ''}`)
else console.log(`${options.branch} is up to date`)
