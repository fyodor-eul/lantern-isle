var e=`#!/bin/sh
# dnf (practice): RHEL's package manager, over an offline practice repository.
# A package is a folder in /usr/local/share/sim/pkgs/NAME: an \`info\` file, a \`files/\` tree copied into / when it's
# installed, and an optional \`post\` script (run after installing). Installed packages are recorded per host in
# /var/lib/sim/HOST/rpmdb (rpm reads it too). Real software that's simply there (bash, nano, sudo...) is recorded as
# installed by setup.sh, so rpm -qa isn't empty.
# Covers: install remove list info search repolist check-update upgrade clean provides
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"

PKGS="$R/usr/local/share/sim/pkgs"
DB="$R/var/lib/sim/$HOSTID/rpmdb"
mkdir -p "$DB" 2>/dev/null

field() { sed -n "s/^$2[[:space:]]*:[[:space:]]*//p" "$1" | head -n 1; }   # info-file field
nevra() { f=$1; echo "$(field "$f" Name)-$(field "$f" Version)-$(field "$f" Release).$(field "$f" Architecture)"; }
installed() { [ -f "$DB/$1" ]; }
known() { [ -f "$PKGS/$1/info" ]; }
need_root() {
  is_root && return
  echo "Error: This command has to be run with superuser privileges (under the root user on most systems)." >&2
  exit 1
}
header() { echo "Last metadata expiration check: 0:04:12 ago on $(date '+%a %d %b %Y %I:%M:%S %p %Z')."; }
line() { echo "================================================================================"; }
ask() {   # Is this ok [y/N]  (-y: yes)
  [ -n "$yes" ] && return 0
  printf 'Is this ok [y/N]: '; read -r ans
  case $ans in y|Y|yes) return 0 ;; esac
  echo "Operation aborted."; exit 1
}

install_pkgs() {
  need_root; header
  todo=""; rc=0
  for p in "$@"; do
    if installed "$p"; then echo "Package $(nevra "$DB/$p") is already installed."
    elif known "$p"; then todo="$todo $p"
    else echo "No match for argument: $p"; rc=1; fi
  done
  [ $rc = 1 ] && { echo "Error: Unable to find a match:$(for p; do known "$p" || installed "$p" || printf ' %s' "$p"; done)" >&2; exit 1; }
  echo "Dependencies resolved."
  [ -z "$todo" ] && { echo "Nothing to do."; echo "Complete!"; exit 0; }
  line; printf ' %-24s %-13s %-22s %-18s %s\\n' Package Architecture Version Repository Size; line
  echo "Installing:"
  for p in $todo; do f="$PKGS/$p/info"
    printf ' %-24s %-13s %-22s %-18s %s\\n' "$p" "$(field "$f" Architecture)" "$(field "$f" Version)-$(field "$f" Release)" "$(field "$f" Repository)" "$(field "$f" Size)"
  done
  echo; echo "Transaction Summary"; line
  n=$(echo $todo | wc -w); echo "Install  $n Package$([ "$n" -gt 1 ] && echo s)"; echo
  ask
  echo "Downloading Packages:"
  for p in $todo; do printf '%-62s %s\\n' "$(nevra "$PKGS/$p/info").rpm" "$(field "$PKGS/$p/info" Size)"; done
  echo "Running transaction"
  i=0; for p in $todo; do i=$((i + 1))
    printf '  %-17s: %-48s %s/%s\\n' Installing "$(nevra "$PKGS/$p/info")" "$i" "$n"
    [ -d "$PKGS/$p/files" ] && (cd "$PKGS/$p/files" && find . ! -type d | sed 's#^\\.##' > "$DB/.files.$p" && cp -a . "$R/")
    cp "$PKGS/$p/info" "$DB/$p"; cat "$DB/.files.$p" >> "$DB/$p.files" 2>/dev/null; rm -f "$DB/.files.$p"
    [ -x "$PKGS/$p/post" ] && SIM_ROOT=$R "$PKGS/$p/post" >/dev/null 2>&1
  done
  echo; echo "Installed:"; for p in $todo; do echo "  $(nevra "$DB/$p")"; done; echo; echo "Complete!"
}

remove_pkgs() {
  need_root
  todo=""
  for p in "$@"; do installed "$p" && todo="$todo $p" || echo "No match for argument: $p"; done
  [ -z "$todo" ] && { echo "No packages marked for removal."; echo "Dependencies resolved."; echo "Nothing to do."; echo "Complete!"; exit 0; }
  echo "Dependencies resolved."; line; printf ' %-24s %-13s %-22s %-18s %s\\n' Package Architecture Version Repository Size; line
  echo "Removing:"
  for p in $todo; do f="$DB/$p"
    printf ' %-24s %-13s %-22s %-18s %s\\n' "$p" "$(field "$f" Architecture)" "$(field "$f" Version)-$(field "$f" Release)" @System "$(field "$f" Size)"
  done
  echo; echo "Transaction Summary"; line; n=$(echo $todo | wc -w); echo "Remove  $n Package$([ "$n" -gt 1 ] && echo s)"; echo
  ask; echo "Running transaction"
  for p in $todo; do
    printf '  %-17s: %s\\n' Erasing "$(nevra "$DB/$p")"
    # its service stops first; its files go (config files you changed are kept as .rpmsave)
    for u in $(grep '\\.service$' "$DB/$p.files" 2>/dev/null); do systemctl stop "$(basename "$u")" >/dev/null 2>&1; done
    while read -r f; do [ -n "$f" ] || continue
      case $f in /etc/*) if ! cmp -s "$R$f" "$PKGS/$p/files$f"; then mv "$R$f" "$R$f.rpmsave" 2>/dev/null; continue; fi ;; esac
      rm -f "$R$f"
    done < "$DB/$p.files" 2>/dev/null
    rm -f "$DB/$p" "$DB/$p.files"
  done
  echo; echo "Removed:"; for p in $todo; do echo "  $p"; done; echo; echo "Complete!"
}

list_pkgs() {
  what=\${1:-all}
  if [ "$what" != available ]; then echo "Installed Packages"
    for f in "$DB"/*; do case $f in *.files) continue ;; esac; [ -f "$f" ] || continue
      printf '%-36s %-24s %s\\n' "$(basename "$f").$(field "$f" Architecture)" "$(field "$f" Version)-$(field "$f" Release)" @System
    done; fi
  if [ "$what" != installed ]; then
    out=$(for d in "$PKGS"/*/; do p=$(basename "$d"); installed "$p" && continue; f="$d/info"
      printf '%-36s %-24s %s\\n' "$p.$(field "$f" Architecture)" "$(field "$f" Version)-$(field "$f" Release)" "$(field "$f" Repository)"
    done)
    [ -n "$out" ] && { echo "Available Packages"; echo "$out"; }
  fi
}

info_pkg() {
  for p; do
    if installed "$p"; then f="$DB/$p"; echo "Installed Packages"; repo="@System"
    elif known "$p"; then f="$PKGS/$p/info"; echo "Available Packages"; repo=$(field "$f" Repository)
    else echo "Error: No matching Packages to list" >&2; exit 1; fi
    for k in Name Version Release Architecture Size; do printf '%-13s: %s\\n' "$k" "$(field "$f" $k)"; done
    printf '%-13s: %s\\n' Repository "$repo" Summary "$(field "$f" Summary)" License "$(field "$f" License)"
    printf '%-13s: %s\\n' Description "$(field "$f" Description)"; echo
  done
}

help() {
  cat <<'EOF'
usage: dnf [options] COMMAND      (practice simulator)

  install PACKAGE...     Install packages (-y: don't ask)
  remove PACKAGE...      Remove packages
  list [installed|available]
  info PACKAGE...        Show details about a package
  search WORD            Search package names and summaries
  provides FILE          Which package provides a file
  repolist               Show the configured repositories
  check-update, upgrade  Look for updates
  clean all              Remove cached data

The repositories here are offline practice repositories on the island.
This is a practice simulator: installing a package installs its real files and services.
EOF
}

yes=""; args=""
for a in "$@"; do case $a in
  -y|--assumeyes) yes=1 ;; -q|--quiet|--refresh|-C) ;;
  -h|--help) help; exit 0 ;; --version) echo "4.20.0 (practice simulator)"; exit 0 ;;
  -*) unsupported dnf "$a" ;; *) args="$args $a" ;;
esac; done
set -- $args
cmd=$1; [ $# -gt 0 ] && shift
case $cmd in
  install|in) [ $# -gt 0 ] || { echo "Error: Need to pass a list of pkgs to install" >&2; exit 1; }; install_pkgs "$@" ;;
  remove|erase|rm) [ $# -gt 0 ] || { echo "Error: Need to pass a list of pkgs to remove" >&2; exit 1; }; remove_pkgs "$@" ;;
  list|ls) header; list_pkgs "$1" ;;
  info) header; info_pkg "$@" ;;
  search) header; w=$1; [ -n "$w" ] || { echo "Error: Need to pass a search term" >&2; exit 1; }
          echo "======================== Name & Summary Matched: $w ========================"
          for d in "$PKGS"/*/; do f="$d/info"; p=$(basename "$d")
            { echo "$p"; field "$f" Summary; } | grep -qi -- "$w" && printf '%s.%s : %s\\n' "$p" "$(field "$f" Architecture)" "$(field "$f" Summary)"
          done ;;
  provides|whatprovides) header; for d in "$PKGS"/*/; do p=$(basename "$d")
            [ -e "$d/files$1" ] && { echo "$(nevra "$d/info") : $(field "$d/info" Summary)"; echo "Repo        : $(field "$d/info" Repository)"; echo "Matched from:"; echo "Filename    : $1"; echo; exit 0; }
          done; echo "Error: No matches found." >&2; exit 1 ;;
  repolist) printf '%-20s %s\\n' "repo id" "repo name" island-baseos "Lantern Isle BaseOS (practice)" island-appstream "Lantern Isle AppStream (practice)" ;;
  check-update|upgrade|update) header; [ "$cmd" = check-update ] || need_root; echo "Dependencies resolved."; echo "Nothing to do."; echo "Complete!" ;;
  clean) need_root; echo "0 files removed" ;;
  "") help; exit 1 ;;
  *) unsupported dnf "$cmd" ;;
esac
`;export{e as default};