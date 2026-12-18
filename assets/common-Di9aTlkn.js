var e=`# Lantern Isle practice simulator: shared helpers for the RHEL-style tools (systemctl, journalctl, dnf, nmcli...).
# Sourced, not run. BusyBox ash.
#
# The tools are front-ends over real things wherever possible: a service is a real process, its log is a real file,
# a network connection is a real address on a real interface. Only the command names and output are RHEL's.
#
# Each island host (lighthouse, and the hosts in namespaces: see island-net) has its own id in /etc/sim-hostid
# (bind-mounted per host), so its services, journal and settings are its own even if someone renames the host.
# SIM_ROOT: a prefix for every path (tests run the tools in a scratch folder, not on the real system).

R=\${SIM_ROOT:-}
HOSTID=$(cat "$R/etc/sim-hostid" 2>/dev/null || hostname)
UNITDIRS="$R/etc/systemd/system $R/usr/lib/systemd/system"
RUN="$R/run/sim/$HOSTID"
JOURNAL="$R/var/log/sim/$HOSTID.journal"
MV=\${SIM_REAL_MV:-/bin/mv}   # the real mv (bin/mv is the SELinux-aware wrapper)
SIMNOTE="This is a practice simulator: the RHEL command, running on the practice machine."

mkdir -p "$RUN" "$R/var/log/sim" 2>/dev/null

# an option or command the simulator doesn't cover: say so plainly, never pretend it worked
unsupported() {   # tool, what
  echo "$1 (practice): '$2' isn't simulated on this machine." >&2
  echo "$SIMNOTE See: $1 --help" >&2
  exit 2
}

is_root() { [ "$(id -u)" = 0 ] || [ -n "$SIM_ASROOT" ]; }

# journal lines, the way journalctl prints them:  Dec 01 19:30:00 lighthouse mabel[123]: text
jstamp() { date '+%b %d %H:%M:%S'; }
jlog() {          # ident, pid, text
  printf '%s %s %s[%s]: %s\\n' "$(jstamp)" "$(hostname)" "$1" "$2" "$3" >> "$JOURNAL"
}

# a key from an INI-style file (first match): ini file Key
ini() { sed -n "s/^[[:space:]]*$2[[:space:]]*=[[:space:]]*//p" "$1" 2>/dev/null | head -n 1; }

human_ago() {     # seconds -> "5min ago" / "2h 3min ago" / "12s ago"
  s=$1
  if [ "$s" -lt 60 ]; then echo "\${s}s ago"
  elif [ "$s" -lt 3600 ]; then echo "$((s / 60))min ago"
  else echo "$((s / 3600))h $(((s % 3600) / 60))min ago"; fi
}
`;export{e as default};