// Elias's shift on the relay floor (training, Relay Hall 7): what's on the bench machine, and the shift-log form's lines.
// Four parts, easy to hard. Every command's output fits 50 columns (phones).
//
// Each line is either
//   answer: he finds something in the terminal and writes it on the form. ok(a) checks it; vm(a) asks the practice
//           machine instead (a shell test, true on exit 0)
//   action: he changes something on the machine; the game checks it (vm, a shell test) and ticks the line itself
// ask: the question (on the form, and as the `shift` command prints it); `backticks` mark a command. hint: shown in red pencil after a wrong answer.

export const DIR = "/tmp/drill";
export const STATE = "/usr/local/share/drill";   // the questions and the current step (kept out of the working folder, so ls -a stays clean)
export const CMD = "shift";                        // the command the player types for the next task on the shift list

export const PARTS = [
  { at: 0, title: "Finding your way" },
  { at: 3, title: "Files" },
  { at: 12, title: "Reading text" },
  { at: 16, title: "Permissions, search, editing" },
];

const n = (a) => a.trim().toLowerCase().replace(/\s+/g, "");
const one = (...ok) => (a) => ok.includes(n(a));
const safe = (a) => /^[\w./-]+$/.test(a.trim()) ? a.trim().replace(/\/+$/, "") || "/" : null;

