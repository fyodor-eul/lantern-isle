# Lantern Isle: the plan

The working plan: what's done, what's next, and decisions that haven't reached the chapters yet.
The story itself is in [story.md](story.md); the whole flow with commands, setups and troubleshooting in
[flow.md](flow.md); the practice machine in [vm.md](vm.md).

## Phases

- **Phase 1: story on paper.** Story 1 resolves the lighthouse and 03:05; Ines's fate is revealed in Story 2.
  - [x] Opening, the drill, the journey, Saltgate, the crossing, Chapters 1–6, finale, epilogue (story.md)
  - [ ] Revise the chapters with the decisions below (triage, troubleshooting reports, physical tasks)
    - [x] Chapter 1: the case file opens; triage (`find / -mtime -1`, the ferry log at 03:05); `cp -p`
    - [x] Chapter 2: the first troubleshooting section (problem · what was wrong · evidence · fix · finding); "columns, not contents"; Rowan's date kept off the case
  - [ ] Story 2 outline
- **Phase 2: game flow** with stand-in puzzles.
  - [x] Day Shift (Relay Hall 7: the relay floor, the lunch queue, the manifest desk) → letter → journey → Saltgate → crossing
  - [ ] The island chapters
    - [x] Chapter 1: the Case file (Report tab), Ines's files written onto Mabel at the desk (src/case1.js), seven case lines, the status sent
- **Phase 3: UI and art** (laptop and phone).
  - [x] Docked panels, Tasks / Notes / Report, mobile portrait, dialogue styles
  - [ ] Remaining art: bus, Tobias, the window view, the field notebook cover, the gate hall's short doors
- **Phase 4: the practice machine and real puzzles.** Puzzle output fits 50 columns (phones).
  - [x] The drill: 21 lines in four parts, the report form
  - [x] The practice simulator (systemctl, journalctl, dnf, nmcli, SELinux...), island hosts with sshd, real sudo,
        the build-mode pipeline (installSim, setup.sh), a working snapshot
  - [ ] The machine additions below, then each chapter's files and checks
  - [ ] A "reset this machine" option, and per-puzzle resets
- **Before release:** `TEST_MONEY` to 0; hide `jump()`.

## Decisions (December 2026)

### Story 1 is an incident investigation: triage is its backbone

Someone tampers with Mabel at 03:05. The real-world triage commands are how Elias finds out, spread through the
chapters (most are already in them; these join or sharpen them):

| Command | What it shows | Chapter |
|---|---|---|
| `find / -mtime -1 -type f` | files changed last night | 1 (the journal, 1.4) |
| `who`, `last -a` | the 03:05 login and where it came from | 5 (next to `zgrep`, 5.4) |
| `journalctl -u sshd --since ...` | the SSH session around 03:05 | 5 or 6 |
| `ps -ef --forest`, `ps aux --sort=-%cpu` | `fogd`, and its odd parent | 6 (6.1) |
| `ss -tunap` | the port it uses, and where it connects | 6 (6.11) |
| `crontab -l; ls /etc/cron*` | **the job that runs at 03:05** | 6 (6.3) |

Chapter 6 moves from `rc-service` / `iptables` to `systemctl` / `firewall-cmd` (the simulator has `systemctl`).

### One running Case file (the Report tab, Chapter 1 → finale)

The report form from the drill becomes the island's main tool, as **one running case file**, not a new form per
chapter. Elias was sent to *"identify the person responsible. Report"* — so the object is the **case for
7-L/0312**, and the finale is literally sending it.

- **It opens at Chapter 1** and stays in the Report tab the whole game. Each chapter adds a section; the finale
  assembles and sends it. This gives the game a through-line and pays off the drill's form.
- **Findings vs fixes.** An investigation chapter (1, 3, 5) adds a *Findings* section (what Elias discovered). A
  troubleshooting chapter (2, 4, 6) adds *what was wrong / the evidence / the fix*.
- **It records, it doesn't quiz.** Unlike the drill (a flat test, no story between lines), the island chapters have
  a beat after each clue. So the player still solves each puzzle in the terminal and the scene plays; the finding
  **writes itself onto the case line** as it's discovered (like the drill's action lines ticking themselves). The
  case is the accumulating record, not a form filled in blind up front.
- **Checks** stay as they are: on the machine (a file, a fix) and, for an answer, against the real state. The case
  line just mirrors the confirmed result.
- **The finale** (F.1–F.5) is the case reaching full: merge, sort, send. Not a new form.

So Chapter 1's 1.1–1.6 become the *Findings — Chapter 1* section of the case, not six standalone questions.

### The opening is Elias's shift (not a recertification drill)

