// Elias's two records, kept apart on purpose (docs/story.md, "Trackers"):
//   work orders (his phone)  - what the Ministry tells him to do, and what he reports. Official.
//   field notes (his notebook) - what he actually notices. Private.
// Both are worked out from where the story is (city flags, phase, puzzle step), so they are always right,
// also after jump(). To add one: add a line below with a `when` test.
import "@fontsource/patrick-hand/400.css";
import { DRILL_TOTAL, PARTS, MANIFEST, M_PARTS } from "./drill.js";
import { ITEMS } from "./city.js";

// s = { city, phase, step, steps, town }  (step: puzzles solved in Chapter 1, steps: how many there are)
const ticketDone = (s) => s.city.ticket === s.town || s.city.boarded || s.city.chapter !== "station" || s.phase === "island";
const island = (s) => s.phase === "island";
const saltgateOn = (s) => s.city.chapter === "saltgate" || s.phase === "crossing" || island(s);

// --- work orders --------------------------------------------------------------------------------
// state: "open" | "done" | "reported"
const training = (s) => s.phase === "training";
// steps: the small actions under an order, [label, done, info?] (info: a longer explanation, opened by tapping the step) (shown as a list that opens under it)
const later = (s) => s.city.chapter === "saltgate" || island(s) || s.phase === "crossing";
const ORDERS = [
  { id: "drill", steps: (s) => {
      const f = s.city.flags, n = f.tr_done || !training(s) ? DRILL_TOTAL : f.tr_step || 0, done = f.tr_done || !training(s);
      const end = (k) => (PARTS[k + 1]?.at ?? DRILL_TOTAL);                // where part k ends
      const PART_INFO = [
        "pwd: where you are. cd <folder>: go there (the folder is on rack 7's tag, also in Notes). ls: what's in it. cat <file>: read it.",
        "ls -a: hidden files too. ls -l: owner, permissions, date. mkdir: make a folder. cp: copy (cp -p keeps date and permissions; sudo cp -a keeps the owner too). mv: move or rename. rm: delete (no undo).",
        "tail: the last lines of a file. grep: only the lines that match. | sends one command's output into the next. wc -l: count lines. grep -v: the lines that don't match.",
        "chmod +x: make a file runnable; ./file runs it. find: search for a file by name. sed -i: replace text in a file. awk: work with columns. nano: an editor.",
      ];
      return [["Report to the supervisor", done || f.tr_brief, "The grey-haired man by the door, at the left end of the hall. Walk up to him and press [I]."],
        ["Coveralls and a torch: the equipment locker", done || f.tr_torch, "The tall locker at the far right end of the hall. Both go into your inventory."],
        ["Put the coveralls on", done || (f.tr_torch && s.city.worn?.body === "coveralls"), "Open the bag ([E]), pick the coveralls, Wear. They go on the Body slot. No coveralls, no console."],
        ["Read rack 7's tag (torch on)", done || f.tr_tag, "Rack 7 is in the dark, right of the console. Hold the torch and switch it on with a double-tap or [F]. Then press [I] at the rack. The tag names the night's folder."],
        ...PARTS.map((p, k) => [`Part ${k + 1}: ${p.title.toLowerCase()} (${end(k) - p.at} lines)`, n >= end(k),
          `At the console. The tasks are on the Shift Log (Shift log tab): answer lines you write in and press Enter; action lines tick themselves when the change is made. ${PART_INFO[k]}`]),
        ["Report back to the supervisor", done, "Back to the left end of the hall. Press [I] by him."]];
    },
    title: "Shift on the relay floor, Relay Hall 7", detail: (s) => {
      const f = s.city.flags;
      if (!training(s) || f.tr_done) return `Clean shift. ${DRILL_TOTAL} of ${DRILL_TOTAL}.`;
      if (!f.tr_brief) return "Report to the supervisor.";
      if (!f.tr_torch) return "Coveralls and a torch: the equipment locker.";
      if (s.city.worn?.body !== "coveralls") return "Coveralls on: the bag, Wear.";
      if (!f.tr_tag) return "The night's folder is written on rack 7's tag. It's dark there: torch.";
      const n = f.tr_step || 0;
      if (n < DRILL_TOTAL) return `Console: line ${n + 1} of ${DRILL_TOTAL}, part ${PARTS.filter((p) => p.at <= n).length} of ${PARTS.length}. Work in the terminal; note it on the Shift Log (Shift log tab).`;
      return "Done. Report to the supervisor.";
    }, state: (s) => (training(s) && !s.city.flags.tr_done ? "open" : "done") },
  { id: "manifest", steps: (s) => {
      const f = s.city.flags, done = f.w2_done || !training(s), n = done ? MANIFEST.length : f.w2_step || 0;
      const end = (k) => (M_PARTS[k + 1]?.at ?? MANIFEST.length);
      const PART_INFO = [
        "cut -d, -fN picks column N. sort -u keeps each once. uniq -c counts each (after sort). wc -l counts lines. awk sums or filters columns (NR>1 skips the header).",
        "awk with gsub/tolower tidies a field; sed -E swaps the date pieces round; awk '!seen[$0]++' drops repeated lines. Write to /tmp/m, then mv it back over the file.",
      ];
      return [["Lunch: tap the coffee counter", done || f.coffee, "The canteen, far end. No shell — it's a break. (The line barely moves.)"],
        ["Back to the manifest desk", done || f.w2_start, "Left end of the canteen: Back to the floor. Then the desk in the hall, press [I]."],
        ...M_PARTS.map((p, k) => [`Part ${k + 1}: ${p.title.toLowerCase()} (${end(k) - p.at} tasks)`, n >= end(k),
          `At the manifest desk. Tasks are on the Shift Log (Shift log tab): answers you write in and press Enter; tidy-ups tick themselves when the file changes. ${PART_INFO[k]}`]),
        ["Report to the supervisor", done, "The supervisor at the left end of the hall. Press [I] by him."]];
    },
    title: "Manifest desk, Relay Hall 7", detail: (s) => {
      const f = s.city.flags;
      if (!training(s) || f.w2_done) return `Done. ${MANIFEST.length} of ${MANIFEST.length}.`;
      if (!f.w2_start) return "Lunch first, then the manifest desk.";
      const n = f.w2_step || 0;
      return `Manifest desk: task ${n + 1} of ${MANIFEST.length}. Work in the terminal; note it on the Shift Log (Shift log tab).`;
    },
    when: (s) => training(s) && (s.city.flags.lunch || s.city.flags.w2_start || s.city.flags.w2_done),
    state: (s) => (s.city.flags.w2_done ? "done" : "open") },
  { id: "ticket", steps: (s) => {
      const t = ticketDone(s), at = t || s.city.flags.counter;
      return [["Go to the ticket counter", at, "Central Station, the left end of the concourse: the windows under the \u25be Ticket counter sign."],
        ["Wait your turn in the line", at, "The line runs right from the windows. Join the back; when the person ahead leaves, step up and press [I]."],
        ["Choose Saltgate and buy (₡22)", t, "The fares list opens. Choose Saltgate with [↑] [↓] and press [Enter], or click its Buy button. One way, valid today, any train."],
        ["Check the ticket in your inventory", t, "It shows in the bottom panel as Ticket: Saltgate. Hold it when you reach the gate."]];
    },
    title: "Ticket: Central Station → Saltgate", detail: "Ticket counter, Central Station. Fare ₡22. One way.",
    when: (s) => !training(s), state: (s) => (ticketDone(s) ? "done" : "open") },
  { id: "supplies", steps: (s) => {
      const got = !!s.city.inv?.umbrella || later(s) || s.city.boarded, at = got || s.city.flags.kiosk;
      return [["Go to the kiosk", at, "Central Station, right of the ticket counter, under the \u25be Kiosk sign. Press [I] there."],
        ["Buy an umbrella (₡12)", got, "Choose Umbrella in the list and buy it. It rains on the coast, In Saltgate, hold it and use it (double-tap, or [F]) to open it."]];
    },
    title: "Supplies for the coast: the kiosk", detail: "The coast is wet. An umbrella, ₡12. Coffee (₡3) and a paper (₡2) if you want them.",
    when: (s) => !training(s), state: (s) => (s.city.inv?.umbrella || later(s) || s.city.boarded ? "done" : "open") },
  { id: "train", steps: (s) => {
      const on = s.city.boarded || later(s);
      return [["Check the departures board for the gate", on, "The board in the gate hall lists each train and its gate. Find the 07:20 to Saltgate."], ["Queue at the right gate when it boards", on, "Boarding starts a little before 07:20. Wait by that gate; other gates won't let you through."], ["Show the ticket. Board.", on, "Hold the ticket and press [I] at the gate. The officer checks it and scans your card."]];
    },
    title: "Train to Saltgate, 07:20", detail: "Board at the gate on the departures board. Card checks at the gates.",
    when: (s) => !training(s), state: (s) => (s.city.boarded || s.city.chapter === "saltgate" || island(s) || s.phase === "crossing" ? "done" : "open") },
  { id: "lodging", steps: (s) => [["Find The Low Tide", s.city.flags.room || island(s), "The inn on Saltgate's street, right of the station. Look for its sign."], ["Register a room", s.city.flags.room || island(s), "Talk to the innkeeper at the desk, then fill in the register card. Your department reference is on your work order (7-L)."],
      ["Find your room", s.city.flags.found3 || s.city.flags.slept || island(s), "Upstairs. The room number is on your key's tag (bag: E). The doors aren't in order."],
      ["Sleep", s.city.flags.slept || island(s) || s.phase === "crossing", "Room 3, upstairs. Press [I] at the bed."]],
    title: "Overnight: Saltgate. The Low Tide", detail: "One night. Charge to department if needed. Off the street by nine.",
    when: saltgateOn, state: (s) => (s.city.flags.room || island(s) || s.phase === "crossing" ? "done" : "open") },
  { id: "contact", title: "Standing order: report any contact", detail: (s) => (s.city.flags.checkin
      ? "Anyone approaching you about the island or the keeper: report it. Reported: none."
      : "Anyone approaching you about the island or the keeper: report it. Tonight."),
    when: (s) => s.city.flags.called || island(s), state: (s) => (s.city.flags.checkin || island(s) ? "reported" : "open") },
  { id: "crossing", steps: (s) => [["The pier at 06:00", island(s) || s.phase === "crossing"], ["Ask for Bram", island(s) || s.phase === "crossing"],
      ["Light the lighthouse", island(s)]],
    title: "Crossing 06:00, the pier. Ask for Bram", detail: "Ferry suspended. A private boat has been arranged.",
    when: saltgateOn, state: (s) => (island(s) ? "done" : "open") },
  { id: "relay", steps: (s) => ["Ines's note", "The hidden folder", "The logbook", "The journal", "The weather station", "Last night", "A safe copy"]
      .map((t, i) => [t, s.step > i]).concat([["Send the case: Chapter 1", s.city.flags.case1_sent]]),
    title: "Investigate report 7-L/0312, Lantern Isle", detail: "Someone tampers with the relay (MABEL) at 03:05, nightly. Identify the person responsible. Report.",
    when: island, state: (s) => (s.city.flags.case1_sent ? "done" : "open") },
];
export function workOrders(s) {
  return ORDERS.filter((o) => !o.when || o.when(s))
    .map((o) => ({ id: o.id, title: o.title, state: o.state(s), detail: typeof o.detail === "function" ? o.detail(s) : o.detail,
                   steps: (o.steps?.(s) || []).map(([label, done, info]) => ({ label, done: !!done, info })) }));
}

