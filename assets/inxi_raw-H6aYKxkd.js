var e=`#!/bin/sh
# inxi (practice): a short system summary, read from the real /proc and /sys. Flags are accepted and ignored.
up=$(awk '{ s = int($1); printf "%dd %dh %dm", s / 86400, s % 86400 / 3600, s % 3600 / 60 }' /proc/uptime)
cpu=$(sed -n 's/^model name[[:space:]]*: //p' /proc/cpuinfo | head -n 1); n=$(grep -c '^processor' /proc/cpuinfo)
mt=$(awk '/MemTotal/ { print int($2 / 1024) }' /proc/meminfo); ma=$(awk '/MemAvailable/ { print int($2 / 1024) }' /proc/meminfo)
os=$(sed -n 's/^PRETTY_NAME="\\{0,1\\}\\([^"]*\\)"\\{0,1\\}/\\1/p' /etc/os-release 2>/dev/null)
echo "System:    Host: $(hostname) Kernel: $(uname -r) arch: $(uname -m) Distro: \${os:-Linux}"
echo "Machine:   Type: Kvm System: practice machine (v86)"
echo "CPU:       Info: \${n:-1}-core \${cpu:-unknown}"
echo "Graphics:  Message: No graphics. Serial console only."
echo "Drives:    $(df -h / | awk 'NR == 2 { print "Local Storage: total: " $2 " used: " $3 " (" $5 ")" }')"
echo "Network:   $(for d in $(ls /sys/class/net); do [ "$d" = lo ] && continue; printf 'IF: %s state: %s ' "$d" "$(cat /sys/class/net/$d/operstate)"; done)"
echo "Info:      Memory: total: \${mt} MiB available: \${ma} MiB Processes: $(ls -d /proc/[0-9]* | wc -l) Uptime: $up"
`;export{e as default};