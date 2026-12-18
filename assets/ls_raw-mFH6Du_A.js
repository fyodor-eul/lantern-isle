var e=`#!/bin/sh
# ls, with -Z (practice): shows SELinux contexts. Anything without Z goes straight to the real ls.
REAL=\${SIM_REAL_LS:-/bin/ls}
z=""; for a in "$@"; do case $a in --) break ;; --context) z=1 ;; --*) ;; -*Z*) z=1 ;; esac; done
[ -z "$z" ] && exec "$REAL" "$@"

. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
. "\${SIM_LIB:-/usr/local/lib/sim}/selinux.sh"
flags=""; paths=""; long=""; dir=""; n=0
for a in "$@"; do case $a in
  --context) ;; --*) flags="$flags $a" ;;
  -*) f=$(echo "\${a#-}" | tr -d Z); case $f in *l*) long=1 ;; esac; case $f in *d*) dir=1 ;; esac
      f=$(echo "$f" | tr -d 'ld1'); [ -n "$f" ] && flags="$flags -$f" ;;
  *) paths="$paths
$a"; n=$((n + 1)) ;;
esac; done
[ $n = 0 ] && { paths="
."; n=1; }

show() {          # shown-name full-path
  c=$(ctx "$(abspath "$2")")
  if [ -n "$long" ]; then
    "$REAL" -ld $flags "$2" 2>/dev/null | awk -v c="$c" -v n="$1" '{ $1 = $1 "."; out = $1 " " $2 " " $3 " " $4 " " c; for (i = 5; i <= 8; i++) out = out " " $i; print out " " n }'
  else echo "$c $1"; fi
}
first=1
echo "$paths" | while IFS= read -r p; do
  [ -n "$p" ] || continue
  [ -e "$p" ] || [ -L "$p" ] || { echo "ls: $p: No such file or directory" >&2; continue; }
  if [ -d "$p" ] && [ -z "$dir" ]; then
    [ $n -gt 1 ] && { [ -z "$first" ] && echo; echo "$p:"; }
    "$REAL" -1 $flags "$p" | while IFS= read -r e; do show "$e" "\${p%/}/$e"; done
  else show "$p" "$p"; fi
  first=""
done
`;export{e as default};