// --- field notes --------------------------------------------------------------------------------
// [id, thread, text, when]. One or two lines each, in his voice. Facts, never answers.
const NOTES = [
  ["tag", "The shift", "Shift files: /tmp/drill. (Rack 7's tag.)", (s) => s.city.flags.tr_tag],
  ["r14", "The shift", "Shift log: relay R-14 failed. No carrier.", (s) => (s.city.flags.tr_step || 0) >= 3],
  ["d0305", "The shift", "Shift log: one line that isn't a relay. A login, 03:05. “Floor noise. Leave it.”", (s) => (s.city.flags.tr_step || 0) >= 16],
  ["lunch", "The shift", "Lunch queue. Voss, three ahead, same as every day. Screens: CONSENT 99.8%. An officer walks the line and the talk stops.", (s) => s.city.flags.coffee],
  ["manifest", "The shift", "Manifest desk: tidy the columns, not what's in them. cut, sort, uniq, awk, sed. The bakery will be more of the same.", (s) => (s.city.flags.w2_step || 0) >= 1],
  ["assign", "The assignment", "Reassigned to Lantern Isle. Anomaly report 7-L/0312: someone tampers with the relay, Mabel, at 03:05, every night. Find who. Report.", (s) => !training(s)],
  ["ticket", "The assignment", "Ticket to Saltgate. One way.", (s) => !training(s) && ticketDone(s)],
  ["note", "Ines", "A note in my coat pocket. Her handwriting. “The alley behind the fish market. Eight.”", (s) => s.city.flags.note],
  ["met", "Ines", "Ines. The alley, 20:00. Gave me her keys and her notebook. “The book is mine. Not the report.”", (s) => s.city.flags.met],
  ["isnt", "Ines", "She began: “The island isn't—” Boots at the end of the alley. She didn't finish.", (s) => s.city.flags.met],
  ["4c", "Ines", "Transferred to Department 4-C. First train. Nobody will tell her what 4-C does.", (s) => s.city.flags.met],
  ["report", "03:05", "Her report: a login at 03:05, every night, half an hour. From a station dead for years.", (s) => s.city.flags.met],
  ["light", "03:05", "03:05, from Room 3: a light on the far cliff, half a second. The weather station.", (s) => s.city.flags.saw],
  ["three", "03:05", "Mabel's journal: three logins from the weather station. Nobody has worked there in years.", (s) => s.step >= 5],
  ["tobias", "The island", "New keeper already on the island: Tobias. (Ministry: “He'll assist you.” Ines: “Be kind to him.”)", (s) => s.city.flags.called || s.city.flags.met],
  ["clock", "The island", "The island clock stopped again. Third time this spring. (Old man, the Low Tide.)", (s) => s.city.flags.oldman],
  ["forms", "The island", "Nobody from the island comes across anymore. “Not since the forms.”", (s) => s.city.flags.fisher],
  ["logbook", "Ines's records", "She kept a logbook. Hidden, at home.", (s) => s.step >= 1],
  ["dot", "Ines's records", "Her folder starts with a dot. Hidden, not locked.", (s) => s.step >= 2],
  ["lantern", "Ines's records", "Keyword at the end of her logbook: LANTERN.", (s) => s.step >= 3],
  ["journal", "Ines's records", "Her real journal: /var/lib/mabel. Changed in the last few days.", (s) => s.step >= 4],
  ["hand", "Ines", "Her note on the table. Her handwriting. “Be kind to her.”", (s) => s.city.flags.case1],
  ["last", "03:05", "Changed on Mabel last night: the ferry log, at 03:05. Saltgate window, last night: the same minute.", (s) => s.step >= 6],
  ["copy", "Ines's records", "Copied her journal to my home folder: journal.txt. cp -p: its own dates, not today's.", (s) => s.step >= 7],
];
export function fieldNotes(s) { return NOTES.filter(([, , , when]) => when(s)).map(([id, thread, text]) => ({ id, thread, text })); }

