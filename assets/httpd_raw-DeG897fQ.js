var e=`#!/bin/sh
# httpd (practice): Apache's name and config, BusyBox httpd underneath.
# Reads Listen and DocumentRoot from /etc/httpd/conf/httpd.conf. Serves a copy of DocumentRoot that holds only what
# SELinux lets httpd_t read (checked every 2 seconds, so restorecon takes effect without a restart); a file it may
# not read is missing from the copy (BusyBox answers 404 where Apache would say 403) and logged as an AVC.
. "\${SIM_LIB:-/usr/local/lib/sim}/common.sh"
. "\${SIM_LIB:-/usr/local/lib/sim}/selinux.sh"
conf="$R/etc/httpd/conf/httpd.conf"
[ "$1" = -t ] && { [ -f "$conf" ] && { echo "Syntax OK"; exit 0; } || { echo "httpd: Could not open configuration file $conf: No such file or directory"; exit 1; }; }
port=$(sed -n 's/^[[:space:]]*Listen[[:space:]]\\{1,\\}\\([^[:space:]]*:\\)\\{0,1\\}\\([0-9]\\{1,5\\}\\).*/\\2/p' "$conf" | head -n 1)
root=$(sed -n 's/^[[:space:]]*DocumentRoot[[:space:]]\\{1,\\}"\\{0,1\\}\\([^"]*\\)"\\{0,1\\}.*/\\1/p' "$conf" | head -n 1)
port=\${port:-80}; root=\${root:-/var/www/html}
shadow="$RUN/httpd-root"; cache="$RUN/httpd-verdicts"; mkdir -p "$shadow"; : > "$cache"

sync() {
  # what's no longer in DocumentRoot goes
  (cd "$shadow" && find . -type f) | while IFS= read -r f; do [ -e "$R$root/$f" ] || rm -f "$shadow/$f"; done
  (cd "$R$root" 2>/dev/null && find . -type f) | while IFS= read -r f; do
    src="$R$root/\${f#./}"; a=$(abspath "$src"); key="$a|$(label_type "$a")|$(se_mode)"
    if ! grep -qxF "$key ok" "$cache" && ! grep -qxF "$key no" "$cache"; then
      if sim-selinux readable httpd_t "$src" httpd; then echo "$key ok" >> "$cache"; else echo "$key no" >> "$cache"; fi
    fi
    mkdir -p "$(dirname "$shadow/$f")"
    if grep -qxF "$key ok" "$cache"; then cp -p "$src" "$shadow/$f" && chmod a+r "$shadow/$f"; else rm -f "$shadow/$f"; fi
  done
  [ -e "$R$root/index.html" ] || cp "$R/usr/share/httpd/noindex/index.html" "$shadow/index.html" 2>/dev/null
}
sync
( while sleep 2; do sync; done ) &
echo "AH00558: httpd: Could not reliably determine the server's fully qualified domain name, using $(hostname). Set the 'ServerName' directive globally to suppress this message"
exec busybox httpd -f -p "$port" -h "$shadow" -u apache
`;export{e as default};