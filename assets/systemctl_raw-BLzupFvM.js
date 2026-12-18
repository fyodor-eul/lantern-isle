var e=`#!/bin/sh
# systemctl (practice): RHEL's service manager, over real processes.
# Units are real files in /usr/lib/systemd/system and /etc/systemd/system (the RHEL places); enabling makes the real
# symlink in multi-user.target.wants. A started service is a real process (its own process group); its output goes
# to the journal (journalctl). Covers: start stop restart reload status enable disable mask unmask is-active
# is-enabled is-failed list-units list-unit-files cat daemon-reload get-default set-default.
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"

WANTS="$R/etc/systemd/system/multi-user.target.wants"

svc() { case "$1" in *.*) echo "$1" ;; *) echo "$1.service" ;; esac; }
base() { echo "\${1%.service}"; }
unit_path() {     # the unit file, or nothing; a masked unit is a symlink to /dev/null
  for d in $UNITDIRS; do [ -e "$d/$1" ] || [ -L "$d/$1" ] && { echo "$d/$1"; return; }; done
}
shown_path() { echo "\${1#$R}"; }
masked() { [ "$(readlink "$R/etc/systemd/system/$1" 2>/dev/null)" = /dev/null ]; }
enabled() { [ -e "$WANTS/$1" ] || [ -L "$WANTS/$1" ]; }
pid_of() { cat "$RUN/$(base "$1").pid" 2>/dev/null; }
running() {       # its process is there and isn't a zombie (works for any user, unlike kill -0)
  p=$(pid_of "$1"); [ -n "$p" ] && [ -d "/proc/$p" ] && ! grep -q '^State:.*Z' "/proc/$p/status" 2>/dev/null
}
desc() { d=$(ini "$(unit_path "$1")" Description); echo "\${d:-$1}"; }
ident() {         # what the journal calls the process: SyslogIdentifier=, else the program's name
  u=$1; f=$(unit_path "$1"); i=$(ini "$f" SyslogIdentifier)
  [ -n "$i" ] && { echo "$i"; return; }
  set -- $(ini "$f" ExecStart) x
  case $(basename "$1") in sh|bash|ash) base "$u" ;; *) basename "$1" ;; esac   # a shell one-liner: the unit's name
}
sd() { jlog systemd 1 "$1"; }

denied() {
  echo "Failed to $1 $2: Access denied" >&2
  echo "See system logs and 'systemctl status $2' for details." >&2
  exit 1
}
need_unit() {     # verb unit: it exists and isn't masked
  if masked "$2"; then echo "Failed to $1 $2: Unit $2 is masked." >&2; exit 1; fi
  [ -n "$(unit_path "$2")" ] || { echo "Failed to $1 $2: Unit $2 not found." >&2; exit 5; }
}

start_one() {
  u=$1; is_root || denied start "$u"; need_unit start "$u"
  running "$u" && return 0
  f=$(unit_path "$u"); cmd=$(ini "$f" ExecStart); user=$(ini "$f" User); b=$(base "$u")
  rm -f "$RUN/$b.failed"
  sd "Starting $u - $(desc "$u")..."
  # SELinux (practice): a confined service may refuse to start (a port it may not bind, for example)
  if command -v sim-selinux >/dev/null && ! reason=$(sim-selinux check-unit "$f" 2>&1); then
    [ -n "$reason" ] && jlog "$(ident "$u")" "$$" "$reason"
    fail_start "$u" 1; return 1
  fi
  set -- $cmd; [ -n "$R" ] && [ -x "$R$1" ] && cmd="$R$cmd"        # (tests: the program inside SIM_ROOT)
  [ -n "$user" ] && cmd="su -s /bin/sh -c 'exec $cmd' $user"
  pidf="$RUN/$b.pid"; : > "$pidf"; id=$(ident "$u"); jf=$JOURNAL; hn=$(hostname)
  # the service: its own session, its output stamped into the journal line by line
  ( setsid sh -c "echo \\$\\$ > '$pidf'; exec $cmd" 2>&1 < /dev/null | while IFS= read -r l; do
      printf '%s %s %s[%s]: %s\\n' "$(date '+%b %d %H:%M:%S')" "$hn" "$id" "$(cat "$pidf")" "$l" >> "$jf"
    done ) > /dev/null 2>&1 &
  i=0; while [ ! -s "$pidf" ] && [ $i -lt 20 ]; do sleep 0.05; i=$((i + 1)); done
  sleep 0.4
  if running "$u"; then
    date +%s > "$RUN/$b.since"; sd "Started $u - $(desc "$u")."
  else
    sd "$u: Main process exited, code=exited, status=1/FAILURE"; fail_start "$u" 1; return 1
  fi
}
fail_start() {
  b=$(base "$1"); date +%s > "$RUN/$b.since"; echo "exit-code" > "$RUN/$b.failed"; rm -f "$RUN/$b.pid"
  sd "$1: Failed with result 'exit-code'."; sd "Failed to start $1 - $(desc "$1")."
  echo "Job for $1 failed because the control process exited with error code." >&2
  echo "See \\"systemctl status $1\\" and \\"journalctl -xeu $1\\" for details." >&2
  rc=1
}
stop_one() {
  u=$1; is_root || denied stop "$u"
  [ -n "$(unit_path "$u")" ] || { echo "Failed to stop $u: Unit $u not loaded." >&2; exit 5; }
  b=$(base "$u")
  if running "$u"; then
    p=$(pid_of "$u"); sd "Stopping $u - $(desc "$u")..."
    kill -TERM -"$p" 2>/dev/null || kill -TERM "$p" 2>/dev/null
    i=0; while running "$u" && [ $i -lt 30 ]; do sleep 0.1; i=$((i + 1)); done
    kill -KILL -"$p" 2>/dev/null
    sd "$u: Deactivated successfully."; sd "Stopped $u - $(desc "$u")."
  fi
  rm -f "$RUN/$b.pid" "$RUN/$b.failed"; date +%s > "$RUN/$b.since"
}

state_of() {      # active / failed / inactive
  if running "$1"; then echo active; elif [ -e "$RUN/$(base "$1").failed" ]; then echo failed; else echo inactive; fi
}
when() {          # "Tue 2026-12-01 19:30:00 +08; 5min ago"
  s=$(cat "$RUN/$(base "$1").since" 2>/dev/null) || return
  echo "$(date -d "@$s" '+%a %Y-%m-%d %H:%M:%S %Z' 2>/dev/null); $(human_ago $(( $(date +%s) - s )))"
}

status_one() {
  u=$1; f=$(unit_path "$u")
  if [ -z "$f" ]; then echo "Unit $u could not be found." >&2; rc=4; return; fi
  st=$(state_of "$u")
  case $st in active) dot="●" ;; failed) dot="×" ;; *) dot="○" ;; esac
  echo "$dot $u - $(desc "$u")"
  if masked "$u"; then echo "     Loaded: masked (Reason: Unit $u is masked.)"
  else echo "     Loaded: loaded ($(shown_path "$f"); $(enabled "$u" && echo enabled || echo disabled); preset: disabled)"; fi
  case $st in
    active) echo "     Active: active (running) since $(when "$u")"
            p=$(pid_of "$u")
            echo "   Main PID: $p ($(cat /proc/$p/comm 2>/dev/null))"
            echo "     CGroup: /system.slice/$u"
            echo "             └─$p $(tr '\\0' ' ' < /proc/$p/cmdline 2>/dev/null)" ;;
    failed) echo "     Active: failed (Result: exit-code) since $(when "$u")"; rc=3 ;;
    *)      w=$(when "$u"); echo "     Active: inactive (dead)\${w:+ since $w}"; rc=3 ;;
  esac
  lines=$(journalctl -u "$u" -n 10 --no-pager 2>/dev/null)
  [ -n "$lines" ] && { echo; echo "$lines"; }
}

list_units() {
  all=$1; n=0; out=""
  for d in $UNITDIRS; do ls "$d" 2>/dev/null; done | grep '\\.service$' | sort -u > "$RUN/.units"
  while read -r u; do
    masked "$u" && continue
    st=$(state_of "$u"); [ -z "$all" ] && [ "$st" = inactive ] && continue
    case $st in active) sub=running ;; failed) sub=failed ;; *) sub=dead ;; esac
    out="$out$(printf '  %-22s %-6s %-8s %-7s %s' "$u" loaded "$st" "$sub" "$(desc "$u")")
"; n=$((n + 1))
  done < "$RUN/.units"
  printf '  %-22s %-6s %-8s %-7s %s\\n' UNIT LOAD ACTIVE SUB DESCRIPTION
  printf '%s' "$out"
  echo
  echo "LOAD   = Reflects whether the unit definition was properly loaded."
  echo "ACTIVE = The high-level unit activation state, i.e. generalization of SUB."
  echo "SUB    = The low-level unit activation state, values depend on unit type."
  echo; echo "$n loaded units listed."
}
list_files() {
  printf '%-24s %-9s %s\\n' "UNIT FILE" STATE PRESET; n=0
  for d in $UNITDIRS; do ls "$d" 2>/dev/null; done | grep '\\.service$' | sort -u | while read -r u; do
    if masked "$u"; then s=masked; elif enabled "$u"; then s=enabled; else s=disabled; fi
    printf '%-24s %-9s %s\\n' "$u" "$s" disabled
  done
  echo; echo "$(for d in $UNITDIRS; do ls "$d" 2>/dev/null; done | grep '\\.service$' | sort -u | wc -l) unit files listed."
}

enable_one() {
  u=$1; is_root || denied enable "$u"; need_unit enable "$u"
  enabled "$u" && return
  mkdir -p "$WANTS"; f=$(unit_path "$u"); ln -s "$(shown_path "$f")" "$WANTS/$u"
  echo "Created symlink $(shown_path "$WANTS/$u") → $(shown_path "$f")."
}
disable_one() {
  u=$1; is_root || denied disable "$u"
  enabled "$u" && { rm -f "$WANTS/$u"; echo "Removed \\"$(shown_path "$WANTS/$u")\\"."; }
}

help() {
  cat <<'EOF'
systemctl [OPTIONS...] COMMAND [UNIT...]      (practice simulator)

Query or send control commands to the system manager.

Unit Commands:
  list-units [--all]          List units that are running (--all: every unit)
  list-unit-files             List installed unit files and their state
  status UNIT...              Show runtime status of one or more units
  cat UNIT...                 Show the unit file
  start / stop / restart / reload UNIT...
  is-active / is-enabled / is-failed UNIT...
Unit File Commands:
  enable [--now] UNIT...      Start it at boot (--now: and start it now)
  disable [--now] UNIT...
  mask / unmask UNIT...       Make a unit impossible to start (or undo it)
  daemon-reload               Reload unit files after editing them
System Commands:
  get-default / set-default TARGET

Starting, stopping and enabling need root (sudo).
This is a practice simulator: services here are real processes, managed the RHEL way.
EOF
}

# ---------------------------------------------------------------------------------------------------------------
now=""; all=""; args=""; rc=0
for a in "$@"; do
  case $a in
    --now) now=1 ;; --all|-a) all=1 ;; --type=service|-t|--no-pager|-l|--full|--quiet|-q) ;;
    --help|-h) help; exit 0 ;;
    --version) echo "systemd 252 (practice simulator)"; echo "$SIMNOTE"; exit 0 ;;
    --sim-boot) for f in "$WANTS"/*.service; do { [ -e "$f" ] || [ -L "$f" ]; } && SIM_ASROOT=1 start_one "$(basename "$f")"; done; exit 0 ;;   # (no redirection on the call: ash would leak the saved fd into the service)
    -*) unsupported systemctl "$a" ;;
    *) args="$args $a" ;;
  esac
done
set -- $args
cmd=\${1:-list-units}; [ $# -gt 0 ] && shift
case $cmd in
  start)   [ $# -gt 0 ] || { echo "Too few arguments." >&2; exit 1; }; for x; do start_one "$(svc "$x")"; done ;;
  stop)    for x; do stop_one "$(svc "$x")"; done ;;
  restart|reload|try-restart) for x; do stop_one "$(svc "$x")"; start_one "$(svc "$x")"; done ;;
  status)  [ $# -gt 0 ] || { list_units 1; exit 0; }; first=1
           for x; do [ -z "$first" ] && echo; first=""; status_one "$(svc "$x")"; done ;;
  enable)  for x; do enable_one "$(svc "$x")"; [ -n "$now" ] && start_one "$(svc "$x")"; done ;;
  disable) for x; do disable_one "$(svc "$x")"; [ -n "$now" ] && stop_one "$(svc "$x")"; done ;;
  mask)    for x; do u=$(svc "$x"); is_root || denied mask "$u"
             mkdir -p "$R/etc/systemd/system"; rm -f "$R/etc/systemd/system/$u"; ln -s /dev/null "$R/etc/systemd/system/$u"
             echo "Created symlink /etc/systemd/system/$u → /dev/null."; done ;;
  unmask)  for x; do u=$(svc "$x"); is_root || denied unmask "$u"
             masked "$u" && { rm -f "$R/etc/systemd/system/$u"; echo "Removed \\"/etc/systemd/system/$u\\"."; }; done ;;
  is-active)  for x; do s=$(state_of "$(svc "$x")"); echo "$s"; [ "$s" = active ] || rc=3; done ;;
  is-failed)  for x; do s=$(state_of "$(svc "$x")"); echo "$s"; [ "$s" = failed ] || rc=1; done ;;
  is-enabled) for x; do u=$(svc "$x")
                if masked "$u"; then echo masked; rc=1; elif enabled "$u"; then echo enabled
                elif [ -n "$(unit_path "$u")" ]; then echo disabled; rc=1
                else echo "Failed to get unit file state for $u: No such file or directory" >&2; rc=1; fi; done ;;
  list-units)      list_units "$all" ;;
  list-unit-files) list_files ;;
  cat)     for x; do u=$(svc "$x"); f=$(unit_path "$u")
             [ -n "$f" ] || { echo "No files found for $u." >&2; rc=1; continue; }
             echo "# $(shown_path "$f")"; cat "$f"; done ;;
  daemon-reload) is_root || { echo "Failed to reload daemon: Access denied" >&2; exit 1; } ;;
  get-default) t=$(readlink "$R/etc/systemd/system/default.target" 2>/dev/null); basename "\${t:-multi-user.target}" ;;
  set-default) is_root || { echo "Failed to set default target: Access denied" >&2; exit 1; }
               case $1 in multi-user.target|graphical.target) ;; *) unsupported systemctl "set-default $1" ;; esac
               d="$R/etc/systemd/system/default.target"
               [ -L "$d" ] && { echo "Removed \\"/etc/systemd/system/default.target\\"."; rm -f "$d"; }
               mkdir -p "$R/etc/systemd/system"; ln -s "/usr/lib/systemd/system/$1" "$d"
               echo "Created symlink /etc/systemd/system/default.target → /usr/lib/systemd/system/$1." ;;
  *) unsupported systemctl "$cmd" ;;
esac
exit $rc
`;export{e as default};