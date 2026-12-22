/** Asks the kernel's name: present on macOS, Linux and the BSDs, and in Git Bash, MSYS2 and Cygwin. */
export const UNAME_ARGV: readonly string[] = ['uname', '-s']
