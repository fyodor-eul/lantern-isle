var e=`#!/bin/sh
# mv (practice): the real mv, and then the SELinux rule a moved file follows: it keeps its old label.
# (A copy gets the label of where it lands; a moved file doesn't. Fix it with restorecon.)
REAL=\${SIM_REAL_MV:-/bin/mv}
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh" 2>/dev/null
. "\${SIM_LIB:-/usr/local/lib/sim}/selinux.sh" 2>/dev/null || exec "$REAL" "$@"
[ "$(se_mode)" = disabled ] && exec "$REAL" "$@"
srcs=""; dest=""; for a in "$@"; do case $a in -*) ;; *) [ -n "$dest" ] && srcs="$srcs
$dest"; dest=$a ;; esac; done
# every path being moved, with its label now
tmp="$RUN/.mv.$$"; : > "$tmp"
echo "$srcs" | while IFS= read -r s; do [ -n "$s" ] && [ -e "$s" ] || continue
  a=$(abspath "$s"); find "$a" 2>/dev/null | while IFS= read -r q; do printf '%s\\t%s\\t%s\\n' "$a" "$q" "$(label_type "$q")"; done
done >> "$tmp"
"$REAL" "$@"; rc=$?
if [ $rc = 0 ]; then
  if [ -d "$dest" ]; then d=$(abspath "$dest"); into=1; else d=$(abspath "$dest"); into=""; fi
  while IFS="$(printf '\\t')" read -r top q t; do
    if [ -n "$into" ]; then new="$d/$(basename "$top")\${q#$top}"; else new="$d\${q#$top}"; fi
    clear_label "$q"
    [ "$(rule_type "$new")" != "$t" ] && set_label "$new" "$t"
  done < "$tmp"
fi
rm -f "$tmp"; exit $rc
`;export{e as default};