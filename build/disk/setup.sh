#!/bin/sh
set -e

# ---------------------------------------------------------------
# Lantern Isle: snapshot setup (run as root inside the build VM)
# ---------------------------------------------------------------

adduser -D -s /bin/sh keeper
H=/home/keeper

# ---------- Chapter 1: The Lighthouse ----------

# 1.1 Ines's note
cat >$H/note.txt <<'EOF'
To the next caretaker,
Mabel isn't broken. Someone wants her to look broken.
I kept a logbook, hidden at home. Read the end of it.
- Ines
EOF

# 1.2 + 1.3 hidden folder and a long logbook
mkdir -p $H/.ines
i=1
while [ $i -le 300 ]; do
  echo "Day $i: Checked the lamp. Oiled the gears. Mabel humming along."
  i=$((i + 1))
done >$H/.ines/logbook.txt
cat >>$H/.ines/logbook.txt <<'EOF'
Day 301: Something is off. I moved my journal somewhere safer.
Day 302: Not under my name. Somewhere Mabel keeps her own things.
Day 303: Look for the newest one. The old ones are decoys.
Day 304: Keyword for the next keeper: LANTERN
Day 305: Leaving on the morning ferry. Good luck.
EOF

# 1.4 + 1.5 the real journal and decoys
mkdir -p /var/lib/mabel /srv/archive
cat >/var/lib/mabel/.journal.txt <<'EOF'
Night logins again. 3am, every few days.
The source address belongs to the weather station.
Nobody has worked at the weather station in years.
Ferry logs look wrong the morning after.
If I'm right, someone is making Mabel look broken.
I'm going up to the weather station tomorrow.
EOF
for d in /var/lib/mabel $H/.ines /srv/archive; do
  echo "Nothing useful here." >$d/journal_old.txt
  touch -d '30 days ago' $d/journal_old.txt
done

chmod 755 /var/lib/mabel
chmod 644 /var/lib/mabel/.journal.txt
chown -R keeper:keeper $H

# ---------- System ----------

# Checker channel: hidden root shell on ttyS1
sed -i '/ttyS1/d' /etc/inittab
echo 'ttyS1::respawn:/bin/sh' >>/etc/inittab
kill -HUP 1 # safe: ttyS0 (your root session) is unchanged
sleep 1
pkill -f 'getty.*ttyS1' || true

# No way back to root for the player
passwd -l root

# A cozier welcome than Alpine's default
echo "Welcome to the lighthouse, keeper." >/etc/motd

# Final build step, run by hand at the very end:
# swaps ttyS0 to auto-login keeper. This ends the root session on purpose.
mkdir -p /usr/local/sbin
cat >/usr/local/sbin/finish-build <<'EOF'
#!/bin/sh
sed -i '/ttyS0/d' /etc/inittab
echo 'ttyS0::respawn:/bin/login -f keeper' >> /etc/inittab
rm -f "$0"
kill -HUP 1
EOF
chmod 700 /usr/local/sbin/finish-build

echo "setup done"
