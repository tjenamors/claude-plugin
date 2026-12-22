/**
 * The families of operating system the mod tells apart, each opening a URL its own way.
 * `linux` stands for every freedesktop system (the BSDs too): they all have `xdg-open`.
 * `wsl` is Linux inside Windows, where the browser is the Windows one.
 */
export type Platform = 'mac' | 'linux' | 'wsl' | 'windows'
