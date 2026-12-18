var e=`#!/bin/sh
# after install: the apache user and the log folder
id apache >/dev/null 2>&1 || adduser -S -D -H -h /usr/share/httpd -s /sbin/nologin apache
mkdir -p "$SIM_ROOT/var/log/httpd" "$SIM_ROOT/var/www/html"
`;export{e as default};