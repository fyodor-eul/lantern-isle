var e=`#!/bin/sh
# island-net: the island's other machines, for real. Each host in /etc/sim/island.conf (but the first, which is this
# machine) is a network namespace with its own address on a shared bridge, its own hostname (UTS namespace) and its
# own /etc/ssh, /home, /root, /tmp, units and web pages (bind mounts in a mount namespace). Programs and users are
# shared with the lighthouse. Each host runs a real sshd, so \`ssh keeper@weather\` really logs in somewhere else.
#
#   island-net init     create each host's files (setup.sh runs it once; a rerun keeps what's there)
#   island-net start    bring the network and the hosts up (at boot)
#   island-net stop
#   island-net status
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
CONF="$R/etc/sim/island.conf"
HOSTS="$R/srv/hosts"
IRUN="$R/run/sim/island"
BR=isl-br
NET=24
# what each host has of its own (path on the host <- $HOSTS/NAME/path)
OWN="/etc/ssh /home /root /etc/systemd/system /usr/lib/systemd/system /etc/NetworkManager/system-connections /var/www /etc/httpd"

hosts() { grep -v '^[[:space:]]*#' "$CONF" | awk 'NF >= 2 { print $1, $2 }'; }
me() { hosts | head -n 1 | cut -d' ' -f1; }

nm_keyfile() {    # dir name ip
  mkdir -p "$1"; f="$1/island.nmconnection"; [ -e "$f" ] && return
  printf '[connection]\\nid=island\\nuuid=%s\\ntype=ethernet\\ninterface-name=ens3\\nautoconnect=true\\n\\n[ipv4]\\nmethod=manual\\naddress1=%s/%s\\n' \\
    "$(cat /proc/sys/kernel/random/uuid)" "$2" "$NET" > "$f"; chmod 644 "$f"
}

init() {
  lh=$(me)
  # this machine: its island connection, and /etc/hosts for every host
  nm_keyfile "$R/etc/NetworkManager/system-connections" "$(hosts | head -n 1 | cut -d' ' -f2)"
  touch "$R/etc/hosts"
  hosts | while read -r h ip; do grep -q "[[:space:]]$h\\$" "$R/etc/hosts" || printf '%s\\t%s\\n' "$ip" "$h" >> "$R/etc/hosts"; done
  hosts | tail -n +2 | while read -r h ip; do
    d="$HOSTS/$h"; [ -e "$d/sim-hostid" ] && continue
    for p in $OWN; do mkdir -p "$d$p"; done
    echo "$h" > "$d/sim-hostid"; echo "$h" > "$d/hostname"
    chmod 700 "$d/root"
    # its own users' homes (the same accounts as the lighthouse, empty homes)
    for u in $(ls "$R/home" 2>/dev/null); do
      mkdir -p "$d/home/$u"; chown "$u:" "$d/home/$u" 2>/dev/null; chown "$(stat -c %U "$R/home/$u"):$(stat -c %G "$R/home/$u")" "$d/home/$u" 2>/dev/null
    done
    # sshd: its own keys and config
    ssh-keygen -q -t ed25519 -N "" -f "$d/etc/ssh/ssh_host_ed25519_key" -C "root@$h"
    cat > "$d/etc/ssh/sshd_config" <<EOF
# $h: OpenSSH server configuration (see man sshd_config). Restart after a change: systemctl restart sshd
Port 22
ListenAddress 0.0.0.0
HostKey $R/etc/ssh/ssh_host_ed25519_key
PidFile none

PermitRootLogin no
PasswordAuthentication yes
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys
X11Forwarding no
AllowTcpForwarding yes
ClientAliveInterval 0
Subsystem sftp internal-sftp
EOF
    cat > "$d/usr/lib/systemd/system/sshd.service" <<EOF
[Unit]
Description=OpenSSH server daemon

[Service]
ExecStart=/usr/sbin/sshd -D -e -f $R/etc/ssh/sshd_config

[Install]
WantedBy=multi-user.target
EOF
    mkdir -p "$d/etc/systemd/system/multi-user.target.wants"
    ln -sf /usr/lib/systemd/system/sshd.service "$d/etc/systemd/system/multi-user.target.wants/sshd.service"
    nm_keyfile "$d/etc/NetworkManager/system-connections" "$ip"
    mkdir -p "$R/var/lib/sim/$h/rpmdb"; cp "$R/var/lib/sim/$lh/rpmdb/"* "$R/var/lib/sim/$h/rpmdb/" 2>/dev/null
    echo "island-net: $h ($ip) created in $d"
  done
}

start() {
  stop >/dev/null 2>&1
  mkdir -p "$IRUN"
  ip link add "$BR" type bridge && ip link set "$BR" up
  # this machine's end: ens3 (its address comes from nmcli's "island" connection)
  ip link add ens3 type veth peer name isl-lh && ip link set isl-lh master "$BR" && ip link set isl-lh up && ip link set ens3 up
  hosts | tail -n +2 | while read -r h ip; do
    d="$HOSTS/$h"; [ -e "$d/sim-hostid" ] || { echo "island-net: $h has no files yet (island-net init)" >&2; continue; }
    ip netns add "$h"
    ip link add "isl-$h" type veth peer name "tmp-$h"
    ip link set "isl-$h" master "$BR" && ip link set "isl-$h" up
    ip link set "tmp-$h" netns "$h"
    ip netns exec "$h" ip link set "tmp-$h" name ens3
    ip netns exec "$h" ip link set lo up
    ip netns exec "$h" ip link set ens3 up
    # the host itself: own hostname, own files, then its init (network, SELinux mode, enabled services)
    binds=""; for p in $OWN; do binds="$binds mount --bind '$d$p' '$R$p';"; done
    setsid ip netns exec "$h" unshare -m -u sh -c "
      hostname '$h'; mkdir -p $(for p in $OWN; do printf "'%s' " "$R$p"; done)
      $binds
      mount --bind '$d/sim-hostid' '$R/etc/sim-hostid'; mount --bind '$d/hostname' '$R/etc/hostname'
      [ -z '$R' ] && mount -t tmpfs -o mode=1777 tmpfs /tmp   # its own /tmp (not in tests, whose root is in /tmp)
      echo \\$\\$ > '$IRUN/$h.pid'
      exec sim-host-init '$h'" < /dev/null >> "$R/var/log/sim/$h.console" 2>&1 &
  done
  sleep 1
  status
}

stop() {
  hosts | tail -n +2 | while read -r h ip; do
    pids=$(ip netns pids "$h" 2>/dev/null); [ -n "$pids" ] && kill $pids 2>/dev/null
    sleep 0.2; pids=$(ip netns pids "$h" 2>/dev/null); [ -n "$pids" ] && kill -9 $pids 2>/dev/null
    ip netns del "$h" 2>/dev/null; ip link del "isl-$h" 2>/dev/null
    rm -f "$IRUN/$h.pid" "$R/run/sim/$h"/*.pid
  done
  ip link del ens3 2>/dev/null; ip link del "$BR" 2>/dev/null
  rm -f "$R/run/sim/$(me)/nm/ens3"
}

status() {
  printf '%-12s %-12s %s\\n' HOST ADDRESS STATE
  hosts | while read -r h ip; do
    if [ "$h" = "$(me)" ]; then s="this machine"
    elif [ -n "$(ip netns pids "$h" 2>/dev/null)" ]; then s="up"
    else s="down"; fi
    printf '%-12s %-12s %s\\n' "$h" "$ip" "$s"
  done
}

case $1 in
  init) init ;; start) start ;; stop) stop ;; status|"") status ;;
  *) echo "usage: island-net init|start|stop|status" >&2; exit 2 ;;
esac
`;export{e as default};