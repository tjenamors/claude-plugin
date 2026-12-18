# Development

Needs Node 26 or newer, and Claude Code 2.1.328 or newer (`network.hosts`). Clone with the mods:

```
git clone --recurse-submodules https://github.com/tjenamors/claude-plugin.git
```

```
npm test               # the scripts' own tests (node --test)
npm run sync           # regenerate userConfig and types from the mods
npm run sync:check     # fail if a generated file is out of date
npm run validate       # the plugin (strict, plugin directory profile) and the marketplace
npm run test:engine    # the mods' engine tests against this plugin's manifest
```

Try a working copy in one session: `claude --plugin-dir plugins/tjenamors`.

Updating a mod: `git -C plugins/tjenamors/mods/<name> pull`, then `npm run sync`, and commit the submodule pointer
together with the generated files. Dependabot proposes submodule updates too.

CI (`.github/workflows/ci.yml`) runs all of the above with the submodules checked out, against a pinned Claude Code
CLI. Every commit must carry a verified signature.
