# Development

Needs Node 26 or newer, and Claude Code 2.1.328 or newer (`network.hosts`). Clone with the mods:

```
git clone --recurse-submodules https://github.com/tjenamors/claude-plugin.git
```

```
npm test               # the scripts' own tests (node --test)
npm run sync           # regenerate userConfig and types from the mods
npm run sync:check     # fail if a generated file is out of date or a mod setting lacks its mod-name prefix
npm run validate       # the plugin (strict, plugin directory profile) and the marketplace
npm run test:engine    # the mods' engine tests against this plugin's manifest
```

Try a working copy in one session: `claude --plugin-dir plugins/tjenamors`.

Updating a mod: `git -C plugins/tjenamors/mods/<name> pull`, then `npm run sync`, and commit the submodule pointer
together with the generated files. Dependabot proposes submodule updates too.

CI (`.github/workflows/ci.yml`) runs all of the above with the submodules checked out, against a pinned Claude Code
CLI. Every commit must carry a verified signature.

## Who changes this repository

The plugin is made for Claude and Claude Code only, and Anthropic's Claude Code, run by the maintainer, is the only
approved coding agent: it makes every change through a signed, squash-merged pull request. No other coding agent
may change code, push commits or open pull requests. Dependabot only proposes updates. Agent rules: `CLAUDE.md`
(`AGENTS.md` links to it).

## The release branch

People install from `release`, a flat copy of `main`: the mods' files copied in place of their submodules, without
`.gitmodules`, tests or dev files (Claude Desktop does not fetch submodules). After every push to `main` that
passes CI, the `release` job builds it with `scripts/build-release.mjs`, validates it, and publishes it with
`scripts/publish-release.mjs` as one commit on `release`, made and signed by GitHub through its API. A commit
GitHub refuses because it does not see the new tree yet (HTTP 422) is tried again (`--retry-delays`). Nobody
commits to `release` by hand.

```
npm run release:build -- --out ../release --dry-run     # list what goes in
npm run release:publish -- --dir ../release --repo tjenamors/claude-plugin --message test --dry-run
```
