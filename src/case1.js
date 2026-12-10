// Chapter 1 on Mabel: the files Ines left (her note, the hidden logbook, the journal and its decoys) and the one
// thing someone changed last night (the ferry log, 03:05). Written into the VM through the hidden root shell when
// Elias first sits at the desk terminal (the snapshot doesn't have them; a reload starts the machine fresh, so they
// go in again each session).
//
// Dates matter in this chapter, so every file gets one on purpose:
//   Ines's note, logbook, journal: a few days old (before she left), so 1.4's -mtime -7 finds the journal and
//   1.6's -mtime -1 doesn't list them.  The decoys: years old.  The ferry log: the last 03:05 before now, by the
//   machine's own clock (today's if it's past 03:05, else yesterday's), so -mtime -1 always finds it.
// The script removes itself when it's done (a fresh file of ours would show up in 1.6's search).

export const CH1_DIR = "/usr/local/share/ch1";

// sh setup.sh STEP   (STEP: how far Chapter 1 is; once 1.7 is done, the safe copy is put back too)
export const CH1_SETUP = `set -e
H=$(ls -d /home/* | head -n 1); U=$(basename "$H")
ago() { date -d @$(( $(date +%s) - $1 )) '+%Y-%m-%d %H:%M:%S'; }
mkdir -p "$H/.ines/old" /var/lib/mabel/ferry /var/backups /opt/keeper

cat > "$H/note.txt" <<'EOF'
To the next keeper,

Mabel isn't broken. She's being used.

My records are in a logbook. Hidden at home,
where a keeper would look first.

Be kind to her. Be careful.
- I.
EOF

i=1
while [ $i -le 300 ]; do
  echo "Day $i: Checked the lamp. Oiled the gears. Mabel humming along."
  i=$((i + 1))
done > "$H/.ines/logbook"
cat >> "$H/.ines/logbook" <<'EOF'
Day 301: Something is off. I moved my journal somewhere safer.
Day 302: Not under my name. Somewhere Mabel keeps her own things.
Day 303: Look for the newest one. The old ones are decoys.
Day 304: Keyword for the next keeper: LANTERN.
Day 305: Leaving on the morning ferry. Good luck.
EOF

cat > /var/lib/mabel/.journal.txt <<'EOF'
Night logins again. 3am, every few days.
The source address belongs to the weather station.
Nobody has worked at the weather station in years.
Ferry logs look wrong the morning after.
Someone is copying everything that passes through Mabel.
And changing some of it.
I'm going up to the weather station tomorrow.
EOF

echo "Lamp fine. Nothing to report." > "$H/.ines/old/journal.txt"
echo "Keeper's journal, winter. Fog. Quiet." > /var/backups/journal.bak
echo "Journal (old keeper). Fuel delivered." > /opt/keeper/journal-2019.txt

cat > /var/lib/mabel/ferry/runs.log <<'EOF'
RUN  SALTGATE>LANTERN  DEP 06:00  ARR 06:41  OK
RUN  LANTERN>SALTGATE  DEP 07:10  ARR 07:52  OK
RUN  SALTGATE>LANTERN  DEP 12:00  ARR 12:44  OK
RUN  LANTERN>SALTGATE  DEP 13:10  ARR 13:55  LATE
RUN  SALTGATE>LANTERN  DEP 06:00  ARR 06:40  OK
EOF

chown -R "$U" "$H/.ines" "$H/note.txt"
chmod 755 /var/lib/mabel /var/lib/mabel/ferry
chmod 644 /var/lib/mabel/.journal.txt /var/lib/mabel/ferry/runs.log

touch -d "$(ago 345600)" "$H/note.txt" "$H/.ines/logbook"
touch -d "$(ago 360000)" /var/lib/mabel/.journal.txt
touch -d "$(ago 70000000)" "$H/.ines/old/journal.txt"
touch -d "$(ago 95000000)" /var/backups/journal.bak
touch -d "$(ago 190000000)" /opt/keeper/journal-2019.txt

d=$(date +%Y-%m-%d)
[ "$(date +%H%M)" -lt 0305 ] && d=$(date -d @$(( $(date +%s) - 86400 )) +%Y-%m-%d)
touch -d "$d 03:05:00" /var/lib/mabel/ferry/runs.log

rm -f "$H/journal.txt"
if [ "\${1:-0}" -ge 7 ]; then
  cp -p /var/lib/mabel/.journal.txt "$H/journal.txt"
  chown "$U" "$H/journal.txt"
fi
`;
