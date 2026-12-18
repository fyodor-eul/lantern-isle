var e=`#!/bin/sh
# journalctl (practice): reads the journal that the practice services write (systemctl).
# Covers: -u UNIT, -n N, -f, -e, -r, -p PRIORITY, -x and -b (accepted), --no-pager. Flags combine: -xeu httpd
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"

unit=""; lines=""; follow=""; rev=""; prio=""
help() {
  cat <<'EOF'
journalctl [OPTIONS...]      (practice simulator)

Query the journal.
  -u --unit=UNIT        Show logs from one unit (service)
  -n --lines=N          Show the last N lines
  -e --pager-end        Jump to the end (the last 50 lines here)
  -f --follow           Keep showing new lines (Ctrl+C to stop)
  -r --reverse          Newest first
  -p --priority=LEVEL   err / warning / info ... (err: errors, failures, denials)
  -x -b --no-pager      Accepted (explanations, this boot, no pager)

This is a practice simulator: the journal holds what the practice services print.
EOF
}
need_arg() { [ -n "$2" ] || { echo "journalctl: option requires an argument -- '$1'" >&2; exit 1; }; }
while [ $# -gt 0 ]; do
  a=$1; shift
  case $a in
    --unit=*) unit=\${a#*=} ;; --lines=*) lines=\${a#*=} ;; --priority=*) prio=\${a#*=} ;;
    --unit) need_arg u "$1"; unit=$1; shift ;; --lines) need_arg n "$1"; lines=$1; shift ;;
    --priority) need_arg p "$1"; prio=$1; shift ;;
    --follow) follow=1 ;; --reverse) rev=1 ;; --pager-end) lines=\${lines:-50} ;;
    --no-pager|--catalog|--boot) ;;
    --help|-h) help; exit 0 ;; --version) echo "systemd 252 (practice simulator)"; exit 0 ;;
    --*) unsupported journalctl "$a" ;;
    -*) # a cluster like -xeu or -n5
        f=\${a#-}
        while [ -n "$f" ]; do
          c=\${f%"\${f#?}"}; f=\${f#?}
          case $c in
            x|b) ;; f) follow=1 ;; r) rev=1 ;; e) lines=\${lines:-50} ;;
            u|n|p) v=$f; f=""; [ -z "$v" ] && { need_arg "$c" "$1"; v=$1; shift; }
                   case $c in u) unit=$v ;; n) lines=$v ;; p) prio=$v ;; esac ;;
            *) unsupported journalctl "-$c" ;;
          esac
        done ;;
    *) unsupported journalctl "$a" ;;
  esac
done
case $lines in ""|all) ;; *[!0-9]*) echo "journalctl: Failed to parse lines '$lines'" >&2; exit 1 ;; esac

# which lines: a unit's own (its process name) and systemd's lines about it
filter() {
  if [ -n "$unit" ]; then
    case $unit in *.*) u=$unit ;; *) u=$unit.service ;; esac
    f=""; for d in $UNITDIRS; do [ -f "$d/$u" ] && { f="$d/$u"; break; }; done
    id=$(ini "$f" SyslogIdentifier)
    [ -z "$id" ] && { set -- $(ini "$f" ExecStart) x; id=$(basename "$1"); case $id in sh|bash|ash) id=\${u%.service} ;; esac; }
    awk -v id="$id" -v u="$u" '$5 ~ "^" id "\\\\[" || ($5 == "systemd[1]:" && index($0, " " u) > 0)'
  else cat; fi | case $prio in
    ""|7|debug|6|info|5|notice) cat ;;
    4|warning) grep -iE 'warn|error|fail|denied|crit' ;;
    0|1|2|3|emerg|alert|crit|err) grep -iE 'error|fail|denied|crit' ;;
    *) echo "journalctl: Failed to parse priority value: $prio" >&2; exit 1 ;;
  esac
}

touch "$JOURNAL"
if [ -n "$follow" ]; then
  tail -n "\${lines:-10}" -f "$JOURNAL" | filter
  exit 0
fi
out=$(filter < "$JOURNAL")
[ -n "$lines" ] && out=$(printf '%s\\n' "$out" | tail -n "$lines")
[ -n "$rev" ] && out=$(printf '%s\\n' "$out" | sed '1!G;h;$!d')
if [ -z "$out" ]; then echo "-- No entries --"; else printf '%s\\n' "$out"; fi
`;export{e as default};