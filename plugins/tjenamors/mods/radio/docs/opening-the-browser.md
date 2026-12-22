# How it opens the browser

Every program runs by argument vector with a 10 second limit; the URL is never parsed by a shell.

| Platform (how it is told)                       | Program                                                    |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Windows (`OS=Windows_NT`, Git Bash included)    | `rundll32 url.dll,FileProtocolHandler <url>`               |
| WSL (`WSL_DISTRO_NAME`)                         | first of `wslview`, `xdg-open`, `explorer.exe`, detached   |
| macOS (`uname -s` is `Darwin`)                  | `open <url>`                                               |
| Linux and the BSDs (any other `uname -s`)       | `xdg-open`, detached                                       |

"Detached" means a fixed `sh -c` script starts the opener in its own session (`setsid` where available) with its
input and output on `/dev/null`, and returns at once. `xdg-open` on many desktops runs the browser in the
foreground for as long as it is open; waiting for it would hit the time limit and kill the browser. The URL and
the opener names reach the script as arguments (`$1`, `$@`), never as script text.
