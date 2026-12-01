#!/bin/sh
# Lantern Isle: prepares the practice machine. Runs as root inside the VM, in build mode (see docs/vm.md):
#   1. packages from Alpine (needs the network: open the game with ?build&net)
#   2. the player's account may use sudo
#   3. the practice simulator (RHEL-style tools: systemctl, journalctl, dnf, nmcli, SELinux...)
#   4. the island's other machines (real hosts in namespaces, with sshd)
#   5. all of it at boot, and now
# Safe to run again.   Options: --no-packages (skip step 1)   FIREWALLD=1 (also install firewalld)
set -e
cd "$(dirname "$0")"
PLAYER=${PLAYER:-$(ls /home | head -n 1)}
say() { printf '\n== %s\n' "$*"; }

if [ "$1" != --no-packages ]; then
  say "packages"
  # the network (v86's card is virtio; the relay hands out an address)
  if ! ip route | grep -q '^default'; then
    ip link set eth0 up 2>/dev/null || true
    udhcpc -i eth0 -n -q -t 5 || { echo "No network. Open the game with ?build&net, or run: sh setup.sh --no-packages"; exit 1; }
  fi
  v=$(cut -d. -f1,2 /etc/alpine-release)
  grep -q community /etc/apk/repositories || echo "https://dl-cdn.alpinelinux.org/alpine/v$v/community" >> /etc/apk/repositories
  apk update
  # bash and the GNU-style tools the lessons use; sudo; an editor; ssh (client and server); iproute2 for ip netns and
  # ss; curl, rsync, jq. (BusyBox covers ls, grep, sed, awk, find, tar, top, free, df, du, ps.)
  apk add bash sudo nano less curl rsync jq iproute2 openssh openssh-server openssh-keygen
  [ -n "$FIREWALLD" ] && apk add firewalld firewalld-openrc
fi

say "the player's account: $PLAYER"
if [ -n "$PLAYER" ] && id "$PLAYER" >/dev/null 2>&1; then
  addgroup "$PLAYER" wheel 2>/dev/null || true
  mkdir -p /etc/sudoers.d
  # wheel may use sudo without a password (the story decides passwords later)
  echo '%wheel ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/wheel; chmod 440 /etc/sudoers.d/wheel
fi

say "practice simulator"
sh sim/install.sh lighthouse
# a starter service on this machine: Mabel's own status page
cat > /usr/lib/systemd/system/mabel.service <<'EOF'
[Unit]
Description=Mabel, the island relay

[Service]
ExecStart=/usr/local/libexec/mabeld

[Install]
WantedBy=multi-user.target
EOF
mkdir -p /usr/local/libexec
cat > /usr/local/libexec/mabeld <<'EOF'
#!/bin/sh
# mabeld: Mabel's relay daemon (practice). Says hello, then reports every minute.
echo "relay up: island link on ens3"
while :; do sleep 60; echo "relay ok: $(cut -d' ' -f1 /proc/loadavg) load"; done
EOF
chmod 755 /usr/local/libexec/mabeld
mkdir -p /etc/systemd/system/multi-user.target.wants
ln -sf /usr/lib/systemd/system/mabel.service /etc/systemd/system/multi-user.target.wants/mabel.service
mkdir -p /run/sshd /var/empty

say "the island's machines"
island-net init

say "at boot"
mkdir -p /etc/local.d
cat > /etc/local.d/sim.start <<'EOF'
#!/bin/sh
# Lantern Isle: the island's network and hosts, then this machine's network, SELinux mode and services
mkdir -p /run/sshd
/usr/local/sbin/island-net start >/dev/null 2>&1
/usr/local/sbin/sim-host-init --boot >/dev/null 2>&1
EOF
chmod 755 /etc/local.d/sim.start
rc-update add local default >/dev/null 2>&1 || true

say "starting it now"
/etc/local.d/sim.start
island-net status
systemctl list-units
echo; echo "Done. Check: free -m (memory), then save the snapshot: saveState() in the browser console."