export const DRILL = [
  // --- Part 1: finding your way ---
  { kind: "answer", label: "Present working directory", how: "pwd", ph: "/...",
    ask: "Where are you right now? `pwd` prints the folder you're in.",
    hint: "Type pwd in the terminal and press Enter. Copy what it prints.",
    vm: (a) => { const p = safe(a); return p && p.startsWith("/") ? `[ -d '${p}' ]` : "false"; } },
  { kind: "answer", label: "Names in the drill folder", how: "cd, ls", ph: "0",
    ask: "Go to the drill folder from rack 7's tag (`cd`), then list it (`ls`). How many names does `ls` show?",
    hint: "cd /tmp/drill, then ls. Count the names.",
    vm: (a) => (/^\d+$/.test(n(a)) ? `[ "$(ls ${DIR} | wc -l)" -eq ${n(a)} ]` : "false") },
  { kind: "answer", label: "Relay reporting a failure", how: "cat relay.log", ph: "R-..",
    ask: "Read relay.log (`cat relay.log`). Which relay failed?",
    hint: "cat relay.log, then look for FAIL.", ok: one("r-14", "r14", "14") },

  // --- Part 2: files ---
  { kind: "answer", label: "Hidden file in the drill folder", how: "ls -a", ph: ".name",
    ask: "In the drill folder (/tmp/drill), one file is hidden: its name starts with a dot. `ls -a` shows it. What is it called?",
    hint: "Wrong folder? cd /tmp/drill first, then ls -a. Not . or .. (those are the folder itself and the one above).", ok: one(".spare", "spare") },
  { kind: "action", label: "Make a folder: archive", how: "mkdir",
    ask: "Everything in this part happens in the drill folder (cd /tmp/drill). Make a folder called archive: `mkdir archive`",
    hint: "cd /tmp/drill, then mkdir archive", vm: `[ -d ${DIR}/archive ]`,
    redo: `mkdir -p ${DIR}/archive; u=$(ls /home | head -n 1); chown "$u" ${DIR}/archive` },
  { kind: "answer", label: "Owner of relay.log", how: "ls -l", ph: "name",
    ask: "`ls -l` shows the details: permissions, owner, group, size, date. Who owns relay.log?",
    hint: "ls -l relay.log. The owner is the first name after the permissions and the 1.", ok: one("hale") },
  { kind: "action", label: "Copy relay.log into archive", how: "cp",
    ask: "Copy relay.log into archive: `cp relay.log archive/` (the original stays where it is)",
    hint: "In /tmp/drill: cp relay.log archive/", vm: `[ -f ${DIR}/archive/relay.log ] && [ -f ${DIR}/relay.log ]`,
    redo: `cp ${DIR}/relay.log ${DIR}/archive/; u=$(ls /home | head -n 1); chown "$u:$u" ${DIR}/archive/relay.log` },
  { kind: "answer", label: "Owner of the copy", how: "ls -l archive", ph: "name",
    ask: "Who owns the copy? `ls -l archive`. Look at its date too.",
    hint: "A plain cp makes a new file: it belongs to whoever copied it, dated now. Who are you? (whoami)",
    vm: (a) => (/^[a-z_][\w-]*$/.test(a.trim()) ? `[ "$(stat -c %U ${DIR}/archive/relay.log)" = '${a.trim()}' ]` : "false") },
  { kind: "action", label: "Copy, keeping date and mode", how: "cp -p",
    ask: "Copy it again, keeping its date and permissions: `cp -p relay.log archive/relay.kept`. Check `ls -l archive`: the date is kept, the owner isn't. Only root can keep the owner.",
    hint: "cp -p relay.log archive/relay.kept, then ls -l archive: same date as the original.",
    vm: `[ -f ${DIR}/archive/relay.kept ] && [ "$(stat -c %Y ${DIR}/relay.log)" = "$(stat -c %Y ${DIR}/archive/relay.kept)" ]`,
    redo: `cp -p ${DIR}/relay.log ${DIR}/archive/relay.kept; u=$(ls /home | head -n 1); chown "$u:$u" ${DIR}/archive/relay.kept` },
  { kind: "action", label: "Copy as root, keeping the owner", how: "sudo cp -a",
    ask: "As root, keep everything, owner too: `sudo cp -a relay.log archive/relay.full`. Then `ls -l archive`: hale's.",
    hint: "sudo runs one command as root. cp -a keeps everything: owner, group, date, permissions.",
    // a machine without sudo: the same lesson with su (the root password is set for the drill: ROOT_PW)
    askSu: "As root, keep everything, owner too: `su -c 'cp -a relay.log archive/relay.full'` (root password: relay7). Then `ls -l archive`: hale's.",
    hintSu: "su -c runs one command as root; it asks for root's password: relay7. cp -a keeps everything: owner, group, date, permissions.",
    vm: `[ "$(stat -c %U ${DIR}/archive/relay.full 2>/dev/null)" = hale ]`,
    redo: `cp -a ${DIR}/relay.log ${DIR}/archive/relay.full` },
  { kind: "action", label: "Rename roster.txt to roster.old", how: "mv",
    ask: "Rename roster.txt to roster.old: `mv roster.txt roster.old`",
    hint: "In /tmp/drill: mv roster.txt roster.old (mv old-name new-name)", vm: `[ -f ${DIR}/roster.old ] && [ ! -e ${DIR}/roster.txt ]`,
    redo: `mv ${DIR}/roster.txt ${DIR}/roster.old` },
  { kind: "action", label: "Delete junk.tmp", how: "rm",
    ask: "Delete junk.tmp: `rm junk.tmp` (careful: there's no undo)",
    hint: "In /tmp/drill: rm junk.tmp", vm: `[ ! -e ${DIR}/junk.tmp ] && [ -f ${DIR}/relay.log ]`,
    redo: `rm -f ${DIR}/junk.tmp` },

  // --- Part 3: reading text ---
  { kind: "answer", label: "Time on the last line of relay.log", how: "tail", ph: "00:00",
    ask: "Still in /tmp/drill. Show only the last line of relay.log: `tail -n 1 relay.log`. What time is on it?",
    hint: "tail -n 1 relay.log prints the last line.", ok: one("04:00", "4:00", "0400") },
  { kind: "answer", label: "What every FAIL line says", how: "grep", ph: "...",
    ask: "Show only the lines with FAIL: `grep FAIL relay.log`. What does each one say after FAIL?",
    hint: "grep FAIL relay.log. Read the words at the end.", ok: one("nocarrier") },
  { kind: "answer", label: "Number of FAIL lines", how: "grep | wc -l", ph: "0",
    ask: "Count the FAIL lines: `grep FAIL relay.log | wc -l`. The | sends one command's output into the next.",
    hint: "grep FAIL relay.log | wc -l", ok: one("4", "four") },
  { kind: "answer", label: "Time on the line that isn't a relay", how: "grep -v", ph: "00:00",
    ask: "Hide every relay line: `grep -v R- relay.log`. One line isn't the title. What time is on it?",
    hint: "grep -v shows the lines that DON'T match.", ok: one("03:05", "3:05", "0305") },

  // --- Part 4: permissions, search, editing ---
  { kind: "answer", label: "Code printed by check.sh", how: "chmod, ./", ph: "0000",
    ask: "In /tmp/drill, check.sh won't run. Make it runnable (`chmod +x check.sh`), then run it (`./check.sh`). What code does it print?",
    hint: "ls -l shows no x. chmod +x check.sh, then ./check.sh", ok: one("7731"),
    redo: `chmod +x ${DIR}/check.sh` },
  { kind: "answer", label: "What token.txt says", how: "find", ph: "...",
    ask: "token.txt is somewhere under vault/. Find it (`find vault -name token.txt`), then `cat` it. What does it say?",
    hint: "find vault -name token.txt prints its path. cat that path.", ok: one("k-519", "k519") },
  { kind: "action", label: "config.txt: OLD-7 → HALL-7", how: "sed -i",
    ask: "config.txt still says OLD-7. Change every OLD-7 to HALL-7: `sed -i 's/OLD-7/HALL-7/g' config.txt`",
    hint: "sed -i 's/OLD-7/HALL-7/g' config.txt, then cat it.",
    vm: `grep -q HALL-7 ${DIR}/config.txt && ! grep -q OLD-7 ${DIR}/config.txt`,
    redo: `sed -i 's/OLD-7/HALL-7/g' ${DIR}/config.txt` },
  { kind: "answer", label: "Who worked over 40 hours", how: "awk", ph: "NAME",
    ask: "duty.txt: a name and hours on each line. Who worked over 40? `awk '$2 > 40' duty.txt`",
    hint: "awk '$2 > 40' duty.txt: $2 is the second column.", ok: one("voss") },
  { kind: "action", label: "notice.txt: closing time 22:00", how: "nano",
    ask: "The hall closes at 22:00 now. Fix notice.txt in an editor: `nano notice.txt`. Save: Ctrl+O, Enter. Leave: Ctrl+X.",
    hint: "nano notice.txt; change 23:00 to 22:00; Ctrl+O, Enter, Ctrl+X. (No nano? vi: i, edit, Esc, :wq)",
    vm: `grep -q 22:00 ${DIR}/notice.txt && ! grep -q 23:00 ${DIR}/notice.txt`,
    redo: `sed -i 's/23:00/22:00/g' ${DIR}/notice.txt` },
];
export const DRILL_TOTAL = DRILL.length;
export const ROOT_PW = "relay7";
// the question text for this machine: root = "sudo" | "su"
export const askOf = (d, root) => (root === "su" && d.askSu) || d.ask;
export const hintOf = (d, root) => (root === "su" && d.hintSu) || d.hint;
// the questions, one a line, for the drill command (written by the installer, which knows which root it got)
export const questions = (root) => DRILL.map((d) => askOf(d, root).replace(/`/g, "")).join("\n");

// run as root after the files are written (and after the drill folder is given to his account): relay.log belongs
// to a colleague, Hale, and is dated the night of report 0312, so ls -l and the cp flags have something to show
export const SETUP = [
  "id hale >/dev/null 2>&1 || adduser -D -H -s /sbin/nologin hale",
  `chown hale:hale ${DIR}/relay.log 2>/dev/null || chown hale ${DIR}/relay.log; chmod 644 ${DIR}/relay.log; touch -t 202603120305 ${DIR}/relay.log`,
];

// the supervisor, across the hall, as each part is finished (index: the part just done)
export const PART_DONE = [
  [["Supervisor", "Part one. Fine. Files next: make, copy, move, delete."]],
  [["Supervisor", "Files. Good. Now reading. Most of this job is reading logs."]],
  [["Supervisor", "Last part. Permissions, finding things, fixing things. Take your time."]],
];

export const FILES = {
  [`${DIR}/readme.txt`]: `Relay Hall 7 — shift worklist.
The job's in the shell. Note what you find
on the Shift Log (side panel) as you go.
Type  ${CMD}  for the next task.

Some RHEL commands here (systemctl, dnf,
nmcli, SELinux tools) are bench simulators:
real effects, RHEL's output. See their --help.`,
  [`${DIR}/relay.log`]: `RELAY HALL 7 · SHIFT LOG
01:00  R-12  OK
01:00  R-13  OK
01:00  R-14  FAIL  no carrier
02:00  R-12  OK
02:00  R-13  OK
02:00  R-14  FAIL  no carrier
03:00  R-12  OK
03:00  R-13  OK
03:00  R-14  FAIL  no carrier
03:05  LOGIN  wst-1  (unlisted)
04:00  R-12  OK
04:00  R-13  OK
04:00  R-14  FAIL  no carrier`,
  [`${DIR}/roster.txt`]: `On shift, Relay Hall 7:
  desk 41   ELIAS
  desk 42   (empty)
  desk 43   (empty)`,
  [`${DIR}/junk.tmp`]: `scratch. delete me.`,
  [`${DIR}/.spare`]: `Spare key: locker 9.`,
  [`${DIR}/check.sh`]: `#!/bin/sh
echo "SELF-TEST OK."
echo "CODE 7731"`,
  [`${DIR}/vault/2024/q3/token.txt`]: `K-519`,
  [`${DIR}/vault/2023/readme`]: `Nothing here.`,
  [`${DIR}/config.txt`]: `hall=OLD-7
relay.prefix=R-
route.default=OLD-7/main
route.backup=OLD-7/spare`,
  [`${DIR}/duty.txt`]: `ELIAS 38
HALE 36
VOSS 44
KERR 40`,
  [`${DIR}/notice.txt`]: `RELAY HALL 7
The hall closes at 23:00.
Sign out at the desk.`,
  [`/usr/local/bin/${CMD}`]: `#!/bin/sh
S=${STATE}; n=$(cat $S/step 2>/dev/null || echo 0)
t=$(wc -l < $S/q)
if [ "$n" -ge "$t" ]; then echo "Shift done: $t of $t."; echo "Sign off with the supervisor."; exit 0; fi
echo "TASK $((n+1)) of $t"
sed -n "$((n+1))p" $S/q | fold -s -w 50
echo "Note it on the Shift Log."`,
};

// ============================================================================
// Scene W2 — the manifest desk: text processing on a small manifest, learned as
// ordinary shift work. Same report mechanic as the relay floor; the bakery
// (Chapter 2) repeats these moves on thousands of rows. No root needed here.
// ============================================================================
export const M_DIR = "/tmp/shift";
export const M_STATE = "/usr/local/share/manifest";

export const M_PARTS = [
  { at: 0, title: "Reading the lists" },
  { at: 5, title: "Tidying the lists" },
];

export const MANIFEST = [
  // --- Part 1: reading the lists (answers he writes on the form) ---
  { kind: "answer", label: "Rows in the manifest (no header)", how: "tail, wc -l", ph: "0",
    ask: "Go to the shift folder (`cd /tmp/shift`). Count the manifest's rows, not the header: `tail -n +2 manifest.csv | wc -l`. How many?",
    hint: "cd /tmp/shift, then: tail -n +2 manifest.csv | wc -l", ok: one("8") },
  { kind: "answer", label: "Different regions (column 3)", how: "cut, sort -u", ph: "0",
    ask: "Column 3 is the region. Take that column, drop the header, keep each once: `cut -d, -f3 manifest.csv | tail -n +2 | sort -u`. How many regions?",
    hint: "cut -d, -f3 manifest.csv | tail -n +2 | sort -u | wc -l", ok: one("4") },
  { kind: "answer", label: "Region that appears most", how: "sort | uniq -c", ph: "name",
    ask: "Count how often each region appears: `cut -d, -f3 manifest.csv | tail -n +2 | sort | uniq -c | sort -rn`. Which region is on top?",
    hint: "...| sort | uniq -c | sort -rn | head -1 — the name after the count.", ok: one("south") },
  { kind: "answer", label: "Total quantity (column 4)", how: "awk sum", ph: "0",
    ask: "Column 4 is the quantity. Add it up: `awk -F, 'NR>1{t+=$4} END{print t}' manifest.csv`. What's the total?",
    hint: "NR>1 skips the header; $4 is the fourth field.", ok: one("101") },
  { kind: "answer", label: "Quantity going south", how: "awk filter", ph: "0",
    ask: "Add only the south rows: `awk -F, 'NR>1 && $3==\"south\"{t+=$4} END{print t}' manifest.csv`. How much goes south?",
    hint: "awk -F, 'NR>1 && $3==\"south\"{t+=$4} END{print t}' manifest.csv", ok: one("40") },

  // --- Part 2: tidying the lists (actions: he changes the file, the game checks) ---
  { kind: "action", label: "Tidy the name column (trim, lowercase)", how: "awk, mv",
    ask: "Some names in column 2 have stray spaces and capitals. Tidy them and save: `awk -F, 'BEGIN{OFS=\",\"} NR>1{gsub(/^ +| +$/,\"\",$2); $2=tolower($2)} 1' manifest.csv > /tmp/m && mv /tmp/m manifest.csv`",
    hint: "gsub(/^ +| +$/,\"\",$2) trims the field; tolower($2) lowercases it. Write to /tmp/m, then mv it back over manifest.csv.",
    vm: `! grep -q ' Lamp Oil ' ${M_DIR}/manifest.csv && ! grep -q ' Canvas ' ${M_DIR}/manifest.csv && grep -q ',lamp oil,' ${M_DIR}/manifest.csv`,
    redo: `cd ${M_DIR} && awk -F, 'BEGIN{OFS=","} NR>1{gsub(/^ +| +$/,"",$2); $2=tolower($2)} 1' manifest.csv > /tmp/m && cat /tmp/m > manifest.csv && rm -f /tmp/m` },
  { kind: "action", label: "Reformat the dates (DD/MM/YYYY → YYYY-MM-DD)", how: "sed -i",
    ask: "Column 5 dates read DD/MM/YYYY. Make them YYYY-MM-DD: `sed -i -E 's#([0-9]{2})/([0-9]{2})/([0-9]{4})#\\3-\\2-\\1#' manifest.csv`",
    hint: "sed -i -E 's#(dd)/(mm)/(yyyy)#\\3-\\2-\\1#' manifest.csv — the three groups swap round.",
    vm: `! grep -qE '[0-9]{2}/[0-9]{2}/[0-9]{4}' ${M_DIR}/manifest.csv && grep -q '2026-11-03' ${M_DIR}/manifest.csv`,
    redo: `sed -i -E 's#([0-9]{2})/([0-9]{2})/([0-9]{4})#\\3-\\2-\\1#' ${M_DIR}/manifest.csv` },
  { kind: "action", label: "Drop the duplicate row", how: "awk, mv",
    ask: "One row is listed twice. Keep the first of each line: `awk '!seen[$0]++' manifest.csv > /tmp/m && mv /tmp/m manifest.csv`",
    hint: "awk '!seen[$0]++' prints a line only the first time it sees it.",
    vm: `[ "$(grep -c '^M-02,' ${M_DIR}/manifest.csv)" -eq 1 ] && [ "$(tail -n +2 ${M_DIR}/manifest.csv | wc -l)" -eq 7 ]`,
    redo: `cd ${M_DIR} && awk '!seen[$0]++' manifest.csv > /tmp/m && cat /tmp/m > manifest.csv && rm -f /tmp/m` },
];

export const M_PART_DONE = [
  [["Supervisor", "Lists read. Now tidy them for the next desk."]],
];

export const M_FILES = {
  [`${M_DIR}/readme.txt`]: `Relay Hall 7 — manifest desk.
Tidy the day's lists: the columns, not what's
in them. Note each task on the Shift Log.
Type  ${CMD}  for the next task.`,
  [`${M_DIR}/manifest.csv`]: `id,name,batch,qty,date
M-01,Flour sacks,south,12,03/11/2026
M-02,Salt tins,south,8,05/11/2026
M-02,Salt tins,south,8,05/11/2026
M-03, Lamp Oil ,north,20,05/11/2026
M-04,Rope coils,east,5,07/11/2026
M-05,Nails,west,30,09/11/2026
M-06,Flour sacks,south,12,09/11/2026
M-07, Canvas ,north,6,11/11/2026`,
  [`/usr/local/bin/${CMD}`]: `#!/bin/sh
S=${M_STATE}; n=$(cat $S/step 2>/dev/null || echo 0)
t=$(wc -l < $S/q)
if [ "$n" -ge "$t" ]; then echo "Shift done: $t of $t."; echo "Sign off with the supervisor."; exit 0; fi
echo "TASK $((n+1)) of $t"
sed -n "$((n+1))p" $S/q | fold -s -w 50
echo "Note it on the Shift Log."`,
};

// ---- Shift descriptors: the relay floor (W1) and the manifest desk (W2) share one form + installer ----
// flag: the city.flags prefix for this shift's progress (tr_step/tr_ans/tr_done vs w2_step/w2_ans/w2_done)
export const RELAY = {
  key: "relay", flag: "tr", startFlag: "tr_tag",
  DIR, STATE, CMD, ROOT_PW,
  PARTS, DRILL, TOTAL: DRILL_TOTAL, FILES, SETUP, PART_DONE,
  askOf, hintOf, questions,
  title: "Relay Floor — Shift Log", sub: "Relay Hall 7 · start-of-shift checks", code: "RH-7 · SHIFT LOG",
  meta: [["Lineman", "Elias"], ["Hall", "7"], ["Desk", "41"]],
};
export const MANIFEST_SHIFT = {
  key: "manifest", flag: "w2", startFlag: "w2_start",
  DIR: M_DIR, STATE: M_STATE, CMD, ROOT_PW: null,
  PARTS: M_PARTS, DRILL: MANIFEST, TOTAL: MANIFEST.length, FILES: M_FILES, SETUP: [], PART_DONE: M_PART_DONE,
  askOf: (d) => d.ask, hintOf: (d) => d.hint,
  questions: () => MANIFEST.map((d) => d.ask.replace(/`/g, "")).join("\n"),
  title: "Manifest Desk — Shift Log", sub: "Relay Hall 7 · the day's lists", code: "RH-7 · MANIFEST",
  meta: [["Lineman", "Elias"], ["Hall", "7"], ["Desk", "41"]],
};
