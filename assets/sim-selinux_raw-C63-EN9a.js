var e=`#!/bin/sh
# SELinux tools (practice), one script under many names (symlinks):
#   getenforce  setenforce  sestatus  chcon  restorecon  semanage  ausearch
# and, for the other practice tools:  sim-selinux check-unit UNITFILE   sim-selinux boot
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
. "\${SIM_LIB:-/usr/local/lib/sim}/selinux.sh"

me=$(basename "$0")
[ "$me" = sim-selinux ] && { me=$1; shift; }
Mode() { case $(se_mode) in enforcing) echo Enforcing ;; permissive) echo Permissive ;; *) echo Disabled ;; esac; }
deny_manage() { echo "ValueError: SELinux policy is not managed or store cannot be accessed." >&2; exit 1; }
walk() {          # recursive? path -> every path under it (or just it)
  if [ "$1" = 1 ] && [ -d "$2" ]; then find "$2"; else echo "$2"; fi
}

case $me in
  getenforce) Mode ;;

  setenforce)
    is_root || { echo "setenforce:  setenforce() failed" >&2; exit 1; }
    [ "$(se_mode)" = disabled ] && { echo "setenforce: SELinux is disabled" >&2; exit 1; }
    case $1 in 1|Enforcing|enforcing) echo enforcing > "$MODEF" ;; 0|Permissive|permissive) echo permissive > "$MODEF" ;;
      *) echo "usage:  setenforce [ Enforcing | Permissive | 1 | 0 ]" >&2; exit 1 ;; esac ;;

  sestatus)
    m=$(se_mode)
    if [ "$m" = disabled ]; then echo "SELinux status:                 disabled"; exit 0; fi
    printf '%-32s%s\\n' "SELinux status:" enabled "SELinuxfs mount:" /sys/fs/selinux "SELinux root directory:" /etc/selinux \\
      "Loaded policy name:" targeted "Current mode:" "$m" "Mode from config file:" "$(se_config)" \\
      "Policy MLS status:" enabled "Policy deny_unknown status:" allowed "Memory protection checking:" "actual (secure)" \\
      "Max kernel policy version:" 33 ;;

  chcon)          # chcon [-R] [-v] -t TYPE PATH...   |   chcon [-R] CONTEXT PATH...
    rec=0; verb=0; type=""
    while [ $# -gt 0 ]; do case $1 in
      -R|--recursive) rec=1 ;; -v|--verbose) verb=1 ;; -t) type=$2; shift ;; --type=*) type=\${1#*=} ;;
      -h|--help) echo "Usage: chcon [-R] [-v] -t TYPE FILE...   (practice simulator)"; exit 0 ;;
      -u|-r|-l|--reference*) unsupported chcon "$1" ;; -*) unsupported chcon "$1" ;; *) break ;;
    esac; shift; done
    if [ -z "$type" ]; then c=$1; shift; type=$(echo "$c" | cut -d: -f3); [ -n "$type" ] || { echo "chcon: invalid context: '$c'" >&2; exit 1; }; fi
    [ $# -gt 0 ] || { echo "chcon: missing operand" >&2; exit 1; }
    rc=0
    for f; do
      [ -e "$f" ] || { echo "chcon: cannot access '$f': No such file or directory" >&2; rc=1; continue; }
      { is_root || [ -O "$f" ]; } || { echo "chcon: failed to change context of '$f' to 'unconfined_u:object_r:$type:s0': Operation not permitted" >&2; rc=1; continue; }
      walk $rec "$f" | while read -r p; do a=$(abspath "$p"); set_label "$a" "$type"
        [ $verb = 1 ] && echo "changing security context of '$p'"; done
    done; exit $rc ;;

  restorecon)     # restorecon [-R] [-v] [-F] [-n] PATH...
    rec=0; verb=0; dry=0
    while [ $# -gt 0 ]; do case $1 in
      -*) f=\${1#-}; while [ -n "$f" ]; do c=\${f%"\${f#?}"}; f=\${f#?}
            case $c in R|r) rec=1 ;; v) verb=1 ;; n) dry=1 ;; F|i|p) ;; h) echo "Usage: restorecon [-R] [-v] [-n] [-F] PATH...  (practice simulator)"; exit 0 ;; *) unsupported restorecon "-$c" ;; esac
          done ;;
      *) break ;;
    esac; shift; done
    [ $# -gt 0 ] || { echo "usage:  restorecon [-R] [-v] [-n] [-F] pathname..." >&2; exit 1; }
    is_root || { echo "restorecon: Could not set context for $1:  Permission denied" >&2; exit 1; }
    for f; do
      [ -e "$f" ] || { echo "restorecon: lstat($f) failed: No such file or directory" >&2; continue; }
      walk $rec "$f" | while read -r p; do a=$(abspath "$p"); old=$(ctx "$a"); want=$(rule_type "$a")
        if [ "$(label_type "$a")" != "$want" ]; then
          [ $verb = 1 ] && echo "Relabeled $a from $old to system_u:object_r:$want:s0"
          [ $dry = 1 ] || clear_label "$a"
        else [ $dry = 1 ] || clear_label "$a"; fi
      done
    done ;;

  semanage)       # semanage fcontext -a|-d|-l   semanage port -a|-d|-l
    obj=$1; shift; op=""; type=""; proto=""; args=""
    while [ $# -gt 0 ]; do case $1 in
      -a|--add) op=add ;; -d|--delete) op=del ;; -l|--list) op=list ;; -m|--modify) op=mod ;; -C) only_local=1 ;;
      -t|--type) type=$2; shift ;; -p|--proto) proto=$2; shift ;; -n|--noheading) ;;
      -h|--help) echo "usage: semanage fcontext -a -t TYPE 'REGEX' | -d 'REGEX' | -l      semanage port -a -t TYPE -p tcp PORT | -d -p tcp PORT | -l    (practice simulator)"; exit 0 ;;
      -*) unsupported semanage "$1" ;; *) args="$args $1" ;;
    esac; shift; done
    case $obj in
      fcontext)
        case $op in
          list) printf '%-50s %-18s %s\\n' "SELinux fcontext" type Context
                if [ -z "$only_local" ]; then grep -v '^#' "$FC" | awk 'NF { printf "%-50s %-18s %s\\n", $1, "all files", $NF }'; fi
                [ -s "$FCL" ] && { [ -z "$only_local" ] && { echo; echo "SELinux Local fcontext Equivalence"; }
                  awk 'NF { printf "%-50s %-18s %s\\n", $1, "all files", $NF }' "$FCL"; } ;;
          add|mod) is_root || deny_manage; [ -n "$type" ] && [ -n "$args" ] || { echo "usage: semanage fcontext -a -t TYPE 'REGEX'" >&2; exit 1; }
                set -- $args; re=$1
                grep -q "^$(printf '%s' "$re" | sed 's/[][\\.*^$]/\\\\&/g')[[:space:]]" "$FCL" 2>/dev/null && [ "$op" = add ] && { echo "ValueError: File context for $re already defined" >&2; exit 1; }
                awk -v r="$re" '$1 != r' "$FCL" 2>/dev/null > "$FCL.new"; printf '%s    system_u:object_r:%s:s0\\n' "$re" "$type" >> "$FCL.new"; $MV -f "$FCL.new" "$FCL" ;;
          del) is_root || deny_manage; set -- $args; re=$1
                grep -q "^$(printf '%s' "$re" | sed 's/[][\\.*^$]/\\\\&/g')[[:space:]]" "$FCL" 2>/dev/null || { echo "ValueError: File context for $re is not defined" >&2; exit 1; }
                awk -v r="$re" '$1 != r' "$FCL" > "$FCL.new"; $MV -f "$FCL.new" "$FCL" ;;
          *) echo "usage: semanage fcontext -a -t TYPE 'REGEX' | -d 'REGEX' | -l" >&2; exit 1 ;;
        esac ;;
      port)
        case $op in
          list) printf '%-30s %-14s %s\\n' "SELinux Port Type" Proto "Port Number"
                cat "$PORTSL" "$PORTS" 2>/dev/null | awk 'NF == 3 { k = $1 " " $2; v[k] = (k in v) ? v[k] ", " $3 : $3; if (!(k in seen)) { seen[k] = 1; o[++n] = k } }
                  END { for (i = 1; i <= n; i++) { split(o[i], a, " "); gsub(",", ", ", v[o[i]]); gsub(",  ", ", ", v[o[i]]); printf "%-30s %-14s %s\\n", a[1], a[2], v[o[i]] } }' ;;
          add) is_root || deny_manage; set -- $args
               [ -n "$type" ] && [ -n "$proto" ] && [ -n "$1" ] || { echo "usage: semanage port -a -t TYPE -p tcp PORT" >&2; exit 1; }
               cur=$(port_type "$proto" "$1"); case $cur in reserved_port_t|unreserved_port_t) ;;
                 *) [ "$cur" = "$type" ] && { echo "ValueError: Port $proto/$1 already defined" >&2; exit 1; } ;; esac
               echo "$type $proto $1" >> "$PORTSL" ;;
          del) is_root || deny_manage; set -- $args
               grep -q " $proto $1\\$" "$PORTSL" || { echo "ValueError: Port $proto/$1 is not defined" >&2; exit 1; }
               awk -v p="$proto" -v n="$1" '!($2 == p && $3 == n)' "$PORTSL" > "$PORTSL.new"; $MV -f "$PORTSL.new" "$PORTSL" ;;
          *) echo "usage: semanage port -a -t TYPE -p tcp PORT | -d -p tcp PORT | -l" >&2; exit 1 ;;
        esac ;;
      boolean|login|user|module|permissive) unsupported semanage "$obj" ;;
      *) echo "usage: semanage {fcontext,port} ...   (practice simulator)" >&2; exit 1 ;;
    esac ;;

  ausearch)       # ausearch -m AVC [-ts recent|today] [-c COMM]
    is_root || { echo "Error opening config file (Permission denied)" >&2; exit 1; }
    comm=""; while [ $# -gt 0 ]; do case $1 in -m) shift ;; -ts|-te) shift ;; -c) comm=$2; shift ;; -i) ;; esac; shift; done
    out=$(grep '^type=AVC' "$AUDIT" 2>/dev/null | { [ -n "$comm" ] && grep "comm=\\"$comm\\"" || cat; })
    if [ -z "$out" ]; then echo "<no matches>"; exit 1; fi
    echo "$out" | while IFS= read -r l; do echo "----"; echo "time->$(date)"; echo "$l"; done ;;

  # ----- for the other practice tools -----
  check-unit)     # may this unit's service start? (a port its domain may not bind)
    f=$1; dom=$(ini "$f" X-SELinux-Domain); conf=$(ini "$f" X-SELinux-Listen)
    [ -n "$dom" ] && [ -n "$conf" ] || exit 0
    m=$(se_mode); [ "$m" = disabled ] && exit 0
    set -- $(ini "$f" ExecStart) x; prog=$1; comm=$(basename "$prog")
    for p in $(sed -n 's/^[[:space:]]*Listen[[:space:]]\\{1,\\}\\([^[:space:]]*:\\)\\{0,1\\}\\([0-9]\\{1,5\\}\\).*/\\2/p' "$R$conf"); do
      t=$(port_type tcp "$p")
      allowed "$dom" bind "$t" && continue
      avc name_bind "$comm" "$$" "src=$p" "$dom" "system_u:object_r:$t:s0" tcp_socket
      jlog setroubleshoot "$$" "SELinux is preventing $prog from name_bind access on the tcp_socket port $p. For complete SELinux messages run: sealert -l $(cat /proc/sys/kernel/random/uuid 2>/dev/null | cut -c1-8)"
      [ "$m" = enforcing ] || continue
      echo "(13)Permission denied: AH00072: make_sock: could not bind to address [::]:$p"
      echo "no listening sockets available, shutting down"
      exit 1
    done ;;
  readable)       # domain path: may the domain read this file? (logs the AVC if not; true in Permissive)
    dom=$1; a=$(abspath "$2"); t=$(label_type "$a"); m=$(se_mode)
    [ "$m" = disabled ] && exit 0
    allowed "$dom" read "$t" && exit 0
    avc read "\${3:-$dom}" "$$" "name=\\"$(basename "$a")\\"" "$dom" "$(ctx "$a")" file
    [ "$m" = permissive ] ;;
  boot) c=$(se_config); [ -n "$c" ] && [ "$c" != disabled ] && echo "$c" > "$MODEF"; exit 0 ;;
  *) echo "sim-selinux: unknown tool '$me'" >&2; exit 2 ;;
esac
`;export{e as default};