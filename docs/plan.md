# Lantern Isle: the plan

The working plan: what's done, what's next, and decisions that haven't reached the chapters yet.
The story itself is in [story.md](story.md); the whole flow with commands, setups and troubleshooting in
[flow.md](flow.md); the practice machine in [vm.md](vm.md).

## Phases

- **Phase 1: story on paper.** Story 1 resolves the lighthouse and 03:05; Ines's fate is revealed in Story 2.
  - [x] Opening, the drill, the journey, Saltgate, the crossing, Chapters 1–6, finale, epilogue (story.md)
  - [ ] Revise the chapters with the decisions below (triage, troubleshooting reports, physical tasks)
  - [ ] Story 2 outline
- **Phase 2: game flow** with stand-in puzzles.
  - [x] Training (Relay Hall 7) → letter → journey → Saltgate → crossing
  - [ ] The island chapters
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

### Troubleshooting, then a report

The report form from the drill becomes the island's main tool: something is broken, Elias finds out why, fixes it,
and fills in a short report (what was wrong, the evidence, the fix). Checks are on the machine (the fix) and on the
form (the findings). The finale's report is the last and biggest one.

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
