var e=`#!/bin/sh
# rpm (practice): queries only, over the practice package database dnf keeps (/var/lib/sim/HOST/rpmdb).
# Covers: -q NAME, -qa, -qi NAME, -ql NAME, -qc NAME, -qf FILE.  (Install with dnf.)
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
DB="$R/var/lib/sim/$HOSTID/rpmdb"
field() { sed -n "s/^$2[[:space:]]*:[[:space:]]*//p" "$1" | head -n 1; }
nevra() { echo "$(field "$1" Name)-$(field "$1" Version)-$(field "$1" Release).$(field "$1" Architecture)"; }
case $1 in
  --help|-h) cat <<'EOF'
rpm (practice simulator): query the installed packages. Install and remove with dnf.
  rpm -q NAME      is it installed?        rpm -qa         every installed package
  rpm -qi NAME     details                 rpm -ql NAME    its files
  rpm -qc NAME     its config files        rpm -qf FILE    which package owns a file
EOF
     exit 0 ;;
  --version) echo "RPM version 4.19 (practice simulator)"; exit 0 ;;
  -q) shift; rc=0; for p; do [ -f "$DB/$p" ] && nevra "$DB/$p" || { echo "package $p is not installed"; rc=1; }; done; exit $rc ;;
  -qa) for f in "$DB"/*; do case $f in *.files) ;; *) [ -f "$f" ] && nevra "$f" ;; esac; done | sort ;;
  -qi) shift; for p; do f="$DB/$p"; [ -f "$f" ] || { echo "package $p is not installed"; exit 1; }
         for k in Name Version Release Architecture Size License Summary Description; do printf '%-12s: %s\\n' "$k" "$(field "$f" $k)"; done; done ;;
  -ql|-qc) q=$1; shift; for p; do [ -f "$DB/$p" ] || { echo "package $p is not installed"; exit 1; }
         if [ -s "$DB/$p.files" ]; then if [ "$q" = -qc ]; then grep '^/etc/' "$DB/$p.files"; else cat "$DB/$p.files"; fi
         else echo "(contains no files)"; fi; done ;;
  -qf) shift; for f; do case $f in /*) ;; *) f="$(pwd)/$f" ;; esac
         o=$(grep -lx -- "$f" "$DB"/*.files 2>/dev/null | head -n 1)
         if [ -n "$o" ]; then nevra "\${o%.files}"; else echo "file $f is not owned by any package"; exit 1; fi; done ;;
  -i|-U|-e|--install|--erase|-ivh|-Uvh) echo "rpm (practice): install and remove packages with dnf here (sudo dnf install NAME)." >&2; exit 2 ;;
  *) unsupported rpm "$1" ;;
esac
`;export{e as default};