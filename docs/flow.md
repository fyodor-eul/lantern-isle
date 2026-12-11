# Lantern Isle: story flow

The whole game in order: what happens, the commands it teaches, what the practice machine needs (setup), and what
the player troubleshoots. Scenes and dialogue are in [story.md](story.md); open decisions in [plan.md](plan.md).

**Marks:** *(planned)* = decided in plan.md, not yet written into the chapter. *(sim)* = a practice simulator tool
(vm.md). **Report** = a report form like the drill's: findings written in, the fix checked on the machine.

```
OPENING          Title → Cold open (03:05) → Lantern Isle → Day Shift, Relay Hall 7 (W1 floor · lunch queue · W2 manifest desk) → The letter
JOURNEY          Central Station → the train → Saltgate (inn, Ines, 03:05 at the window)
PROLOGUE         The crossing → the pier → the lighthouse
STORY 1          1 Lighthouse → 2 Bakery → 3 Post Office → 4 Ferry Office → 5 Archive → 6 Weather Station
                 → Finale: The Report → Epilogue: Day 2,240
STORY 2          The city again → Ines disappears → reading what passes through → back to Lantern Isle
```

---

## Opening

### Title, cold open, Lantern Isle
- **What happens:** the lighthouse in the rain; then, on black cards, the anomaly itself: a relay room at 03:05,
  someone at Mabel. No names yet.
- **Commands:** none.

### Playable: Day Shift (Relay Hall 7, the day before)
Elias's ordinary workday — the tutorial as his real job, maintaining the relays (never reading what passes through).
*(Reskin of the built drill; returns in Story 2 as Chapter 0, the reprise with things wrong.)* Three scenes:
- **W1 — the relay floor (the fault queue):** the basics as relay maintenance — walking, **I**, the bag, Tasks,
  Notes, the work log (Report form). Commands: `pwd`·`cd`·`ls`·`cat` · `ls -a`·`mkdir`·`ls -l`·`cp`·`cp -p`·
  `sudo cp -a`·`mv`·`rm` · `tail`·`grep`·`grep | wc -l`·`grep -v` · `chmod +x`·`find`·`sed -i`·`awk`·`nano`.
  *(Planned: the RJ45-crimp mini-game, and the patch-panel → `ip link`/`ping` moved here from Chapter 0.)* The
  **03:05 clue** appears in a real relay log. *"Not a relay. Ignore it."*
- **Lunch — the coffee queue (no commands):** a **long, slow** queue — a breather and city worldbuilding. Plant a
  named regular who is **missing from this queue** in Story 2.
- **W2 — the manifest desk (text processing):** tidying the day's lists — `cut`·`sort -u`·`uniq -c`·`sed -E`·
  `awk` arrays — on a small (~8-row) file; the bakery repeats these on thousands.
- **Setup:** the relay-floor files (relay.log owned by **hale**, `.spare`, a vault for `find`, check.sh, config.txt,
  duty.txt, notice.txt; `sudo`); a small `~/shift/manifest.csv`. End of shift: the Supervisor hands the letter.

### The letter
- **What happens:** the supervisor hands Elias a sealed letter. Reassigned to Lantern Isle: anomaly report
  7-L/0312, someone tampers with Mabel at 03:05 every night. Find who. Report.

## Journey

### Central Station → the train
- **What happens:** the city's surface: officers, card checks, queues, a newspaper. Buy a ticket (₡22), an umbrella
  at the kiosk, find the gate on the departures board, show the ticket, board.
