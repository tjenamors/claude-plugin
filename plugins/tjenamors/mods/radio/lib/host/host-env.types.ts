/** The environment variables the mod decides by; each is `undefined` when unset. */
export type HostEnv = {
  /** `OS`: `Windows_NT` on every Windows, Git Bash, MSYS2 and Cygwin included. */
  readonly os: string | undefined
  /** `WSL_DISTRO_NAME`: set inside the Windows Subsystem for Linux. */
  readonly wslDistro: string | undefined
  /** `SSH_CONNECTION`: set when the session runs on this machine over SSH, for someone at another. */
  readonly sshConnection: string | undefined
  /** `SSH_TTY`: set for an interactive SSH login. */
  readonly sshTty: string | undefined
  /** `DISPLAY`: an X11 display a Linux browser can show on. */
  readonly display: string | undefined
  /** `WAYLAND_DISPLAY`: a Wayland display a Linux browser can show on. */
  readonly waylandDisplay: string | undefined
}
