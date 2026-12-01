# The practice machine (VM)

Alpine Linux in v86 (32-bit x86, 128 MB). Players type real commands. Two additions make it closer to RHEL:

- **The practice simulator** (`vm/sim/`): RHEL commands that Alpine doesn't have, as shell scripts that act on real
  things. `systemctl start` starts a real process; `journalctl` reads what it printed; `nmcli con up` sets a real
  address; `dnf install httpd` installs a working web server.
- **The island's machines** (`island-net`): other hosts as real network namespaces with their own address, hostname,
  `/etc/ssh`, `/home` and services, each with a real sshd. `ssh keeper@weather` really logs in somewhere else.

## Where each command comes from

| | Commands |
|---|---|
| **Real (BusyBox)** | ls, find, grep, tail -f, less, awk, sed, tar, xargs, chmod, chown, top, free, df, du, sort, ps, ping, kill, crontab |
| **Real (packages, setup.sh)** | bash, sudo, nano, curl, rsync, jq, ip / ss (iproute2), ssh, ssh-keygen, sshd; firewalld if `FIREWALLD=1` |
| **Simulated (vm/sim)** | systemctl, journalctl, dnf, rpm, nmcli, hostnamectl, getenforce, setenforce, sestatus, chcon, restorecon, semanage (fcontext, port), ausearch, `ls -Z`, inxi |
| **Story only** | podman, Stratis, GRUB, boot targets beyond `get-default` / `set-default` |

## How the simulator behaves

- **Real underneath.** Services are processes (each in its own session). Their output is the journal
  (`/var/log/sim/HOST.journal`). Units are real files in `/usr/lib/systemd/system` and `/etc/systemd/system`;
  `enable` makes the real symlink in `multi-user.target.wants`. Network connections are NetworkManager keyfiles in
  `/etc/NetworkManager/system-connections`.
- **RHEL's output.** `systemctl status`, `dnf install`, `nmcli con show`, `ls -Z`, AVC lines: the same shape as on
  RHEL, so the habit carries over.
- **Honest.** An option or subcommand that isn't simulated says so (`systemctl (practice): '--foo' isn't simulated
  on this machine.`); it never pretends. `--help` and `--version` say *practice simulator*.
- **Root where RHEL needs it.** Starting services, installing packages, changing connections, `setenforce`,
  `semanage`, `restorecon`: `Access denied` (or RHEL's own message) without sudo.
- **SELinux, in files.** A file's type is an explicit label (chcon; `mv` keeps the old one, like RHEL) or else the
  rules (`file_contexts`, plus `semanage fcontext -a`). `restorecon` resets to the rules. A confined service
  (`X-SELinux-Domain=` in its unit) may only read and bind what `/etc/sim/selinux/policy` allows: in Enforcing,
  httpd won't start on a port that isn't `http_port_t`, and won't serve a file that isn't `httpd_sys_content_t`
  (an AVC in `/var/log/audit/audit.log`, a *SELinux is preventing...* line in the journal). Differences from RHEL:
  a denied page is 404, not 403 (BusyBox httpd); new files take the rules' label (close to "the parent's label").
- **dnf's repository is offline.** A package is a folder in `vm/sim/pkgs/NAME` (`info`, a `files/` tree, an
  optional `post` script). There's one so far: **httpd** (Apache's unit, config file and SELinux rules; BusyBox httpd
  serves). Real software that's simply there is listed as installed (`vm/sim/base-packages`).

## The island's machines

`/etc/sim/island.conf` lists them; the first is this machine:

```
lighthouse    10.7.0.1
weather       10.7.0.2
```

Each other host: a network namespace on the bridge `isl-br`, interface `ens3`, its own hostname, and its own
`/etc/ssh`, `/home`, `/root`, `/tmp`, units, NetworkManager connections, `/var/www` and `/etc/httpd` (from
`/srv/hosts/NAME/`). Programs and accounts are shared with the lighthouse. Its sshd is a unit (`systemctl status
sshd` on that host), configured by its own `/etc/ssh/sshd_config` (password and key logins, no root login). To add a
host for a chapter: a line in island.conf, then `island-net init` and `island-net start`.

## Building the image (build mode)

1. `npx vite`, then open **localhost:5173/?build&net** (a fresh boot with a network card through v86's public relay;
   `&net=wss://...` or `&net=fetch` for another).
2. When it has booted, in the browser console: `await installSim()`. The files go into `/opt/lantern-sim` through
   the hidden root shell, then `setup.sh` runs; its output shows in the terminal. It installs the packages, gives
   the player's account sudo (wheel, no password for now), installs the simulator, creates the island's hosts, and
   starts everything (and at every boot: `/etc/local.d/sim.start`).
   Without a network: `await installSim({ packages: false })` (no apk; sshd and the hosts need openssh and iproute2).
   firewalld too: `await installSim({ firewalld: true })`.
3. Check memory: `free -m` (the hosts and their sshd should leave plenty of the 128 MB; firewalld is the heavy one).
4. `saveState()` in the console, then compress it to `public/state.bin.zst` as before.

## Tests

`sh vm/test/run.sh` (as root on Linux, with BusyBox, iproute2 and OpenSSH; it uses a scratch root in /tmp and real
namespaces). 95 checks: services, the journal, packages, SELinux (labels, mv, restorecon, ports, httpd obeying
them), nmcli on a real interface, ssh into the weather host, port forwarding, hostnamectl. Not covered there: the
Alpine image itself (apk, OpenRC boot, BusyBox versions in the image), which build mode checks.

## Still to do

- A "reset this machine" option, and per-puzzle resets.
- The island chapters' skills map: which chapter teaches which command, and which hosts and packages it needs.
  (Chapter 6 still says `rc-service` and `iptables`; it can move to `systemctl` and `firewall-cmd`.)
- More practice packages as chapters need them (each is a folder).