// --- the notebook itself: grey squared paper, his small block handwriting, threads as headings ------
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
let open = null;
export function fieldNotesOpen() { return !!open; }
export function openFieldNotes(entries, fresh = new Set(), done) {
  if (open) return;
  const el = document.createElement("div");
  el.id = "fieldnotes";
  const threads = [];
  for (const e of entries) { let t = threads.find((x) => x.name === e.thread); if (!t) threads.push(t = { name: e.thread, items: [] }); t.items.push(e); }
  el.innerHTML = `<div class="fn-page">
      <div class="fn-head"><span>FIELD NOTES</span><span>7-L/0312</span></div>
      ${threads.map((t) => `<h4>${esc(t.name)}</h4>${t.items.map((e) => `<p${fresh.has(e.id) ? ' class="new"' : ""}>${esc(e.text)}</p>`).join("")}`).join("")}
      <div class="fn-foot">${matchMedia("(pointer: coarse)").matches ? "✕ to close" : "Esc: close"}</div>
    </div>`;
  document.body.appendChild(el);
  const page = el.querySelector(".fn-page");
  const key = (e) => {
    e.stopPropagation();
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "j") { e.preventDefault(); page.scrollTop += 60; }
    else if (e.key === "ArrowUp" || e.key === "w" || e.key === "k") { e.preventDefault(); page.scrollTop -= 60; }
    else if (["Escape", "Enter", "f", "F"].includes(e.key)) { e.preventDefault(); close(); }
  };
  const close = () => { window.removeEventListener("keydown", key, true); el.remove(); open = null; done?.(); };
  window.addEventListener("keydown", key, true);
  open = { el };
  page.scrollTop = page.scrollHeight;          // newest at the bottom: start there
}

