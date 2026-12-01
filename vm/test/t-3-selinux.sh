# SELinux: modes, labels, restorecon, semanage, ports, and httpd obeying them
H=$SIM_ROOT/var/www/html
check "getenforce"               "getenforce" "Enforcing"
check "sestatus"                 "sestatus" "Current mode:                   enforcing"
check "ls -Z by rule"            "cd $H && ls -Z index.html" "system_u:object_r:httpd_sys_content_t:s0 index.html"
check "ls -lZ"                   "ls -lZ $H/index.html" "httpd_sys_content_t:s0"
mkdir -p $SIM_ROOT/home/keeper; echo '<h1>notes</h1>' > $SIM_ROOT/home/keeper/notes.html
check "home file label"          "ls -Z $SIM_ROOT/home/keeper/notes.html" "user_home_t"
check "mv keeps the label"       "mv $SIM_ROOT/home/keeper/notes.html $H/; ls -Z $H/notes.html" "unconfined_u:object_r:user_home_t:s0"
check "httpd can't read it"      "sleep 3; busybox wget -q -O- http://127.0.0.1:80/notes.html" "404"
check "AVC logged"               "ausearch -m AVC -c httpd" 'denied  { read }'
check "restorecon -v"            "restorecon -v $H/notes.html" "Relabeled"
check "now it's served"          "sleep 3; busybox wget -q -O- http://127.0.0.1:80/notes.html" "notes"
check "chcon -t"                 "chcon -t user_home_t $H/notes.html; ls -Z $H/notes.html" "user_home_t"
check "permissive allows"        "setenforce 0; getenforce; sleep 3; busybox wget -q -O- http://127.0.0.1:80/notes.html" "notes"
check "enforcing again"          "setenforce 1; restorecon -R $H; getenforce" "Enforcing"
check "semanage port list"       "semanage port -l" "http_port_t"
sed -i 's/^Listen 80/Listen 8080/' $SIM_ROOT/etc/httpd/conf/httpd.conf
check "port 8080 refused"        "systemctl restart httpd" "Job for httpd.service failed"
check "the journal says why"     "journalctl -u httpd" "could not bind to address [::]:8080"
check "setroubleshoot line"      "journalctl" "SELinux is preventing"
check "semanage port -a"         "semanage port -a -t http_port_t -p tcp 8080; semanage port -l" "8080"
check "now it starts"            "systemctl start httpd; systemctl is-active httpd" "active"
check "served on 8080"           "sleep 1; busybox wget -q -O- http://127.0.0.1:8080/index.html" "Lantern Isle"
mkdir -p $SIM_ROOT/srv/site; echo site > $SIM_ROOT/srv/site/index.html
check "semanage fcontext -a"     "semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'; semanage fcontext -l -C" "httpd_sys_content_t"
check "restorecon applies rule"  "restorecon -Rv $SIM_ROOT/srv/site" "!error"
check "and the label follows"    "ls -Z $SIM_ROOT/srv/site/index.html" "httpd_sys_content_t"
check "ls without Z untouched"   "ls $H" "index.html"
code  "non-root can't setenforce" "su tester -s /bin/sh -c 'PATH=$PATH SIM_ROOT=$SIM_ROOT SIM_LIB=$SIM_LIB setenforce 0'" 1
systemctl stop httpd >/dev/null 2>&1
