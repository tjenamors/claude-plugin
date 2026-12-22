/** The plugin manifest's text with its userConfig replaced, other fields kept in place. */
export function applyUserConfig(manifestText, userConfig) {
  const manifest = JSON.parse(manifestText)
  if (Object.keys(userConfig).length === 0) {
    delete manifest.userConfig
  } else if ('userConfig' in manifest) {
    manifest.userConfig = userConfig
  } else {
    Object.assign(manifest, { userConfig })
  }
  return `${JSON.stringify(manifest, null, 2)}\n`
}