// --- his personnel record (the Profile tab): what Brightline keeps on him, and where he is now -----------------
// No surname: nobody learns one. The record says what he is for, never who he is.
const CITED = { smoke: "smoking", torch: "torch, lit room", umbrella: "umbrella, indoors" };
export function profile(s) {
  const f = s.city.flags, c = s.city;
  const assignment = training(s) && !f.w2_done ? "Relay floor, Hall 7"
    : island(s) ? "Lantern Isle · case 7-L/0312"
    : "Reassigned: Lantern Isle · 7-L/0312";
  const lodging = island(s) ? "The lighthouse, Lantern Isle"
    : f.room ? "The Low Tide, Saltgate · Room 3"
    : saltgateOn(s) ? "Saltgate · none yet"
    : "Block 9, flat 41-C";
  const held = c.held?.();
  const cited = Object.entries(f.cited || {}).filter(([, n]) => n > 0);
  return {
    record: [
      ["Name", "ELIAS"],
      ["Surname", "Not on record"],
      ["Grade", "Relay lineman, II"],
      ["Addressed as", "Forty-One"],
      ["Posting", "Relay Hall 7 · Desk 41"],
      ["Clearance", "Maintenance only. Not to read traffic."],
      ["Consent", "ALWAYS ON"],
    ],
    now: [
      ["Assignment", assignment],
      ["Location", s.where || "-"],
      ["Lodging", lodging],
      ["Time", c.clock()],
      ["Credits", `₡${c.money}`],
      ["In hand", held ? (held === "ticket" ? `Ticket: ${c.ticket}` : ITEMS[held]?.name || held) : "Nothing"],
    ],
    conduct: cited.length ? cited.map(([k, n]) => `Officer's note: ${CITED[k] || k}${n > 1 ? ` ×${n}` : ""}`) : ["No notes on file."],
    remark: "Reliable. Quiet. Does not ask questions.",
  };
}