Reframe the opening tutorial as **Elias's ordinary workday at Relay Hall 7**, not a yearly recertification. He
maintains the relays — he does *not* read what passes through — which is a truer reason to run `rm`/`sed`/`cp` than
"practice files," and it sets up Story 2: Story 2 opens with **the same shift again** (Chapter 0, the reprise, now
with small things wrong). The player learns the routine as normal work, then feels it go wrong.

One shift, three scenes:

- **Scene W1 — the relay floor (his desk): the fault queue.** The basics — finding your way, files, reading logs,
  permissions — as maintenance on the relays. This is the **already-built drill** (drill.js), reskinned: the
  framing changes from "recertification" to "his shift," the commands stay. The 03:05 clue appears in a real relay
  log ("Not a relay. Ignore it."). *The patch-panel / `ip link` bit currently in Story 2's Chapter 0 moves here.*
- **Scene W2 (between W1 and the manifest desk) — lunch: the coffee queue.** A **long, slow** queue (longer than
  the station's) — a breather and pure city worldbuilding. Wall screens, low talk that stops when an officer
  passes, card tap → *COFFEE · STANDARD.* No commands. **Plant a named regular** here: the worker who is **missing
  from this queue** in Story 2. The sameness is the point.
- **Scene W3 — the manifest desk: text processing.** The old pre-bakery training, now part of the shift: tidying
  the day's manifests/rosters (the columns, not contents) — `cut`, `sort -u`, `uniq -c`, `sed -E`, `awk` arrays —
  on a small (~8-row) file. This is what the bakery repeats on thousands.

**The report mechanic** is the shift's work log (same form the island Case file reuses). **The Supervisor** hands
Elias the sealed letter at the end of the shift → P1.

Trade-off accepted: the text-processing (W3) is now further from the bakery than a just-before-Chapter-2 warm-up
would be, so skills may cool across the journey + Chapter 1. Fixes: a one-line **callback at the bakery** ("just
like the morning manifests") and keeping the bakery's early puzzles gentle.

**Needs:** reskin drill.js's framing (cheap); a small manifest CSV (~8 rows) for W3, written like the drill files;
a coffee-queue scene (art + a longer queue); reconcile with Story 2's Chapter 0 so it reads as the reprise.

### Servers in Story 1: two, both RHCSA

### Servers in Story 1: two, both RHCSA

- **Firewall (firewalld):** Chapter 6. Close the port `fogd` used, or the one someone opened.
- **NFS + autofs:** the weather station shares its logs; Elias mounts them on demand. Chapter 5 (the archive lives
  on another host) or 6.

### Physical tasks: one per area, for variety

- **Training: crimp an RJ45 cable.** The 8 wires in T568B order, crimp, test, plug the practice console into the
  switch. One task: the training is already 21 lines. (Story 2's Chapter 0 already has a patch panel; the same
  skills, more of them.)
- **Island: rebuild a machine.** The weather station's (or Mabel's backup) machine is dead: parts, assembly, a
  network card, then the OS install in the terminal. Chapter 6, where Elias repairs the weather station.
- **A network card:** in the VM, the card is there from the start but down until the physical task is done; then
  `ip link` shows it up. (v86 can't add hardware while running.)

### Story 2: the other side

- **nmap and exploit scripts:** finding out who did it and how. Targets are only the game's own island hosts;
  the scripts are written for the story, not real exploits.
- **Log analysis, SIEM-style:** a central log host; the same thinking as a SIEM with `grep`, `awk`, `sort`,
  `uniq -c` and `journalctl` over many machines' logs.
- **Mail server (Postfix):** only if the story needs it (letters are already Chapter 3's subject).
- **Elias under watch:** once he reads what passes through, he's breaking his own rules on machines Brightline
  watches. The mirror of Story 1: there he caught Rowan by his traces; now he knows exactly what an investigator
  looks for, because he was one. A story mechanic on the game's own fictional machines, not a lesson in covering
  tracks:
  - **Suspicion:** some actions leave traces in Brightline's records; the supervisor and the wall screen react as
    it rises.
  - **The view from outside:** the player reads the same monitoring Elias used (who logged in, what changed, what
    ran when) and sees their own actions in it. The defender's skills, from the other side.
  - **Choices, not techniques:** now or a quieter shift; his own account or not; tell Tobias or keep him out.
    The consequences come from the story.
  - **Covering tracks:** its own section below.

### Covering tracks (Story 2)

The one place in the game where the player clears traces instead of finding them. It only works because everything
is fictional and sandboxed (the game's own island hosts, the fictional Brightline), and it is designed as a
**blue-team lesson wearing a red-team coat**: every removal the player makes, they then see from the monitoring
side, so the real skill taught is *recognising* a cleared trace, not getting away with one.

**The spine of the design — it never fully works.** This is honest to real systems and it is the whole point of a
world called *"Always on"*. Local clearing is always incomplete: Brightline forwards logs to a central store the
moment they are written, so what Elias wipes on the island host still exists somewhere. The act of wiping is itself
loud — a log that stops mid-shift, a history that is suddenly empty, a timestamp that disagrees with itself. So
clearing does not lower suspicion; past a point it *raises* it. Elias learns what Rowan learned: you cannot hide
from a machine that keeps a copy of everything.

**How it plays.** Each clearing action is a choice with a visible consequence, not a free win:
1. Elias does something he shouldn't (reads an intercept, copies a watch list, logs into a host as someone else).
2. The game shows, plainly, the trace it left and *where* (this is the teaching moment).
3. The player may try to clear it. The terminal does exactly what the command really does — no more.
4. The player then opens the monitoring (the same tools Elias used on Rowan) and sees the tell their clearing left.
5. Suspicion moves. Sometimes the honest choice — leave it, or own it — is the quieter one.

**The commands, grouped by the trace they touch.** Each is paired with its *tell*: how a defender (and so the
player, from the other side) spots that it happened. The tell is the part that matters.

- **Shell history**
  - `history` — show it; `history -c` — clear the current session's in-memory history
  - `~/.bash_history` — the file on disk; `cat /dev/null > ~/.bash_history` or `truncate -s 0 ~/.bash_history` — empty it
  - `unset HISTFILE` / `export HISTFILE=/dev/null` / `set +o history` — stop this session being recorded at all
  - *Tell:* an empty or truncated history on an account that was clearly used; a session with no history between two
    that have it; `HISTFILE` unset is itself an unusual thing to find.
- **Login records** (what `last`, `who`, `lastlog` read — binary files, not text)
  - `/var/log/wtmp` (logins/logouts), `/var/log/btmp` (failed), `/var/log/lastlog` (last login per user)
  - `truncate -s 0 /var/log/wtmp` or `: > /var/log/wtmp` — clear them (you cannot cleanly edit one line out by hand)
  - *Tell:* `last` output that starts in the middle of the day with no reboot; a login that other logs show but
    `last` doesn't; the file's own mtime newer than its newest entry.
- **System and service logs**
  - `/var/log/auth.log`, `/var/log/secure`, `/var/log/messages` — the text logs; `truncate`, `sed -i '/pattern/d'`,
    `rm` then recreate
  - `journalctl --vacuum-time=1s`, or removing files under `/var/log/journal/` — the systemd journal *(sim)*
  - *Tell:* a log that goes silent then resumes; a rotated copy (`auth.log.1`, `.gz`) the clearer forgot; the
    journal's own gap; **and the remote copy Brightline already has.**
- **File timestamps** (ties straight back to the drill's `cp -p` / `mtime` lesson)
  - `touch -t 202604200305 file` — set a file's time to a chosen moment; `touch -r reference file` — copy another
    file's times onto it, to blend in
  - *Tell — the best teaching point:* `touch` can move the modify and access times (mtime, atime) but **not** the
    change time (ctime); `ls -lc` / `stat` shows a ctime that is newer than the mtime the file claims. Naive
    timestomping defeats itself, and the player learns to look at ctime.
- **The files themselves**
  - `rm`, `shred -u file` (overwrite then remove)
  - *Tell:* something that should be there is gone; a backup, an archive, or the central store still has it.

**What it is not.** Not an optimised recipe for beating a real monitoring system — the "Always on" copies exist
precisely so the game never teaches that. Every command above is standard Linux sysadmin knowledge; the design puts
each one next to the reason it fails, which is the honest security lesson and the stronger story.

**Implementation notes.** The hidden monitor is the same checker already on the second serial port: before a
sensitive action it records the "true" state (a login, a file, a timestamp) out of Elias's reach, then compares
after any clearing to compute the tell and move suspicion. Remote copies are just files on the central log host
(an island namespace) that the player can later read but not reach to wipe. Needs: login recording (wtmp, already
on the Phase-4 list for `last`), and `--vacuum-time` in the simulator's `journalctl`.

### Impersonation: account ≠ person (Story 2)

The other half of the covering-tracks idea, and the heart of Story 1 told from the other side. Linux records the
**account** (the uid), not the human: `last` and the logs show `rpost`, never "Rowan Ashby." An investigation is
the work of closing that gap — which is exactly what Elias did to Rowan. Now the player gets to open it.

**Already in the story.** Rowan ran his sabotage under `rpost`, the shared post-office account, so the 03:05 logins
named an account, not a man. All of Story 1's back half is Elias proving the account was Rowan. Making impersonation
playable just names the mechanic the player already learned to defeat.

**What we're planning — Elias borrows an authority.** Elias is a lowly technician; his own account can't reach
Brightline's intercepts or the central store. So once, he uses an **authority account** (the supervisor's, or an
inspector's maintenance login) to turn the authority's own access against it. The dramatic turn: the man who spent
Story 1 serving Brightline borrows its face to read what it hides. Teaches *privilege* — what an authority account
can reach that a technician's can't (permissions, which hosts accept the login, what's readable).

**How he gets it (the guardrail).** He **borrows an account he already has a path to** — a shared maintenance login
he services, a password left in a config file he maintains, credentials the story hands him — never cracking,
phishing, or stealing. That keeps it on the RHCSA/sysadmin spine (accounts, uids, permissions, sudo/su, already in
the drill) and away from real attack technique.

**Never clean — the tell.** Impersonating *up* is louder, not quieter: authority accounts are watched hardest, and
`sudo`/`su` write their own line to the auth log and the central store. The giveaway is **context that can't be
true**: the supervisor's account logging in *from the island* at 03:05, when the supervisor is in the city. The
same impossible-place/impossible-time mismatch a real SOC calls "impossible travel." A careful investigator (Elias,
in Story 1) unpicks it exactly that way.

**The choice and its weight.** "Whose account?" from the covering-tracks plan becomes real here:
- *His own* — honest; the trace points at Elias.
- *An innocent's* (Tobias) — the trace points at them; does Elias let someone take the fall, as Rowan feared for his
  neighbours?
- *An authority's* (the planned path) — powerful, but the loudest, and borrowing Brightline's identity is its own
  line crossed.

**Teaches / needs.** Accounts and uids, `id`, `whoami`, `su` / `sudo -u`, file permissions as the thing that
decides what each account can reach; reading the auth log to see which account acted (and spotting the context that
doesn't fit). Needs: a few accounts with different reach on the hosts, and auth-log lines the central store keeps.

### Hiding the source: where a connection came from (Story 2)

The network half of the same idea, and it's really a **tracing lesson**. Every login records *where* it came from;
the triage images all show source IPs (`last -a` = "logins and source IPs"). This is already Story 1 material — the
03:05 login "and where it came from." The player learns to read the source, then learns why it can lie, then learns
to walk it back anyway.

**The one technique that fits — pivoting through a jump host.** Elias doesn't connect to the target host directly;
he hops through another island host first (`ssh elias@jump`, then `ssh … target`, or `ssh -J jump target`). The
target's log now shows the **jump host's** address, not Elias's. The lesson: *the last hop isn't the origin.* Jump
/ bastion hosts are standard network engineering (how you reach an internal network), and the island namespaces
already support it; `island-net` adds the extra host.

**Never clean — the tell.** Each hop logs the hop before it: the target sees `jump`, but `jump` logs `elias`, and
Brightline's central store has the whole chain. Tracing an intrusion *is* walking that chain back hop by hop —
exactly what Elias did to Rowan. The only way to break it is to wipe a hop's logs, which drops straight into
covering tracks, and the gap is its own trace.

**What it is not.** Not spoofing across the real internet, not Tor / VPN chaining as an anonymity recipe. If
address spoofing comes up at all, it's as a *tell*: a forged source breaks the return path and the switch still
knows which physical port spoke, so it gives itself away. Defender-focused, on the game's own hosts.

**Teaches / needs.** Reading source IPs (`last -a`, `who`, `ss -tnp`, the auth log), `ssh -J` and manual pivots,
and following a connection chain through the central store. Needs: one extra island host as the jump (island-net),
and each hop's auth-log line kept centrally.

### Dropped

- **BIND DNS server:** RHCE, not RHCSA; heavy for the VM; no place in the story.

## Practice machine additions (for the plans above)

| Needed for | Addition | Note |
|---|---|---|
| `last`, `who` | record logins (wtmp) | Alpine doesn't by default |
| `ps -ef --forest`, `ps aux --sort` | procps-ng | BusyBox `ps` has neither |
| `journalctl --since` | add `--since` / `--until` to the simulator | |
| firewall | `firewalld` (setup.sh `FIREWALLD=1`) | test memory first: `free -m` |
| NFS + autofs | `nfs-utils`, `autofs`; the weather host serves | test the kernel's NFS support first |
| the network card task | a second interface, down until the task | |
| Story 2 | `nmap`; Postfix if needed | later |
