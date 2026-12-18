var e=`# SELinux (practice): the labels, rules and policy behind getenforce, chcon, restorecon, semanage, ls -Z, and the
# checks the practice services make. Sourced after common.sh.
#
# Real SELinux needs the kernel; this one keeps the same ideas in files:
#   a file's type     = an explicit label (chcon; mv keeps the old one) or else the rules (file_contexts)
#   restorecon        = drop explicit labels that differ from the rules
#   a confined service (X-SELinux-Domain= in its unit) may only read the types and bind the port types its domain is
#   allowed (/etc/sim/selinux/policy); in Enforcing mode anything else is denied and logged as an AVC.

SE="$R/etc/selinux"
FC="$SE/targeted/contexts/files/file_contexts"
FCL="$FC.local"
LABELS="$R/var/lib/sim/$HOSTID/labels"          # path<TAB>type
PORTS="$R/etc/sim/selinux/ports"                 # type proto ports   (base)
PORTSL="$R/var/lib/sim/$HOSTID/ports.local"      # the same, added with semanage
POLICY="$R/etc/sim/selinux/policy"               # domain read|bind type...
AUDIT="$R/var/log/audit/audit.log"
MODEF="$RUN/selinux.mode"
mkdir -p "$(dirname "$LABELS")" "$(dirname "$AUDIT")" 2>/dev/null; touch "$LABELS" "$PORTSL" 2>/dev/null

se_config() { sed -n 's/^SELINUX=//p' "$SE/config" 2>/dev/null | head -n 1; }
se_mode() {       # enforcing / permissive / disabled
  c=$(se_config); [ "$c" = disabled ] && { echo disabled; return; }
  cat "$MODEF" 2>/dev/null || echo "\${c:-enforcing}"
}
abspath() {       # an absolute path, without following the last symlink
  case $1 in /*) p=$1 ;; *) p="$(pwd)/$1" ;; esac
  d=$(cd "$(dirname "$p")" 2>/dev/null && pwd -P) || d=$(dirname "$p")
  b=$(basename "$p"); [ "$b" = . ] && echo "$d" || echo "\${d%/}/$b"
}
rule_type() {     # the type the rules give a path (the last matching rule wins; local rules after base ones)
  cat "$FC" "$FCL" 2>/dev/null | awk -v p="\${1#$R}" '
    NF >= 2 && $1 !~ /^#/ { re = "^" $1 "$"; if (p ~ re) { n = split($NF, c, ":"); t = c[3] } }
    END { print (t == "" ? "default_t" : t) }'
}
label_type() {    # explicit label, else the rules
  t=$(awk -F '\\t' -v p="$1" '$1 == p { t = $2 } END { print t }' "$LABELS")
  echo "\${t:-$(rule_type "$1")}"
}
ctx() {           # the full context, as ls -Z shows it
  t=$(awk -F '\\t' -v p="$1" '$1 == p { t = $2 } END { print t }' "$LABELS")
  if [ -n "$t" ]; then echo "unconfined_u:object_r:$t:s0"; else echo "system_u:object_r:$(rule_type "$1"):s0"; fi
}
set_label() { clear_label "$1"; printf '%s\\t%s\\n' "$1" "$2" >> "$LABELS"; }
clear_label() { awk -F '\\t' -v p="$1" '$1 != p' "$LABELS" > "$LABELS.new" && $MV -f "$LABELS.new" "$LABELS"; }

port_type() {     # proto port
  t=$(cat "$PORTSL" "$PORTS" 2>/dev/null | awk -v pr="$1" -v po="$2" '
    $2 == pr { n = split($3, l, ","); for (i = 1; i <= n; i++) {
      if (split(l[i], r, "-") == 2) { if (po >= r[1] && po <= r[2]) { print $1; exit } } else if (l[i] == po) { print $1; exit } } }')
  [ -n "$t" ] && { echo "$t"; return; }
  if [ "$2" -lt 1024 ]; then echo reserved_port_t; else echo unreserved_port_t; fi
}
allowed() {       # domain perm type: may it?
  awk -v d="$1" -v p="$2" -v t="$3" '$1 == d && $2 == p { for (i = 3; i <= NF; i++) if ($i == t) ok = 1 } END { exit !ok }' "$POLICY"
}
avc() {           # perm, comm, pid, detail ("src=8080" / "name=\\"x\\""), scontext type, tcontext, tclass
  m=$(se_mode); pm=0; [ "$m" = permissive ] && pm=1
  printf 'type=AVC msg=audit(%s.%03d:%d): avc:  denied  { %s } for  pid=%s comm="%s" %s scontext=system_u:system_r:%s:s0 tcontext=%s tclass=%s permissive=%s\\n' \\
    "$(date +%s)" "$(( $(date +%s) % 1000 ))" "$$" "$1" "$3" "$2" "$4" "$5" "$6" "$7" "$pm" >> "$AUDIT"
}
`;export{e as default};