// --- his phone (the Phone tab): Brightline's messages to him, his calls, and the work orders ------------------
// [id, kind, time, text, when]. kind: "in" (to him), "out" (his reply), "call". Times are the game clock; a time that
// depends on when it happened comes from a flag (f.calledAt...). wait(s): the message still wants an answer.
const PHONE_LOG = [
  ["shift", "in", () => "06:40", "RELAY HALL 7. SHIFT 07:00. DESK 41. ALWAYS ON.", () => true],
  ["assign", "in", () => "21:10", "REASSIGNMENT: LANTERN ISLE. ANOMALY 7-L/0312. DEPART CENTRAL 07:20. ONE WAY.", (s) => !training(s)],
  ["lodging", "in", () => "07:02", "SALTGATE: THE LOW TIDE. ONE NIGHT. CHARGE TO DEPT 7-L. OFF THE STREET BY 21:00.", (s) => saltgateOn(s)],
  ["ferry", "in", () => "07:03", "FERRY SUSPENDED. PRIVATE CROSSING ARRANGED: THE PIER, 06:00. ASK FOR BRAM.", (s) => saltgateOn(s)],
  ["call1", "call", (s) => s.city.flags.calledAt || "19:55", "No number · incoming · 0:48", (s) => s.city.flags.called],
  ["confirm", "in", (s) => s.city.flags.confirmAt || "20:20", "CONFIRM ARRIVAL: SALTGATE. ANY CONTACT TO REPORT?", (s) => s.city.flags.called && s.city.flags.met],
  ["none", "out", (s) => s.city.flags.checkinAt || "20:21", "None.", (s) => s.city.flags.checkin],
  ["noted", "in", (s) => s.city.flags.checkinAt || "20:21", "NOTED. CROSSING 06:00. ALWAYS ON.", (s) => s.city.flags.checkin],
];
export function phoneLog(s) {
  return PHONE_LOG.filter(([, , , , when]) => when(s)).map(([id, kind, time, text]) => ({ id, kind, time: time(s), text,
    wait: id === "confirm" && !s.city.flags.checkin }));
}
