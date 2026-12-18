var e=`#!/bin/sh
# nmcli (practice): RHEL's network tool, over the real interface.
# Connections are keyfiles in /etc/NetworkManager/system-connections (the RHEL place). \`nmcli con up\` really sets
# the address and route on the interface (ip), so the island's other hosts answer, or don't.
# Covers: nmcli; device status|show; connection show|add|modify|up|down|delete|reload; general hostname
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
NM="$R/etc/NetworkManager/system-connections"
ACT="$RUN/nm"; mkdir -p "$NM" "$ACT" 2>/dev/null

cfile() { for f in "$NM"/*.nmconnection; do [ -f "$f" ] && [ "$(ini "$f" id)" = "$1" ] && { echo "$f"; return; }; done; }
get() { ini "$1" "$2"; }
addrs() { sed -n 's/^address[0-9]*=\\([^,]*\\).*/\\1/p' "$1" | paste -sd, - | sed 's/,/, /g'; }
gw() { sed -n 's/^address[0-9]*=[^,]*,\\(.*\\)/\\1/p;s/^gateway=//p' "$1" | head -n 1; }
dnsl() { get "$1" dns | tr ';' ',' | sed 's/,$//;s/,/, /g'; }
active_on() { cat "$ACT/$1" 2>/dev/null; }                 # device -> connection id
dev_of() { get "$(cfile "$1")" interface-name; }
need_root() { is_root || { echo "Error: Failed to $1: Insufficient privileges." >&2; exit 1; }; }
nodev() { echo "Error: unknown connection '$1'." >&2; exit 10; }

ipv4_of() { ip -4 -o addr show dev "$1" 2>/dev/null | awk '{ print $4 }'; }
devices() { ls /sys/class/net 2>/dev/null; }

apply() {         # connection file -> the real interface
  f=$1; d=$(get "$f" interface-name); m=$(get "$f" method)
  [ -d "/sys/class/net/$d" ] || { echo "Error: Connection activation failed: No suitable device found for this connection (device $d not available)." >&2; exit 4; }
  case $m in
    auto) echo "Error: Connection activation failed: IP configuration could not be reserved (no available address, timeout, etc.)." >&2
          echo "Hint: use 'journalctl -xe NM_CONNECTION=$(get "$f" uuid) + NM_DEVICE=$d' to get more details." >&2
          jlog NetworkManager 412 "<warn>  [$(date +%s).0000] dhcp4 ($d): request timed out"; exit 4 ;;
    disabled) ip addr flush dev "$d" ;;
    *) a=$(sed -n 's/^address[0-9]*=\\([^,]*\\).*/\\1/p' "$f")
       [ -n "$a" ] || { echo "Error: Connection activation failed: ipv4.addresses: this property cannot be empty for 'method=manual'." >&2; exit 4; }
       ip addr flush dev "$d"; for x in $a; do ip addr add "$x" dev "$d"; done; ip link set dev "$d" up
       g=$(gw "$f"); [ -n "$g" ] && ip route replace default via "$g" dev "$d" 2>/dev/null
       dn=$(get "$f" dns | tr ';' ' '); [ -n "$dn" ] && { for x in $dn; do echo "nameserver $x"; done > "$R/etc/resolv.conf"; } ;;
  esac
  for x in "$ACT"/*; do [ -f "$x" ] && [ "$(cat "$x")" = "$(get "$f" id)" ] && rm -f "$x"; done
  get "$f" id > "$ACT/$d"
  jlog NetworkManager 412 "<info>  [$(date +%s).0000] device ($d): Activation: successful, device activated."
}

show_one() {
  f=$(cfile "$1"); [ -n "$f" ] || nodev "$1"; d=$(get "$f" interface-name)
  printf '%-40s%s\\n' connection.id: "$(get "$f" id)" connection.uuid: "$(get "$f" uuid)" \\
    connection.type: 802-3-ethernet connection.interface-name: "\${d:---}" \\
    connection.autoconnect: "$([ "$(get "$f" autoconnect)" = false ] && echo no || echo yes)" \\
    ipv4.method: "$(get "$f" method)" ipv4.dns: "$(dnsl "$f" | sed 's/^$/--/')" \\
    ipv4.addresses: "$(addrs "$f" | sed 's/^$/--/')" ipv4.gateway: "$(gw "$f" | sed 's/^$/--/')"
  if [ "$(active_on "$d")" = "$(get "$f" id)" ]; then
    printf '%-40s%s\\n' GENERAL.STATE: activated GENERAL.DEVICES: "$d"
    i=0; for a in $(ipv4_of "$d"); do i=$((i + 1)); printf '%-40s%s\\n' "IP4.ADDRESS[$i]:" "$a"; done
    printf '%-40s%s\\n' IP4.GATEWAY: "$(ip route show default dev "$d" 2>/dev/null | awk '{ print $3; exit }' | sed 's/^$/--/')"
  fi
}

load() {          # connection file -> variables
  c_id=$(get "$1" id); c_uuid=$(get "$1" uuid); c_dev=$(get "$1" interface-name); c_auto=$(get "$1" autoconnect)
  c_method=$(get "$1" method); c_addr=$(sed -n 's/^address[0-9]*=\\([^,]*\\).*/\\1/p' "$1" | tr '\\n' ' ')
  c_gw=$(gw "$1"); c_dns=$(get "$1" dns | tr ';' ' ')
}
save() {          # variables -> connection file (a NetworkManager keyfile)
  { printf '[connection]\\nid=%s\\nuuid=%s\\ntype=ethernet\\ninterface-name=%s\\nautoconnect=%s\\n\\n[ipv4]\\nmethod=%s\\n' \\
      "$c_id" "$c_uuid" "$c_dev" "\${c_auto:-true}" "\${c_method:-auto}"
    n=0; for x in $c_addr; do n=$((n + 1)); echo "address$n=$x"; done
    [ -n "$c_gw" ] && echo "gateway=$c_gw"
    [ -n "$(echo $c_dns)" ] && echo "dns=$(echo $c_dns | tr ' ' ';');"
  } > "$1"; chmod 644 "$1"   # (RHEL keeps them 600 and answers users through its daemon; here users read the file)
}
listop() {        # op current-list values -> new list
  case $1 in
    set) echo "$3" | tr ',' ' ' ;;
    add) echo "$2 $(echo "$3" | tr ',' ' ')" ;;
    del) for x in $2; do echo "$3" | tr ',' '\\n' | grep -qx "$x" || printf '%s ' "$x"; done ;;
  esac
}
modify() {        # id key value [key value...]
  id=$1; shift; f=$(cfile "$id"); [ -n "$f" ] || nodev "$id"; need_root "modify connection '$id'"
  load "$f"
  while [ $# -gt 0 ]; do k=$1; v=$2; [ $# -ge 2 ] || { echo "Error: value for '$k' is missing." >&2; exit 2; }; shift 2
    op=set; case $k in +*) op=add; k=\${k#+} ;; -*) op=del; k=\${k#-} ;; esac
    case $k in
      ipv4.addresses|ipv4.address) c_addr=$(listop $op "$c_addr" "$v") ;;
      ipv4.dns) c_dns=$(listop $op "$c_dns" "$v") ;;
      ipv4.gateway) c_gw=$v ;;
      ipv4.method) case $v in manual|auto|disabled) c_method=$v ;;
                   *) echo "Error: failed to modify ipv4.method: '$v' not among [auto, link-local, manual, shared, disabled]." >&2; exit 2 ;; esac ;;
      connection.autoconnect) case $v in yes|true) c_auto=true ;; no|false) c_auto=false ;; *) echo "Error: failed to modify connection.autoconnect: '$v' is not valid; use [true, false, yes, no]." >&2; exit 2 ;; esac ;;
      connection.id|con-name) c_id=$v ;;
      connection.interface-name|ifname) c_dev=$v ;;
      *) unsupported nmcli "connection modify $k" ;;
    esac
  done
  save "$f"
}

add() {           # type ethernet con-name X ifname Y [key value...]
  need_root "add connection"; name=""; dev=""; extra=""
  while [ $# -gt 0 ]; do case $1 in
    type) [ "$2" = ethernet ] || unsupported nmcli "connection add type $2"; shift 2 ;;
    con-name) name=$2; shift 2 ;; ifname) dev=$2; shift 2 ;;
    *) extra="$extra $1 $2"; shift 2 ;;
  esac; done
  [ -n "$name" ] || name="ethernet-$dev"
  [ -n "$(cfile "$name")" ] && { echo "Error: connection '$name' already exists." >&2; exit 2; }
  u=$(cat /proc/sys/kernel/random/uuid); f="$NM/$name.nmconnection"
  c_id=$name; c_uuid=$u; c_dev=$dev; c_auto=true; c_method=auto; c_addr=""; c_gw=""; c_dns=""; save "$f"
  if [ -n "$extra" ]; then
    modify "$name" $extra; load "$f"
    case $extra in *ipv4.method*) ;; *) [ -n "$(echo $c_addr)" ] && { c_method=manual; save "$f"; } ;; esac
  fi
  echo "Connection '$name' ($u) successfully added."
}

summary() {
  for d in $(devices); do
    c=$(active_on "$d")
    if [ "$d" = lo ]; then echo "lo: connected (externally) to lo"; else
      if [ -n "$c" ]; then echo "$d: connected to $c"; else echo "$d: disconnected"; fi; fi
    echo "        \\"$d\\""
    echo "        $([ "$d" = lo ] && echo "loopback (unknown)" || echo ethernet), $(cat /sys/class/net/$d/address), $([ "$d" = lo ] && echo sw || echo hw), mtu $(cat /sys/class/net/$d/mtu)"
    for a in $(ipv4_of "$d"); do echo "        inet4 $a"; done
    echo
  done
  echo "Use \\"nmcli device show\\" to get complete information about known devices and"
  echo "\\"nmcli connection show\\" to get an overview on active connection profiles."
}

help() {
  cat <<'EOF'
Usage: nmcli OBJECT { COMMAND | help }      (practice simulator)

  nmcli device status | show [DEV]
  nmcli connection show [--active] [NAME]
  nmcli connection add type ethernet con-name NAME ifname DEV [ipv4.addresses A/24 ipv4.gateway G ...]
  nmcli connection modify NAME ipv4.addresses 10.7.0.5/24 [+ipv4.dns 10.7.0.1 ...]
  nmcli connection up | down | delete NAME
  nmcli general hostname [NAME]

Changes need root (sudo). This is a practice simulator: \`connection up\` sets the real address.
EOF
}

obj=$1; [ $# -gt 0 ] && shift; sub=$1; [ $# -gt 0 ] && shift
case $obj in
  "") summary ;;
  -h|--help|help) help ;;
  --version|-v) echo "nmcli tool, version 1.48 (practice simulator)" ;;
  d|dev|device)
    case $sub in
      ""|s|status) printf '%-8s %-9s %-23s %s\\n' DEVICE TYPE STATE CONNECTION
         for d in $(devices); do c=$(active_on "$d")
           if [ "$d" = lo ]; then printf '%-8s %-9s %-23s %s\\n' lo loopback "connected (externally)" lo
           else printf '%-8s %-9s %-23s %s\\n' "$d" ethernet "$([ -n "$c" ] && echo connected || echo disconnected)" "\${c:---}"; fi
         done ;;
      sh|show) for d in \${1:-$(devices)}; do
           printf '%-40s%s\\n' GENERAL.DEVICE: "$d" GENERAL.TYPE: "$([ "$d" = lo ] && echo loopback || echo ethernet)" \\
             GENERAL.HWADDR: "$(cat /sys/class/net/$d/address 2>/dev/null)" GENERAL.MTU: "$(cat /sys/class/net/$d/mtu 2>/dev/null)" \\
             GENERAL.CONNECTION: "$(active_on "$d" | sed 's/^$/--/')"
           i=0; for a in $(ipv4_of "$d"); do i=$((i + 1)); printf '%-40s%s\\n' "IP4.ADDRESS[$i]:" "$a"; done; echo; done ;;
      *) unsupported nmcli "device $sub" ;;
    esac ;;
  c|con|connection)
    case $sub in
      ""|s|show)
        if [ "$1" = --active ] || [ "$1" = -a ]; then act=1; shift; fi
        if [ -n "$1" ]; then show_one "$1"; exit; fi
        printf '%-10s %-38s %-9s %s\\n' NAME UUID TYPE DEVICE
        for f in "$NM"/*.nmconnection; do [ -f "$f" ] || continue; d=$(get "$f" interface-name); id=$(get "$f" id)
          on=""; [ "$(active_on "$d")" = "$id" ] && on=$d; [ -n "$act" ] && [ -z "$on" ] && continue
          printf '%-10s %-38s %-9s %s\\n' "$id" "$(get "$f" uuid)" ethernet "\${on:---}"; done
        printf '%-10s %-38s %-9s %s\\n' lo 7c1d2b6e-1f0a-4c8e-9a43-lo0000000000 loopback lo ;;
      m|mod|modify) [ -n "$1" ] || { echo "Error: missing connection." >&2; exit 2; }; modify "$@" ;;
      a|add) add "$@" ;;
      up) f=$(cfile "$1"); [ -n "$f" ] || nodev "$1"; need_root "activate connection '$1'"; apply "$f"
          echo "Connection successfully activated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/$(date +%s | tail -c 3))" ;;
      down) f=$(cfile "$1"); [ -n "$f" ] || nodev "$1"; need_root "deactivate connection '$1'"; d=$(get "$f" interface-name)
          [ "$(active_on "$d")" = "$1" ] || { echo "Error: '$1' is not an active connection." >&2; exit 10; }
          ip addr flush dev "$d"; rm -f "$ACT/$d"
          echo "Connection '$1' successfully deactivated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/2)" ;;
      del|delete) f=$(cfile "$1"); [ -n "$f" ] || nodev "$1"; need_root "delete connection '$1'"
          d=$(get "$f" interface-name); u=$(get "$f" uuid); [ "$(active_on "$d")" = "$1" ] && { ip addr flush dev "$d"; rm -f "$ACT/$d"; }
          rm -f "$f"; echo "Connection '$1' ($u) successfully deleted." ;;
      reload|load) need_root "reload connections" ;;
      *) unsupported nmcli "connection $sub" ;;
    esac ;;
  g|general)
    case $sub in
      hostname) if [ -n "$1" ]; then hostnamectl set-hostname "$1"; else hostname; fi ;;
      ""|status) printf '%-10s %-12s %-10s %-8s %-8s %s\\n' STATE CONNECTIVITY WIFI-HW WIFI WWAN-HW WWAN
                 printf '%-10s %-12s %-10s %-8s %-8s %s\\n' connected limited missing enabled missing enabled ;;
      *) unsupported nmcli "general $sub" ;;
    esac ;;
  --sim-boot) for f in "$NM"/*.nmconnection; do [ -f "$f" ] && [ "$(get "$f" autoconnect)" != false ] && SIM_ASROOT=1 apply "$f" >/dev/null 2>&1; done ;;
  *) unsupported nmcli "$obj" ;;
esac
`;export{e as default};