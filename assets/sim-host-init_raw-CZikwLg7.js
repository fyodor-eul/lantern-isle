var e=`#!/bin/sh
# The first process of an island host (island-net starts it inside the host's namespaces), and of this machine at
# boot (sim-boot): SELinux mode from its config, its network connection, its enabled services. Then it waits.
#   sim-host-init NAME          (a host: stays, as the host's "init")
#   sim-host-init --boot        (this machine: returns)
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
sim-selinux boot
nmcli --sim-boot
systemctl --sim-boot
[ "$1" = --boot ] && exit 0
jlog systemd 1 "Reached target multi-user.target - Multi-User System."
trap 'exit 0' TERM INT
while :; do sleep 3600 & wait $!; done
`;export{e as default};