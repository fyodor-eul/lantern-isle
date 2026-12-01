#!/bin/sh
# Runs the practice simulator's tests in a scratch root with BusyBox (the same tools Alpine has).
#   sh vm/test/run.sh            (as root; Linux; needs busybox, and iproute2 + openssh for the network test)
T=$(cd "$(dirname "$0")" && pwd)
export SIM_ROOT=/tmp/simroot SIM_LIB=/tmp/simroot/usr/local/lib/sim
BB=${BB:-/tmp/bbin}
export SIM_REAL_LS=$BB/ls SIM_REAL_MV=$BB/mv
# Alpine with the image's packages: BusyBox, but iproute2's ip and ss (and openssh) where installed
OV=/tmp/sim-overrides; mkdir -p $OV
for t in ip ss; do p=$(command -v -a $t 2>/dev/null | grep -v "$BB" | head -n 1); [ -z "$p" ] && p=$(ls /usr/bin/$t /bin/$t /usr/sbin/$t 2>/dev/null | head -n 1); [ -n "$p" ] && ln -sf "$p" $OV/$t; done
export PATH=$SIM_ROOT/usr/local/bin:$SIM_ROOT/usr/local/sbin:$OV:$BB:/usr/sbin:/usr/bin:/sbin:/bin
pass=0; fail=0
ok() { pass=$((pass + 1)); }
bad() { fail=$((fail + 1)); echo "FAIL: $1"; [ -n "$2" ] && echo "$2" | sed 's/^/      /'; }
check() {   # name, command, expected substring (or !substring)
  out=$(timeout 30 sh -c "$2" 2>&1)
  case $3 in !*) case $out in *"${3#!}"*) bad "$1" "$out" ;; *) ok ;; esac ;;
             *) case $out in *"$3"*) ok ;; *) bad "$1" "$out" ;; esac ;; esac
}
code() {    # name, command, exit code
  timeout 30 sh -c "$2" >/dev/null 2>&1; c=$?; [ "$c" = "$3" ] && ok || bad "$1 (exit $c, wanted $3)"
}
for f in "$T"/t-*.sh; do echo "== $(basename "$f")"; . "$f"; done
echo; echo "$pass passed, $fail failed"
[ $fail = 0 ]
