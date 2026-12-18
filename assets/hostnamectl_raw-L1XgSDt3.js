var e=`#!/bin/sh
# hostnamectl (practice): shows and sets the real hostname (and /etc/hostname, so it lasts).
# Covers: hostnamectl [status], hostname, set-hostname NAME
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
os=$(sed -n 's/^PRETTY_NAME="\\{0,1\\}\\([^"]*\\)"\\{0,1\\}/\\1/p' /etc/os-release 2>/dev/null)
case $1 in
  ""|status)
    printf '%20s %s\\n' "Static hostname:" "$(cat "$R/etc/hostname" 2>/dev/null || hostname)" "Icon name:" computer-vm "Chassis:" "vm 🖴" \\
      "Machine ID:" "$(cat /etc/machine-id 2>/dev/null || echo 4c6f6e656c79204c69676874686f757365)" \\
      "Virtualization:" "kvm" "Operating System:" "\${os:-Linux} (practice RHEL tools)" "Kernel:" "Linux $(uname -r)" \\
      "Architecture:" "$(uname -m)" ;;
  hostname) hostname ;;
  set-hostname|hostname\\ *)
    [ -n "$2" ] || { echo "Too few arguments." >&2; exit 1; }
    is_root || { echo "Could not set static hostname: Access denied" >&2; exit 1; }
    case $2 in *[!a-zA-Z0-9.-]*|-*) echo "Invalid static hostname '$2'" >&2; exit 1 ;; esac
    hostname "$2" && echo "$2" > "$R/etc/hostname" ;;
  -h|--help) cat <<'X'
hostnamectl [OPTIONS...] COMMAND      (practice simulator)
  status                 Show the current hostname settings
  hostname               Show the hostname
  set-hostname NAME      Set it (now, and after a reboot). Needs root.
X
  ;;
  --version) echo "systemd 252 (practice simulator)" ;;
  *) unsupported hostnamectl "$1" ;;
esac
`;export{e as default};