- **Commands:** none. (Tasks with step-by-step subtasks teach the game's own tools.)

### Saltgate, the night before the crossing
- **What happens:** register at The Low Tide → a call from the Ministry → Ines, briefly, in the alley (transferred
  to Department 4-C; her fate is Story 2's) → back at the inn ("None.") → small talk → 03:05 at the window.
- **Commands:** none.

## Prologue: The Crossing

- **What happens:** the ferry doesn't come; Bram the fisherman takes Elias and Tobias, the new keeper, across.
  The ferry "always late" this month. The pier; the lighthouse; Mabel, humming.
- **Commands:** none. First look at the terminal on Mabel.

---

## Story 1

### Chapter 1: The Lighthouse
- **What happens:** Ines's handover note: *"Mabel isn't broken. She's being used."* Elias follows her trail through
  Mabel's files: a hidden folder, a long logbook, a journal hidden where Mabel keeps her own things. It says someone
  logs in at night from the weather station. Then the first triage question, *what changed last night?*: the ferry
  log, at **03:05**. He copies the journal with its dates kept. The Ministry asks for status; he sends Chapter 1.
- **Commands:** `cat` · `ls -a` · `tail -n` · `find -type f -name -mtime` · `grep -c` ·
  `find / -mtime -1 -type f 2>/dev/null` + `ls -l` (triage) · `cp -p`
- **Setup:** Ines's home folder with `.ines`, the logbook, `/var/lib/mabel/.journal.txt` (a few days old), decoy
  journals; `/var/lib/mabel/ferry/runs.log` touched to **yesterday 03:05** when the chapter starts; a little noise
  changed in the last day.
- **Clue:** keyword **LANTERN**; the weather station named 3 times; the ferry log changed at 03:05 (Chapter 4 opens it).
- **Case file:** opens here (Report tab, *Case 7-L/0312*). *Findings — Chapter 1*: keeper's records · keeper's
  journal · night logins · changed last night · evidence preserved · open question. Each line fills itself when its
  puzzle is confirmed. Every chapter adds a section; the finale sends it.

*(The text-processing warm-up is now Scene W2 of the opening shift — the manifest desk — not a separate lighthouse
session. The bakery repeats it with a one-line callback.)*

### Chapter 2: The Bakery
- **What happens:** Marta keeps baking the wrong bread. Her order file (~5,000 rows) is a mess: shouting names,
  stray spaces, three date formats, every rye order twice. Elias cleans it, and finds the real best seller.
- **Commands:** the Training-2 toolkit, now on a big file: `wc -l` · `tail -n +2` · `cut -d,` · `sort -u` ·
  `uniq -c` · `tr` · `sed -E` · `awk` (fields, `NF`, `!seen[$0]++`, arrays, sums) · pipes and `>`. Gentle order:
  simple moves first, arrays only after the player has done one in Training 2.
- **Setup:** orders.csv generated by setup.sh; checks test properties (no capitals, one date format, no duplicates).
- **Callback:** *"Same as the morning manifests. Columns, not contents."* 2.9 is the first line he reads for what it says.
- **Case file:** *Fault — Chapter 2*: problem as reported · orders in the file · what was wrong · evidence (every rye
  order twice) · the fix (`orders_clean.csv`, sourdough not rye) · finding (`nobody`, 40 sourdough, 03:04). The takings
  and tomorrow's list are Marta's: not on the case. Rowan's arrival date (12 March) goes nowhere: Elias keeps it.
  Sent at the end; the Ministry flags only the `nobody` line.

### Chapter 3: The Post Office
- **What happens:** Ferdinand's letters have the Mayor's old address. Rowan helps, with good hints: the player
  likes him. Then Ines's letter to the Mayor, compared with a backup: one sentence (naming Fenna Lowe) is gone.
- **Commands:** `sed -i 's/…/…/g'` · `sed '/…/d'` · `sed -n '6,20p'` · `grep -l` · `diff`
- **Setup:** ~200 letters; Ines's letter and its backup.
- **Clue:** someone edited Ines's letter.

### Chapter 4: The Ferry Office
- **What happens:** Ama's ferries run late "at random". Nine years of runs (~13,000 rows), part of it tampered.
  Back up first; clean; analyse: the delays fall on mornings after 3am logins.
- **Commands:** `cp` (backup first) · `sed` · `awk -F` (conditions, sums, arrays, averages, `printf`, one file per
  route) · `grep -c`
- **Setup:** log.csv generated by setup.sh; seven tampered rows use `;` (cleaning first hides them).
- **Troubleshooting + Report** *(planned)*: why the ferries were late, with the seven runs as evidence.
- **Clue:** `bram` logged in before late runs (a red herring).

### Chapter 5: The Archive
- **What happens:** Mayor Doyle lets Elias into the town hall basement. Old logs in nested, mislabelled archives.
  The real 03:05 logins: user **`rpost`**, a post office account. Rowan drops by.
- **Commands:** `file` · `unzip` · `tar -xf` / `-xzf` / `-tzf` / `-czf` · `zcat` · `zgrep`
  - *(planned)* triage: `who` · `last -a` (the 03:05 login and where it came from) ·
    `journalctl -u sshd --since …` *(sim)* (the SSH session around 03:05)
- **Setup:** box.dat (a zip that isn't called .zip) with nested tar archives; rotated login logs.
  *(planned)* logins recorded (wtmp) so `last` works; `--since` in the simulator's journalctl.
- **Setup** *(planned, or Chapter 6)*: **NFS + autofs**: the archive's logs live on the weather host; Elias mounts
  them on demand.
- **Clue:** `rpost` at 03:05.

### Chapter 6: The Weather Station
- **What happens:** a storm; the cliff path Ines meant to take; the hut bolted from inside; Elias breaks the door
  with the lighthouse's axe. Inside: the Ministry's relay monitor, stopped, and a program called **`fogd`** jamming
  Mabel. A hidden account, a full disk, a broken town clock.
- **Commands:** `top` · `ps aux --sort=-%cpu` · `ps -ef --forest` *(planned)* · `kill` · `crontab -l` ·
  `ls /etc/cron*` · `/etc/passwd` · `passwd -l` · `df -h` · `du -sh` · `rm` · `chown` · `chmod` ·
  `ss -tunap` · `systemctl` *(sim, planned: replaces rc-service)* · `firewall-cmd` *(planned: replaces iptables)*
- **Setup:** `fogd` running from a cron job at **03:05**; the `rpost` account; /var/cache/fog filling the disk;
  the town clock service with wrong owner and mode; the relay monitor `mirrord` stopped. *(planned)* procps-ng
  (`--forest`, `--sort`); firewalld.
- **Troubleshooting + Report** *(planned)*: the weather station's incident: the process, what started it, the
  account, the disk, the open port, and each fix.
- **Physical task** *(planned)*: the station's machine is dead. Parts, assembly, a network card; then the OS
  install in the terminal. The card is in the VM from the start, down until the task is done (`ip link`).
- **Server setup** *(planned)*: **firewall**: close the port `fogd` used.
- **Clue:** `fogd` connects to an address that isn't on the Grid.

### Finale: The Report
- **What happens:** Elias builds the case: a timeline from three logs. Every 03:05, every edited letter, every
  hand-edited ferry run: all `rpost`, all Rowan. He sends it. At dawn the officers come, with the machines. Rowan
  runs into the forest and is caught. The player believes they've done the right thing.
- **Commands:** `zgrep` · `awk` · `grep` · `sort` · `>` · `mail` or `scp`
- **Report:** the biggest one: the case, filled in from the evidence of every chapter.

### Epilogue: Day 2,240
- **What happens:** the city, the same day again. *"Commendation on file: Anomaly 7-L resolved. Always on."*
- **Commands:** none.

---

## Story 2: The Reveal (outline)

| Beat | What happens | Skills *(planned)* |
|---|---|---|
| The same day again | The city loop; small wrong things. Chapter 0: Elias's shift. | `pwd`, `ls`, `cat`, `grep -c`, `cut`, `sort`, `sed`; **patch panel** (physical) → `ip link`, `ping` |
| Ines disappears | Department 4-C has no record of her. | searching records: `grep -r`, `find` |
| Reading what passes through | Elias opens the intercepts: the watch lists. | **log analysis, SIEM-style**: `grep`, `awk`, `sort`, `uniq -c`, `journalctl` over a central log host |
| Elias under watch | From here on he breaks his own rules on watched machines. A **suspicion** meter: what he does leaves traces; the supervisor and the wall screen react. Choices: when, whose account, whether to tell Tobias. | reading the monitoring from outside: who logged in, what changed, what ran when (`last`, `journalctl`, `find -mtime`), and seeing his own actions in it |
| Covering tracks | He tries to clear what he left — but Brightline keeps remote copies, so it's never clean: the gap is itself a trace, suspicion rises, a copy surfaces later. The mirror of Story 1 (he caught Rowan by his traces). A blue-team lesson wearing a red-team coat: every removal is then seen from the monitoring side. Full design in [plan.md](plan.md#covering-tracks-story-2). | each trace and its tell — history (`history -c`, `~/.bash_history`, `HISTFILE`), login records (`last`/`who`/`lastlog`: wtmp, btmp), logs (`truncate`, `journalctl --vacuum-time`, `/var/log`, rotated + remote copies), timestamps (`touch -t`/`-r`, with ctime via `stat` giving it away), `shred`/`rm` |
| Impersonation (account ≠ person) | To reach intercepts his own account can't, Elias borrows an **authority** login (the supervisor's / an inspector's maintenance account), turning Brightline's access against it. The mirror of Story 1 (Rowan ran under `rpost`; the logs named the account, not the man). Never clean: the tell is context that can't be true — the supervisor's account acting *from the island* at 03:05 ("impossible travel"). Borrow only, never crack/steal. Full design in [plan.md](plan.md#impersonation-account--person-story-2). | accounts & uids (`id`, `whoami`, `su`, `sudo -u`), permissions as what each account can reach, reading the auth log to tell which account acted and spot the mismatch |
| Hiding the source | A tracing lesson: logins record *where* they came from. Elias pivots through a **jump host** so the target logs the jump's address, not his — but each hop logs the one before it, and the central store has the whole chain, so an investigator walks it back hop by hop (as Elias did to Rowan). Jump/pivot only, not real-internet anonymity. Full design in [plan.md](plan.md#hiding-the-source-where-a-connection-came-from-story-2). | reading source IPs (`last -a`, `who`, `ss -tnp`, auth log), `ssh -J` / manual pivots, following a connection chain through the central store |
| The other reading | Story 1 again, now true: what `fogd` was really doing. | re-reading Story 1's evidence |
| Back to Lantern Isle | The island, after. | **nmap** and the story's own exploit scripts, only against the island's hosts; a **mail server** only if needed |
| The ending | The cable, the storm, the cable-layer, the fight at Mabel's terminal. | everything |

## Not in the game

- **BIND DNS server:** dropped (RHCE, not RHCSA; heavy for the VM; no place in the story).
