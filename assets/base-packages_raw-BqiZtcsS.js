var e=`# What's really on the machine, recorded as installed so rpm -qa and dnf list installed aren't empty.
# Recorded only if its command is there.   name|version|release|command|summary
bash|5.2.26|1.el10|bash|The GNU Bourne Again shell
coreutils|9.5|1.el10|ls|A set of basic GNU tools commonly used in shell scripts
openssh-server|9.9p1|1.el10|sshd|An open source SSH server daemon
openssh-clients|9.9p1|1.el10|ssh|An open source SSH client applications
sudo|1.9.15|1.el10|sudo|Allows restricted root access for specified users
nano|8.1|1.el10|nano|A small text editor
curl|8.9.1|1.el10|curl|A utility for getting files from remote servers
rsync|3.3.0|1.el10|rsync|A program for synchronizing files over a network
jq|1.7.1|1.el10|jq|Command-line JSON processor
iproute|6.11.0|1.el10|ss|Advanced IP routing and network device configuration tools
tar|1.35|1.el10|tar|GNU file archiving program
firewalld|2.2.1|1.el10|firewall-cmd|A firewall daemon with D-Bus interface providing a dynamic firewall
`;export{e as default};