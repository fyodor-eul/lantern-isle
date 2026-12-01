# systemctl and journalctl
rm -rf "$SIM_ROOT"; SIM_ROOT=$SIM_ROOT sh "$T/../sim/install.sh" lighthouse >/dev/null
U=$SIM_ROOT/usr/lib/systemd/system
printf '[Unit]\nDescription=Mabel, the island relay\n[Service]\nExecStart=/bin/sh -c '"'"'echo "relay up"; while true; do sleep 1; done'"'"'\n[Install]\nWantedBy=multi-user.target\n' > $U/mabel.service
printf '[Unit]\nDescription=Broken thing\n[Service]\nExecStart=/bin/sh -c '"'"'echo "config error"; exit 1'"'"'\n' > $U/broken.service

check "start, status running"   "systemctl start mabel; systemctl status mabel" "Active: active (running)"
check "status shows its log"     "systemctl status mabel" "mabel["
code  "is-active running = 0"    "systemctl is-active mabel" 0
check "failing start message"    "systemctl start broken" "Job for broken.service failed"
check "failed status"            "systemctl status broken" "Active: failed (Result: exit-code)"
code  "status failed = 3"        "systemctl status broken" 3
check "journal of a unit"        "journalctl -u broken" "config error"
check "journal -xeu"             "journalctl -xeu broken" "Failed to start broken.service"
check "journal -u only its own"  "journalctl -u mabel" "!config error"
check "journal -p err"           "journalctl -p err" "Failed to start broken.service"
check "enable makes symlink"     "systemctl enable mabel" "Created symlink /etc/systemd/system/multi-user.target.wants/mabel.service → /usr/lib/systemd/system/mabel.service."
check "is-enabled"               "systemctl is-enabled mabel" "enabled"
check "list-units"               "systemctl list-units" "mabel.service          loaded active   running"
check "list-unit-files"          "systemctl list-unit-files" "mabel.service            enabled"
check "cat"                      "systemctl cat mabel" "# /usr/lib/systemd/system/mabel.service"
check "stop"                     "systemctl stop mabel; systemctl is-active mabel" "inactive"
check "mask"                     "systemctl mask broken; systemctl start broken" "Unit broken.service is masked."
check "unmask"                   "systemctl unmask broken" "Removed"
check "not found"                "systemctl start nope" "Unit nope.service not found."
code  "status not found = 4"     "systemctl status nope" 4
check "get-default"              "systemctl get-default" "multi-user.target"
check "set-default"              "systemctl set-default graphical.target; systemctl get-default" "graphical.target"
check "unknown option is honest" "systemctl --foo" "isn't simulated"
check "non-root denied"          "su tester -s /bin/sh -c 'PATH=$PATH SIM_ROOT=$SIM_ROOT SIM_LIB=$SIM_LIB systemctl start mabel'" "Access denied"
check "non-root may read status" "systemctl start mabel; su tester -s /bin/sh -c 'PATH=$PATH SIM_ROOT=$SIM_ROOT SIM_LIB=$SIM_LIB systemctl is-active mabel'" "active"
check "boot starts enabled"      "systemctl stop mabel; systemctl --sim-boot; systemctl is-active mabel" "active"
systemctl stop mabel >/dev/null 2>&1
