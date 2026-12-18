var e=`#!/bin/sh
# Lantern Isle: prepares the practice machine. Runs as root inside the VM, in build mode (see docs/vm.md):
#   1. packages from Alpine (needs the network: open the game with ?build&net)
#   2. the player's account may use sudo
#   3. the practice simulator (RHEL-style tools: systemctl, journalctl, dnf, nmcli, SELinux...)
#   4. the island's other machines (real hosts in namespaces, with sshd)
#   5. all of it at boot, and now
# Safe to run again.   Options: --no-packages (skip step 1)   FIREWALLD=1 (also install firewalld)
set -e
cd "$(dirname "$0")"
PLAYER=\${PLAYER:-keeper}
say() { printf '\\n== %s\\n' "$*"; }

if [ "$1" != --no-packages ]; then
  say "packages"
  # the network (v86's card is virtio; the relay hands out an address)
  if ! ip route | grep -q '^default'; then
    ip link set eth0 up 2>/dev/null || true
    udhcpc -i eth0 -n -q -t 5 || { echo "No network. Open the game with ?build&net, or run: sh setup.sh --no-packages"; exit 1; }
  fi
  v=$(cut -d. -f1,2 /etc/alpine-release)
  # Alpine's two online repositories (a fresh install may only know the CD): main has bash, sudo, openssh...
  for r in main community; do
    grep -q "^https\\{0,1\\}://.*/v$v/$r\\$" /etc/apk/repositories || echo "https://dl-cdn.alpinelinux.org/alpine/v$v/$r" >> /etc/apk/repositories
  done
  apk update
  # bash and the GNU-style tools the lessons use; sudo; an editor; ssh (client and server); iproute2 for ip netns and
  # ss; curl, rsync, jq. (BusyBox covers ls, grep, sed, awk, find, tar, top, free, df, du, ps.)
  apk add bash sudo nano less curl rsync jq iproute2 openssh openssh-server openssh-keygen
  [ -n "$FIREWALLD" ] && apk add firewalld firewalld-openrc
fi

say "the player's account: $PLAYER"
# the machine's name first (services stamp it into the journal when they start)
hostname lighthouse; echo lighthouse > /etc/hostname
if ! id "$PLAYER" >/dev/null 2>&1; then
  adduser -D -s /bin/bash "$PLAYER"
  # a password for ssh between the island's hosts: PLAYER_PW=... sh setup.sh, or set it after with: passwd keeper
  if [ -n "$PLAYER_PW" ]; then echo "$PLAYER:$PLAYER_PW" | chpasswd; else echo "NOTE: $PLAYER has no password yet: passwd $PLAYER"; fi
fi
if id "$PLAYER" >/dev/null 2>&1; then
  addgroup "$PLAYER" wheel 2>/dev/null || true
  mkdir -p /etc/sudoers.d
  # wheel may use sudo without a password (the story decides passwords later)
  echo '%wheel ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/wheel; chmod 440 /etc/sudoers.d/wheel
  # sudo reads /etc/sudoers.d only if /etc/sudoers says so
  if command -v sudo >/dev/null && ! grep -Eq '^[@#]includedir /etc/sudoers.d' /etc/sudoers; then
    echo '@includedir /etc/sudoers.d' >> /etc/sudoers
  fi
  if command -v visudo >/dev/null; then visudo -c >/dev/null || echo "WARNING: visudo -c found a problem in the sudoers files"; fi
  # check: the player can become root
  su -s /bin/sh -c 'sudo -n true' "$PLAYER" && echo "sudo works for $PLAYER" || echo "WARNING: sudo doesn't work for $PLAYER yet"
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
# the game's hidden root shell on the second serial port (checker.js, installSim): at every boot
# (a root shell, not a login prompt: replace whatever runs there)
if ! grep -qx 'ttyS1::respawn:/bin/sh' /etc/inittab; then
  sed -i '/^ttyS1:/d' /etc/inittab; echo 'ttyS1::respawn:/bin/sh' >> /etc/inittab
  kill -HUP 1; pkill -f 'getty.*ttyS1' 2>/dev/null || true
fi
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
cat <<EOF

Done. Before saving the snapshot:
  passwd $PLAYER                      (if it has no password yet)
  free -m                             (memory left)
  ip link set eth0 down; rmmod virtio_net
  exit, then log in as $PLAYER; cd ~; clear
Then saveState() in the browser console, and:
  zstd -19 -f ~/Downloads/state.bin -o public/state.bin.zst
EOF
`;export{e as default};