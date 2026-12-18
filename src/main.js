import "@fontsource/caveat/500.css";
import "@fontsource/special-elite/400.css";
import "./style.css";
import { setupTouch, MOBILE } from "./touch.js";
import { startLinux } from "./linux.js";
import { createChecker } from "./checker.js";
import { createUI } from "./ui.js";
import { startGame } from "./game.js";
import { playPrologue } from "./prologue.js";
import { city, TOWN, ITEMS, CANTEEN, openCounter, openShop, openBoard, openInventory, openPhone, openOrders, panelOpen, closePanel, mountBagDock } from "./city.js";
import { openNewspaper, openNotebook, openRegister, openNote, paperOpen, paperTab, setPaperHost } from "./newspaper.js";
import { workOrders, fieldNotes, openFieldNotes, fieldNotesOpen } from "./records.js";
import { setupDrawer, drawerOpen, showTab, showPhone } from "./drawer.js";
import chapter1 from "./puzzles/chapter1.json";
import { TICKETS, ticketOfDay, LAST_DAY } from "./tickets.js";
import { CH1_DIR, CH1_SETUP } from "./case1.js";
import { offlineReady, fillOffline, firstTime, fetchMabel } from "./offline.js";
import { ambience, music, setMuted, isMuted, footstep, scatter, VOL } from "./audio.js";

// Room ambience: the looping background for each room (public/audio/<name>.ogg). Rooms not listed: silence.
// music: the theme plays everywhere, from the title card on (under each room's ambience). A room listed here plays
// its own track instead (null: no music there); files go in public/audio/<name>.ogg + .mp3.
const THEME = "theme";
const MUSIC = {};
music(THEME);
const AMBIENCE = { training: "relayhall", manifest: "relayhall", relayhall: "relayhall", patchroom: "relayhall", canteen: "canteen",
                   saltgate: "rain", saltgate_street: "rain", alley: "rain",
                   inn: "rain", inn_landing: "rain", inn_room: "rain" };
// rooms that hear their ambience through a wall: quieter and muffled (the rain, from inside the inn)
const INDOORS = { inn: 0.7, inn_landing: 0.5, inn_room: 0.7 };
// M: sound on/off (not while typing in the terminal or a form)
window.addEventListener("keydown", (e) => {
  if ((e.key !== "m" && e.key !== "M") || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target?.closest?.("#terminal-panel, input, textarea, [contenteditable]")) return;
  setMuted(!isMuted());
  game?.scene?.getScene("room")?.toast?.(isMuted() ? "Sound off. [M] to turn it back on." : "Sound on.");
});

const { emulator, term, activity, BUILD } = startLinux();
const checker = createChecker(emulator);
// Phones: the emulated machine and the game share one tab, and the machine running flat out is what made walking
// stutter. So on a phone she gives way to him:
//   - while Elias is walking (and her terminal is closed) she waits, or, if she's in the middle of starting up or
//     taking files, she works one moment in three, so the walk stays smooth and she still gets there;
//   - when nobody needs her (terminal closed, nothing to do for a few seconds) she naps.
// Any hidden test (checker.run) or opening the terminal wakes her. She keeps everything; only her clock pauses.
if (MOBILE && !BUILD) {
  let lastNeed = performance.now(), booted = false, inflight = 0, lastX = null, movedAt = 0, tick = 0;
  const termOpen = () => !document.getElementById("terminal-panel")?.classList.contains("hidden");
  const setRunning = (on) => {
    try {
      if (on && !emulator.is_running()) emulator.run()?.catch?.(() => {});
      else if (!on && emulator.is_running()) emulator.stop()?.catch?.(() => {});
    } catch { /* not loaded yet */ }
  };
  const run0 = checker.run;
  checker.run = (cmd, ms) => {
    lastNeed = performance.now(); inflight++;
    return run0(cmd, ms).then((ok) => { inflight--; lastNeed = performance.now(); if (ok) booted = true; return ok; });
  };
  const probe = setInterval(() => { if (booted) clearInterval(probe); else if (!inflight && emulator.booted) checker.run("true", 4000); }, 5000);  // up yet?
  setInterval(() => {
    if (!emulator.booted) return;
    const p = window.game?.scene?.getScene?.("room")?.player, now = performance.now();
    if (p) { if (lastX !== null && Math.abs(p.x - lastX) > 0.3) movedAt = now; lastX = p.x; }
    const walking = now - movedAt < 250;
    const working = !booted || inflight > 0 || now - lastNeed < 4000;      // starting up, or a job on her line
    let want;
    if (termOpen()) want = true;
    else if (walking) want = working && tick % 3 === 0;                   // he's walking: she gives way
    else want = working;                                                   // standing still: she works, or naps
    tick++;
    setRunning(want);
  }, 100);
}
if (BUILD) import("./simkit.js").then((m) => m.setupSimkit(checker));   // build mode: installSim() in the console
const ui = createUI(term);
{ const open0 = ui.openTerminal; ui.openTerminal = (...a) => { emulator.boot(); return open0(...a); }; }   // Elias boots Mabel up: [I] at a terminal
ui.onSpeak = (name) => { try { room().markSpeaker(name); } catch { /* no room yet */ } };   // a marker over whoever is talking
setupTouch({ term, emulator, ui });            // phones: controls under the picture (does nothing on desktop)
// laptops: the side panel (left) and the bottom panel are always open; the bottom panel shows Inventory or, while
// Mabel's terminal is open, Terminal
const layout = { tab: "inventory" };
const saveLayout = () => {};
// the side drawer (drawer.js): his phone's work orders and his field notes; the game keeps running behind it
setupDrawer({
  getState: () => recState(),
  read: (ids) => { city.read = ids; saveCity(); },
  hide: () => { try { return inPrologue; } catch { return true; } },   // (before the game has started: hidden)
  // laptops: a shop / the ticket counter / the board / a phone message opens as a third tab in the side panel
  shopLabel: () => {
    const p = !MOBILE && document.getElementById("cpanel");
    if (!p || p.classList.contains("bag")) return null;
    const t = p.querySelector(".ct span")?.textContent || "";
    return /TICKETS/.test(t) ? "Tickets" : /KIOSK/.test(t) ? "Kiosk" : /DEPARTURES/.test(t) ? "Board" : /BRIGHTLINE/.test(t) ? "Reply" : "Shop";
  },
  endShop: () => closePanel(),
  extraTab: () => {
    const f = activeForm();
    if (f) return { id: "report", label: "Shift log", el: f.el };
    return caseOpen() ? { id: "report", label: "Case", el: caseForm.el } : null;   // the island: Case 7-L/0312
  },
  paperTab,                                                    // the newspaper, a notebook, a note, a form: a tab of their own
  phoneReply: () => { if (!document.body.classList.contains("booting")) replyConfirm(); },                            // the Phone tab: Reply to the message that's waiting
});
setPaperHost(() => showTab("paper"));
// laptops: docked like VS Code (style.css). The right sidebar is the Orders | Notes drawer; the bottom panel has two
// tabs, Inventory and Terminal. Whatever is open takes its own space and the game area shrinks to fit.
// Phones have their own layout (touch.js).
let bagDock = null;
// E: phones open the bag; laptops open the bottom panel on INVENTORY and give it the keyboard
const openBag = () => {
  if (MOBILE) return openInventory(() => { saveCity(); room().refreshHotbar(); room().showHeldName(); });
  layout.tab = "inventory"; bagDock?.focus(true);
};
{
  const tpanel = document.getElementById("terminal-panel");
  const bp = document.createElement("div");
  bp.id = "bpanel";
  bp.innerHTML = `<button data-bp="inventory">INVENTORY</button><button data-bp="terminal">TERMINAL</button>` +
    `<span class="bp-sp"></span><span class="bp-meta"></span>`;
  document.body.appendChild(bp);
  const place = document.createElement("div");
  place.id = "tplace"; place.textContent = "Mabel's terminal: at the desk in the lighthouse (I).";
  if (!MOBILE) { document.body.appendChild(place); bagDock = mountBagDock(() => { saveCity(); try { room().refreshHotbar(); room().showHeldName(); } catch { /* not started */ } }); }
  const termOpen = () => !tpanel.classList.contains("hidden");
  bp.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.bp === "inventory") { if (termOpen()) ui.close(); layout.tab = "inventory"; }
    if (b.dataset.bp === "terminal") { layout.tab = "terminal"; bagDock?.focus(false); }
  });
  let was = "", wasTerm = false;
  const dock = () => {
    if (MOBILE) return;
    const t = termOpen();
    if (t && !wasTerm) { layout.tab = "terminal"; bagDock?.focus(false); }                         // sat down at the desk
    if (!t) layout.tab = "inventory";                                                              // the Terminal tab only while it's open
    wasTerm = t;
    const bottom = !inPrologue, right = drawerOpen();
    document.body.classList.toggle("dock-bottom", bottom);
    document.body.classList.toggle("dock-left", right);
    document.body.classList.toggle("bt-inventory", layout.tab === "inventory");
    document.body.classList.toggle("bt-terminal", layout.tab === "terminal");
    bp.querySelector('[data-bp="inventory"]').classList.toggle("on", layout.tab === "inventory");
    bp.querySelector('[data-bp="terminal"]').classList.toggle("on", layout.tab === "terminal");
    bp.querySelector('[data-bp="terminal"]').style.display = t ? "" : "none";
    bp.querySelector(".bp-meta").textContent = layout.tab === "inventory" ? `₡ ${city.money}` : t ? "mabel" : "";
    const now = `${bottom}${t}${right}${layout.tab}`;
    if (now !== was) { was = now; requestAnimationFrame(() => { game.scale.refresh(); fitUI(); fitTerm(); }); }
  };
  // the terminal fills the bottom panel: as many columns and rows as fit
  const fitTerm = () => {
    if (MOBILE || !termOpen()) return;
    const fs = Math.round(Math.min(18, Math.max(13, 13 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui") || 1))));
    if (term.options.fontSize !== fs) term.options.fontSize = fs;
    // the real size of one character cell, as xterm draws it (a guess from the font size runs over)
    const screen = tpanel.querySelector(".crt-screen"), cs = getComputedStyle(screen);
    const cell = term._core?._renderService?.dimensions?.css?.cell;
    const cw = cell?.width || fs * 0.6, ch = cell?.height || fs * 1.25;
    const w = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 14;   // 14: the scrollbar
    const h = screen.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const cols = Math.max(40, Math.floor(w / cw)), rows = Math.max(6, Math.floor(h / ch));
    if (cols !== term.cols || rows !== term.rows) { term.resize(cols, rows); requestAnimationFrame(fitTerm); }   // again, once the new font size has settled
  };
  setInterval(dock, 120);
  // the game picture re-fits whenever its area changes (panels opening, dragging a sash), not only on window resize
  new ResizeObserver(() => requestAnimationFrame(() => {
    try { room().relayout(); } catch { /* no room yet */ }
    game.scale.refresh(); fitTerm();
  })).observe(document.getElementById("game"));
  // drag the borders to resize the side panel and the bottom panel; sizes are remembered
  const SIZE_KEY = "lantern-isle-panels";
  const sizes = (() => { try { return JSON.parse(localStorage.getItem(SIZE_KEY) || "{}"); } catch { return {}; } })();
  // The game area keeps a shape the room can fill, so there are never black bars: the view is at most as wide as the
  // room (560 px max) and at least 140 px tall, so a wide, flat area would show past the room's walls. The bottom panel
  // gives up height for it (the room decides how much), and takes it back in a wider room. Your dragged size is kept.
  let lastBh = "", lastSw = "";
  const applySizes = () => {
    const b = document.body;
    if (b.classList.contains("mobile")) return;
    const sw = sizes.sw ? Math.min(innerWidth * 0.6, Math.max(220, sizes.sw)) : null;
    if (`${sw}` !== lastSw) { lastSw = `${sw}`; sw ? b.style.setProperty("--sw", `${sw}px`) : b.style.removeProperty("--sw"); }
    if (!b.classList.contains("dock-bottom")) { if (lastBh) { lastBh = ""; b.style.removeProperty("--bh"); } return; }
    let bh = sizes.bh ? Math.min(innerHeight * 0.7, Math.max(140, sizes.bh)) : innerHeight * 0.42;
    const areaW = document.getElementById("game").clientWidth || innerWidth;
    let roomW = 560;
    try { roomW = Math.min(560, room().roomW || 560); } catch { /* no room yet */ }
    const maxRatio = Math.max(320, roomW) / 140, minRatio = 320 / 180;
    const minH = areaW / maxRatio, maxH = areaW / minRatio;              // the game area's height must lie between these
    bh = Math.min(bh, innerHeight - minH);                                 // too flat: the bottom panel gets shorter
    bh = Math.max(bh, innerHeight - maxH, 120);                            // too tall: it gets taller
    const v = `${Math.round(bh)}px`;
    if (v !== lastBh) { lastBh = v; b.style.setProperty("--bh", v); }
  };
  applySizes();
  setInterval(applySizes, 150);                                            // a new room, or the bottom panel docking
  window.addEventListener("resize", applySizes);
  for (const [id, dir] of [["sash-v", "v"], ["sash-h", "h"]]) {
    const sash = document.createElement("div");
    sash.id = id; sash.className = "sash";
    document.body.appendChild(sash);
    sash.addEventListener("pointerdown", (e) => {
      e.preventDefault(); sash.setPointerCapture(e.pointerId);
      sash.classList.add("on"); document.body.classList.add("dragging", dir === "v" ? "dv" : "dh");
      const move = (ev) => {
        if (dir === "v") sizes.sw = innerWidth - ev.clientX; else sizes.bh = innerHeight - ev.clientY;
        applySizes();
      };
      const up = () => {
        sash.classList.remove("on"); document.body.classList.remove("dragging", "dv", "dh");
        sash.removeEventListener("pointermove", move); sash.removeEventListener("pointerup", up);
        try { localStorage.setItem(SIZE_KEY, JSON.stringify(sizes)); } catch { /* private mode */ }
      };
      sash.addEventListener("pointermove", move); sash.addEventListener("pointerup", up);
    });
    sash.addEventListener("dblclick", () => {                         // double-click: back to the default size
      delete sizes[dir === "v" ? "sw" : "bh"]; applySizes();
      try { localStorage.setItem(SIZE_KEY, JSON.stringify(sizes)); } catch { /* private mode */ }
    });
  }
  window.addEventListener("resize", () => requestAnimationFrame(() => { fitUI(); fitTerm(); }));
}
// laptops and desktops: panels, dialogue and the controls hint grow with the game picture (style.css, --ui)
function fitUI() {
  const c = document.querySelector("#game canvas");
  if (!c || MOBILE) return;
  const r = c.getBoundingClientRect(), ui = Math.min(2, Math.max(1, Math.min(innerWidth / 960, innerHeight / 540)));
  document.documentElement.style.setProperty("--ui", ui.toFixed(3));
  // the controls hint lives in the black band under the picture; with no band (a 16:9 screen) it would sit on the hotbar
  document.getElementById("help")?.classList.toggle("nofit", innerHeight - r.bottom < 30 * ui);
}
window.addEventListener("resize", () => requestAnimationFrame(fitUI));
setTimeout(fitUI, 300); setTimeout(fitUI, 1500);

// --- saved progress (survives page reloads; Linux itself still resets) ---
const SAVE_KEY = "lantern-isle-progress";

function loadProgress() {
  try { return { step: 0, introSeen: false, ...JSON.parse(localStorage.getItem(SAVE_KEY)) }; }
  catch { return { step: 0, introSeen: false }; }
}
function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* private mode etc. */ }
}
const progress = loadProgress();
city.load(progress.city);
// his phone (work orders) and his field notes aren't items: they live in the side panel. Old saves: take them out.
for (const id of ["phone", "fieldnotes"]) { delete city.inv[id]; city.slots = city.slots.map((s) => (s === id ? null : s)); }
if (city.held() === null && city.sel >= 0 && !city.slots[city.sel]) city.sel = -1;
const saveCity = () => { checkNoted(); progress.city = city.save(); saveProgress(); };
// where the story is, for the work orders and the field notes (records.js)
const recState = () => ({ city, phase: progress.introSeen ? "island" : progress.phase, step: progress.step || 0, steps: chapter1.length, town: TOWN,
  get where() { try { return room().room.title; } catch { return ""; } } });
// something new in his field notes: "Noted." (the first time, silently: an old save, a jump)
function checkNoted() {
  const ids = fieldNotes(recState()).map((n) => n.id);
  if (city.noted == null) { city.noted = ids; city.read = ids; return; }
  const fresh = ids.filter((id) => !city.noted.includes(id));
  city.noted = [...new Set([...city.noted, ...ids])];
  if (fresh.length) try { room().toast("Noted."); } catch { /* not started yet */ }
}
// an old save or a jump: what's already in the notes counts as seen, so only new finds say "Noted."
if (city.noted == null) { const ids = fieldNotes(recState()).map((n) => n.id); city.noted = ids; city.read = ids; }
// a new kind of item when all 9 hotbar slots are taken: it's in the bag
city.onBag = (id) => { try { room().toast(`${id === "ticket" ? "Ticket" : ITEMS[id].name} → bag (E)`); } catch { /* not started yet */ } };
// switching away from a lit cigarette in his hand (city.select): he drops it and grinds it out, on screen
city.onPutOut = () => { try { room().stubCig("hand"); } catch { /* not started yet */ } };
// The keeper's lantern: his from the island on. Arriving at the dark lighthouse it's put in his hand
// (onto the hotbar; if the bar is full it takes slot 1 and that item goes to the bag).
function holdLantern() {
  if (!city.has("lantern")) city.add("lantern");
  let i = city.slots.indexOf("lantern");
  if (i < 0) { i = city.slots.indexOf(null); if (i < 0) i = 0; city.assign("lantern", i); }
  city.sel = i;
}
if (progress.introSeen && !city.has("lantern")) city.add("lantern");              // older saves
if (!progress.introSeen && (progress.phase === "island")) holdLantern();          // waking in the dark lighthouse
progress.city = city.save(); saveProgress();

// --- story text ---
// After the lantern is lit (end of scene P4). [name, text]; "" = narration.
const LANTERN_LIT = [
  ["", "A match. A small flame. Warm light spilled across stone walls, a desk, an old monitor, and, humming like a sleeping animal, a tall rack of machines."],
  ["Elias", "So you're Mabel."],
  ["", "Her lights blinked, slowly."],
  ["", "On the small table lay a folded note."],
  ["Tobias", "'To the next keeper.' That's me. But it's... it's probably for you, Lineman. Isn't it."],
  ["", MOBILE ? "Hold [\u25c0] [\u25b6] to walk. Tap [I] next to things. Double-tap an item on the bar to use it.\nStart with the note."
              : "Walk with [\u2190] [\u2192]. Hold [Shift] to hurry. Press [I] next to things (a sign shows what they are).\nStart with the note."],
];
const CHAPTER_END = [
  "Chapter 1 complete.",
  "Tomorrow: the bakery. Marta says her orders have been coming out strange...",
];

function mabelLine() {
  if (progress.step >= chapter1.length) return "Mabel hums steadily. For tonight, she's safe.";
  if (progress.step >= 3) return "Mabel's lights blink in a slow rhythm. Almost like she's waiting for you.";
  return "Old Mabel. Warm, humming, a little rusty.\nHer lights blink: still alive.";
}

// --- the city (Chapter 0) ---
// An officer stops Elias. A different exchange each time, never friendly.
const CARD_CHECKS = [
  [["Officer", "Card."], ["", "Elias holds up his card. The scanner blinks green."], ["Officer", "Go."]],
  [["Officer", "Card."], ["", "Blink. Green."], ["Officer", "Destination."], ["Elias", "Relay Hall 7."], ["Officer", "Go."]],
  [["Officer", "Stop. Card."], ["", "He reads it for longer than he needs to. Green."], ["Officer", "Move along."]],
  [["Officer", "Card."], ["", "Green. The officer is already looking past him, at the next one."]],
];
// A patrolling officer facing Elias notices anything out of place and pulls him up on it (once per offence).
// torch: only in a lit room (in the dark it's needed). Smoking: anywhere. More misbehaviours can be added here.
let officerActed = false;
function officerNotice(roomKey, dark) {           // (not 'room': that would hide the room() helper below)
  let bad = null;
  if (city.held() === "torch" && city.torchOn && !dark) bad = "torch";
  else if (city.lit > 0) bad = "smoke";
  if (!bad) { officerActed = false; return; }   // nothing wrong now: ready to notice the next offence
  if (officerActed) return;                      // already pulled him up on this one
  officerActed = true;
  const cited = (city.flags.cited ||= {}); cited[bad] = (cited[bad] || 0) + 1;     // it goes on his record (Profile)
  if (bad === "torch") {
    city.torchOn = false; saveCity();
    say([["Officer", "Torch off, Forty-One. There's light enough in here."]]);
  } else {
    const from = city.cig;
    city.lit = 0; city.cig = "hand"; saveCity();
    say([["Officer", "Put that out."]], () => room().stubCig(from));   // and he does: dropped, ground out, on screen
  }
}

let lastCheck = -1;
function cardCheck(done, roomKey) {
  const set = ["concourse", "gates", "express"].includes(roomKey) ? JOURNEY_CHECKS : CARD_CHECKS;
  let i; do { i = Math.floor(Math.random() * set.length); } while (i === lastCheck && set.length > 1);
  lastCheck = i;
  // the officer notices what's in his hand first
  const pre = [];
  let stub = null;                                   // a lit cigarette: where it is (mouth / hand), to drop and stub out
  const cited = (city.flags.cited ||= {});
  if (city.lit > 0) { pre.push(["Officer", "Put that out."]); stub = city.cig; city.lit = 0; city.cig = "hand"; cited.smoke = (cited.smoke || 0) + 1; }
  if (city.umbrellaOpen) { pre.push(["Officer", "Close that. You're indoors, Forty-One."]); city.umbrellaOpen = false; cited.umbrella = (cited.umbrella || 0) + 1; }
  // put it out where we can see it: the dialogue pauses while he drops it and grinds it out, then the check goes on
  if (stub) say(pre, () => { room().stubCig(stub); setTimeout(() => say(set[i], done), 1500); });
  else say([...pre, ...set[i]], done);
}

// --- the journey (opening) ---
// On the way to the coast the officers ask where he's going.
const JOURNEY_CHECKS = [
  [["Officer", "Card."], ["", "Green."], ["Officer", "Destination."], ["Elias", `${TOWN}.`], ["Officer", "The coast. Hm. Go."]],
  [["Officer", "Stop. Card."], ["", "The scanner thinks about it. Green."], ["Officer", "Purpose of travel."], ["Elias", "Reassignment."], ["Officer", "Go."]],
  [["Officer", "Card."], ["", "Green. The officer's eyes are already on the next one."]],
];

function journeyInteract(name) {
  if (name === "board") return openBoard();
  if (name === "counter") city.flags.counter = true;
  if (name === "counter") return openCounter((r) => {
    saveCity();
    if (r === "department") say([["Clerk", `${TOWN}? That's twenty-two.`], ["", "His card comes back red."],
      ["Clerk", "...Reassignment order. Department pays, then. You could have said."]]);
    else if (r === "bought") say([["Clerk", "Next."]]);
  });
  if (name === "kiosk") city.flags.kiosk = true;
  if (name === "kiosk") return openShop((bought) => { saveCity(); if (bought.length) say([["Kiosk", "Card. ...Thank you for your purchase."]]); });
  if (name === "bench") {
    city.wait(5); saveCity();
    return say([["", `He sits on the cold bench and watches the board for a while. ${city.clock()}.`]]);
  }
}

// Gate check. front: is he at the front of the line (or is there no line). r("pass" | "out" | null)
function gateCheck(gate, front, r) {
  const tr = city.boarding(gate);
  if (!tr) {
    const nx = city.trains().find((t) => t.gate === gate && t.t > city.time);
    return say([["Officer", `Gate ${gate} is closed.${nx ? ` Next boarding ${city.fmt(nx.t - 10)}, the ${city.fmt(nx.t)} to ${nx.dest}.` : ""} Read the board.`]], () => r(null));
  }
  if (!front) return say([["Officer", "Back of the line."]], () => r(null));
  const where = `the ${city.fmt(tr.t)} to ${tr.dest}`;
  if (!city.ticket) return say([["Officer", "Ticket."], ["Elias", "I—"],
    ["Officer", "No ticket, no gate. The counter is behind you, Forty-One. Out of my line."]], () => r("out"));
  if (city.ticket !== tr.dest) return say([["Officer", "Ticket."], ["", "The officer looks at it. Then at him."],
    ["Officer", `This is ${where}. Your ticket says ${city.ticket}. Can you read a board?`], ["Officer", "Out of my line."]], () => r("out"));
  if (tr.dest !== TOWN) return say([["Officer", "Ticket."], ["", "Green. Then the scanner shows something else, and the officer frowns."],
    ["Officer", `Your order says ${TOWN}. Not ${tr.dest}. You don't get to choose where you go, Forty-One. Out.`]], () => r("out"));
  say([["Officer", "Ticket."], ["", "He holds it out. The officer tears it in half without looking at him."], ["Officer", `Platform ${gate}. Go.`]], () => {
    city.take("ticket"); city.ticket = null; city.boarded = true; saveCity(); r("pass");
  });
}

// --- Saltgate: the night before the crossing -------------------------------------------------------
const SALTGATE_ROOMS = ["saltgate", "saltgate_street", "alley", "inn", "inn_landing", "inn_room"];

// Saltgate platform: the old woman comes up the platform to him with the note. She starts walking a moment after
// he steps off the train, stops beside him, hands it over, and walks on past him while he reads it.
function noteWomanApproach(scene) {
  if (city.flags.note || scene.roomKey !== "saltgate") return;
  setTimeout(() => {
    const woman = scene.people?.byId("notewoman");
    if (!woman || city.flags.note || scene.roomKey !== "saltgate") return;   // the scene object is reused: still on the platform?
    scene.people.seek(woman, scene.player, () => {
      if (ui.isOpen() || panelOpen()) return false;                 // he's busy: she waits beside him
      giveNote(scene, woman);
    }, { gap: 22, speed: 24 });
  }, 1200);
}
function giveNote(scene, woman) {
  const f = city.flags;
  // her part is done: she carries on the way she was walking, past him and off down the platform (no turning back)
  const ahead = woman.x >= scene.player.x ? 6 : scene.roomW - 6;
  setTimeout(() => { woman.speed = 20; scene.people.leave(woman, ahead); }, 1400);
  say([["Old woman", "You dropped this."],
       ["", "A folded note pressed into his hand. He didn't drop anything. By the time he looks up she is already shuffling off into the rain."],
       ["", "Pencil. No name. He knows the handwriting."],
       ["Note", "The alley behind the fish market. Eight."]], () => { f.note = true; city.add("note"); saveCity(); scene.refreshHotbar(); });
}

function onTrigger(id, scene) {
  const f = city.flags;
  if (id === "checkin") checkIn();
  if (id === "tr_brief" && !f.tr_brief) say(TR_BRIEF, () => { f.tr_brief = true; saveCity(); });
  // lunch queue: overheard snippets as he walks its length (each fires once)
  if (id === "lunch_a") say([["", "Two linemen ahead, low: “Third transfer this month. No notice. You just stop seeing them.”"]]);
  if (id === "lunch_b") say([["", "The wall screen cycles the same three words it always does. Nobody looks up."]]);
  if (id === "lunch_c") say([["", "The talk stops. An officer walks the length of the queue, and starts again once he's past."]]);
  if (id === "ines") {
    if (f.met) return scene.toast("Empty. Just the rain on the bins.");
    scene.faceTo(scene.figures.ines.x);
    scene.showFigure("ines", () => say(ALLEY, () => {
      f.met = true; city.add("keys"); city.add("notebook"); saveCity(); scene.refreshHotbar();
      scene.hideFigure("ines", () => scene.toast("When he looks again, the alley is empty."));
    }));
  }
}

// The inn. Just after he signs in, the Ministry calls and gives him the rule.
function call() {
  const f = city.flags;
  if (f.called) return;
  f.calledAt = city.clock();
  say([
    ["", "His phone rings. No number on the screen. There never is."],
    ["Voice", "Forty-One. You've arrived."],
    ["Elias", "Saltgate. The ferry's suspended. I cross at six."],
    ["Voice", "The new keeper is already on the island. Tobias. He'll assist you."],
    ["Voice", "If anyone approaches you, about the island or the keeper, you report it. Tonight."],
    ["Elias", "Understood."],
    ["Voice", "Always on."],
    ["", "Click."],
  ], () => { f.called = true; saveCity(); });            // it's in his Phone tab now, under Calls
}

// Back from the alley: he switches the phone on again (she made him turn it off), and it has been waiting.
// The message is in his Phone tab; he can answer it now or later, from there (Reply).
function checkIn() {
  const f = city.flags;
  if (!f.called || !f.met || f.checkin || ui.isOpen() || panelOpen()) return;
  if (!f.confirmAt) { f.confirmAt = city.clock(); saveCity(); }
  say([["", "He switches his phone back on. One message, waiting."]], () => { showPhone("messages"); replyConfirm(); });
}
function replyConfirm() {
  const f = city.flags;
  if (f.checkin || panelOpen()) return;
  openPhone({ title: "BRIGHTLINE · 7-L/0312", message: `CONFIRM ARRIVAL: ${TOWN.toUpperCase()}. ANY CONTACT TO REPORT?`, answers: ["None."] },
    (answer) => {
      if (!answer) return room().toast("He puts the phone away. It will ask again.");
      f.checkin = true; f.checkinAt = city.clock(); saveCity();
      say([["", "Sent. The answer comes at once."], ["Phone", "NOTED. CROSSING 06:00. ALWAYS ON."], ["", "He puts the phone face down."]]);
    });
}

const OLDMAN = [
  ["Old man", "Ferry's off. Weather."],
  ["Old man", "Only Bram goes across in this. Bram, or nobody."],
  ["Old man", "You for the island? ...Their clock stopped again, I hear. Third time this spring."],
];
const OLDMAN_AGAIN = [["Old man", "Bram. Six o'clock. If he's sober, he goes."]];
// the second time: his spare cap (wearable: F puts it on / takes it off)
const OLDMAN_CAP = [
  ["Old man", "Bram. Six o'clock. If he's sober, he goes."],
  ["Old man", "And you'll want something on your head out there. That rain comes sideways."],
  ["Old man", "Here. My spare. Forty years at sea, I never lost a cap I didn't mean to."],
  ["", "A navy wool cap, the peak cracked with salt. It smells of pipe smoke."],
];
const FISHER = [
  ["Dock worker", "Mm?"],
  ["Dock worker", "Don't ask me about the island. I unload fish."],
  ["Dock worker", "Nobody from over there comes across anymore. Not since the forms."],
];
const FISHER_AGAIN = [["Dock worker", "I unload fish."]];

// Room 3, 03:05: the view from the window (game.js draws it). The light blinks while the first line is up.
const WINDOW = [
  ["", "Rain. Black water. The island, a darker shape against the dark."],
  ["", "Then, on the far cliff, a light. Small. White. Not the lighthouse."],
  ["", "Half a second. Gone."],
  ["", "03:05."],
  ["", "The weather station. Dead for years, she wrote."],
];

// In the alley. Ines stays a shape against the window; we never see her face.
const ALLEY = [
  ["", "Rain on the bins. One lit window above. Then a shape in front of it that wasn't there before."],
  ["Ines", "Is your phone off?"],
  ["", "He takes it out, holds the button until the screen dies, and shows her."],
  ["Ines", "Good. Hello, Elias."],
  ["Elias", "Ines."],
  ["Ines", "They sent you. Of course they sent you. You were always the one who finished things."],
  ["Ines", "Here."],
  ["", "A ring of two keys, cold from her pocket. Then a small notebook, soft at the corners."],
  ["Ines", "The big key is the lamp room. The small one... I never found the door. Maybe you will."],
  ["Ines", "The book is mine. Not the report. Mine."],
  ["Elias", "What did you report?"],
  ["Ines", "Someone in the relay. Five past three, every night, half an hour, then gone. A login from a station that's been dead for years. Someone on that island knows exactly what they're doing."],
  ["Ines", "That's all I know. That's all I wrote."],
  ["Ines", "Elias. The island isn't—"],
  ["", "Boots on wet stone at the end of the alley. They pass. She doesn't finish."],
  ["Ines", "The new keeper. Tobias. Be kind to him. He thinks it's an honour."],
  ["Elias", "When do you leave?"],
  ["Ines", "The first train. Department 4-C. Nobody will tell me what 4-C does."],
  ["Ines", "Do you still do what they tell you, Elias?"],
  ["", "He doesn't answer. She nods, as if he had."],
  ["Ines", "Wait a minute before you go. Then walk the other way."],
];

// the street officer turns at the wrong moment
function onCaught(exit, back) {
  say([["Officer", "You. Card."], ["", "Green."], ["Officer", "Where are you going?"], ["Elias", "The inn."],
       ["Officer", "The inn is that way. Off the street by nine."]], back);
}

// doors that wait for the story
function canExit(exit, roomKey) {
  const f = city.flags;
  if (roomKey === "training" && exit.to === "office") {
    if (!f.tr_brief) { say([["Supervisor", "Over here first, lineman."]]); return false; }
    if (!f.tr_tag) { say([["Supervisor", "Rack 7's tag first, lineman. Coveralls, a torch."]]); return false; }
  }
  if (exit.to === "inn_landing" && !f.room) { say([["Innkeeper", "Rooms are for guests. The register first."]]); return false; }
  if (exit.to === "alley" && !f.room) { say([["", "He's still carrying his bag. A room first. The alley at eight."]]); return false; }
  if (exit.to === "pier") {
    if (!f.slept) say([["", "The pier is black water and a chain across the steps. The crossing is at dawn."]]);
    else crossing();
    return false;
  }
  return true;
}

// the guest register: he fills in the card (newspaper.js), then gets his key: the number is on the tag, not said twice
function fillRegister() {
  const f = city.flags;
  openRegister((card) => {
    if (!card) return say([["Innkeeper", "The card's here when you want it."]]);
    f.register = card; f.room = true; if (!city.inv.roomkey) city.add("roomkey"); saveCity(); room().refreshHotbar();
    say([["", "The innkeeper turns the card round, reads every line, and files it under the counter."],
         ["Innkeeper", "Upstairs, along the landing. Numbers aren't in order. Don't ask me why."],
         ["", "A brass key on a wooden tag. Burnt into the tag: 3."],
         ["Innkeeper", "Don't open the window, it doesn't close."],
         ["Innkeeper", "Leave the bag. I'll take it up."]], () => call());
  });
}

function saltgateInteract(name) {
  const f = city.flags;
  if (name === "innkeeper") {
    if (f.room) return openShop((bought) => { saveCity(); room().refreshHotbar();
      say([["Innkeeper", bought.length ? "Card. ...Room three's upstairs, if you've forgotten." : "Room three. Upstairs. Don't open the window, it doesn't close."]]); });
    // first time at the desk: the price, the card (or the department), the screen. Then the paper register.
    if (!f.innPaid) {
      const first = city.wet > 25 ? ["Innkeeper", "You're soaked through. Towel's extra."] : ["Innkeeper", "Evening."];
      const paid = city.money >= 6;
      if (paid) city.money -= 6;
      f.innPaid = true; f.innDept = !paid; saveCity();
      return say([first, ["Innkeeper", "One night, six credits. Breakfast is whatever's left."],
        ...(paid ? [["", "Card. Beep."]]
                 : [["", "His card comes back red."], ["Innkeeper", "...Department business? Fine. They'll pay. They always pay, eventually."]]),
        ["", `A green line crawls across the little screen on the counter: GUEST LOGGED · ELIAS · 7-L/0312 · ${city.clock()}${paid ? "" : " · CHARGED: DEPT 7-L"}`],
        ["Innkeeper", "And the register. Paper. They like both."],
        ["", "A card slides across the counter, and a pen on a chain."],
      ], () => fillRegister());
    }
    return fillRegister();                               // paid already, put the pen down last time: the card's still there
  }
  // upstairs: the wrong doors (Room 3 is the exit that opens)
  const WRONG = { d1: "Room 1. Locked. Behind it, a radio, turned down very low.", d2: "Room 2. Locked. Someone snoring.",
                  d4: "Room 4. Locked. A cough, then nothing. Then nothing for a long time.", d5: "Room 5. His key doesn't even go in." };
  if (WRONG[name]) return say([["", WRONG[name]]]);
  if (name === "oldman") return !f.met ? say([["Old man", "Evening."]])
    : f.oldman && !f.cap ? say(OLDMAN_CAP, () => { f.cap = true; city.add("cap"); saveCity(); room().refreshHotbar(); })
    : say(f.oldman ? OLDMAN_AGAIN : OLDMAN, () => { f.oldman = true; saveCity(); });
  if (name === "worker") return !f.met ? say([["", "He doesn't look up."]])
    : say(f.fisher ? FISHER_AGAIN : FISHER, () => { f.fisher = true; saveCity(); });
  if (name === "window") {
    if (!f.woke) return say([["", "Rain on the glass. Across the water, the island: a darker dark. The lighthouse is out."]]);
    if (f.slept) return say([["", "Grey morning. The island, clear across the water. The lighthouse still dark. Nothing on the cliff."]]);
    if (f.saw) return say([["", "Nothing now. Just the rain."]]);
    city.time = 3 * 60 + 5;
    const close = room().windowView({ blink: true });
    return say(WINDOW, () => { close(); f.saw = true; saveCity(); });
  }
  if (name === "bed") {
    if (!f.met) return say([["", "He sits on the bed with his coat still on. Not yet. Eight o'clock. The alley."]]);
    if (f.slept) return say([["", "Grey light at the window. The pier. Six o'clock."]]);
    if (f.woke && !f.saw) return say([["", "He can't settle. Rain ticking on the window."]]);
    const sleep = (then) => {
      const cam = room().cameras.main;
      cam.fadeOut(900, 0, 0, 0);
      cam.once("camerafadeoutcomplete", () => { then(); saveCity(); cam.fadeIn(1200, 0, 0, 0); });
    };
    if (!f.woke) return say([["", "He lies down in his coat. The rain keeps on. He reads two pages of her notebook and doesn't sleep, and then he does."]],
      () => sleep(() => { city.time = 3 * 60 + 4; f.woke = true; room().toast("03:04. Awake. He doesn't know why."); }));
    return say([["", "He lies down again. He doesn't sleep. Then, much later, he does."]],
      () => sleep(() => { city.time = 5 * 60 + 40; f.slept = true; room().refreshArt(); room().toast("05:40. Her train left ten minutes ago. He picks up his bag."); }));
  }
}

// F: use what he's holding. Short things are a note at the top (the game keeps going);
// reading the paper is a proper dialogue.
const room = () => game.scene.getScene("room");
const COFFEE_SIPS = ["A sip. Bitter. Warm.", "Another sip. The station is a little less grey.", "The last of it. The cup goes in the bin."];
// canteen food and drink (F): a few sips or bites each, then it's gone
const CONSUME = {
  americano: ["A sip. Black and bitter.", "Another. It does the job.", "The last of it. The cup goes in the bin."],
  latte:     ["A sip. Milky, almost warm.", "Another. The foam's gone flat.", "The last of it. The cup goes in the bin."],
  espresso:  ["One swallow. Hot, short, strong.", "Gone. The tiny cup goes in the bin."],
  sandwich:  ["A bite. Grey bread, thin filling.", "Another bite. It's food.", "The last of it. Crumbs on his coat."],
};
function useHeld(id) {
  const toast = (t) => room().toast(t);
  if (id === "ticket") toast(`One way to ${city.ticket}. Valid today, any train.`);
  else if (id === "coffee") {
    toast(COFFEE_SIPS[city.sips]);
    if (++city.sips >= COFFEE_SIPS.length) { city.sips = 0; city.take("coffee"); }
  }
  else if (CONSUME[id]) {
    const lines = CONSUME[id], used = (city.used ||= {});
    toast(lines[used[id] || 0]);
    if ((used[id] = (used[id] || 0) + 1) >= lines.length) { used[id] = 0; city.take(id); }
    saveCity();
  }
  else if (id === "newspaper") openNewspaper("journey");
  else if (id === "note") openNote(["The alley behind the fish market.", "Eight."], "Pencil. No name. He knows the handwriting.");
  else if (id === "keys") toast("Two keys on a ring. The big one: the lamp room. The small one: no door she ever found.");
  else if (id === "notebook") openNotebook();
  else if (id === "lantern") toast("The keeper's lantern. Its light shakes a little in his hand.");
  else if (id === "cap" || id === "coveralls") {           // off the hotbar, onto him (the bag's Worn slots)
    city.wear(id); saveCity(); room().refreshHotbar();
    toast(id === "cap" ? "He pulls the cap on. It fits better than it should." : "Coveralls on, zipped to the throat. Navy, like everyone else on the floor.");
  }
  else if (id === "torch") { city.torchOn = !city.torchOn; toast(city.torchOn ? "Click. A cold white beam." : "Click. Dark again."); }
  else if (id === "cigarettes") {                    // F: from his fingers to his lips and back
    if (city.cig === "mouth") { city.cig = "hand"; toast("He takes it from his lips. Smoke drifts off his fingers."); }
    else {
      if (city.lit <= 0) { city.take("cigarettes"); city.lit = 60; room().lightCig(); toast("He lights it under the NO SMOKING sign. Nobody looks. Yet."); }
      else toast("Back between his lips.");
      city.cig = "mouth";
    }
  }
  else if (id === "umbrella") {
    city.umbrellaOpen = !city.umbrellaOpen;
    toast(city.umbrellaOpen ? (room().room.journey ? "Click. Open. Indoors. A few people stare." : "Click. Open.") : "Folded away.");
  }
  saveCity();
}

let hadCoffee = false;   // one ration a day
const COFFEE = [
  ["Kiosk", "Card."],
  ["", "Beep. A paper cup slides out. The same coffee as yesterday, and the day before."],
];
const NO_MORE_COFFEE = [["Kiosk", "Ration used. Next ration: tomorrow, 06:40."]];

// --- puzzles ---
const normalize = (s) => String(s).trim().toLowerCase();

async function check(p, answer) {
  return p.type === "answer"
    ? p.answers.map(normalize).includes(normalize(answer))
    : await checker.run(p.check);
}

let hintLevel = 0;

// --- what happens when the player presses E next to something ---
function onInteract(name, room = "lighthouse") {
  if (room === "lighthouse") {
    if (name === "desk") openCaseTerminal();
    if (name === "table") readInesNote();
    if (name === "mabel") ui.openDialog({ name: "Mabel", message: mabelLine() });
    // upstairs: the keeper's quarters
    if (name === "cot") say([["", "Tobias's cot. The blanket folded with regulation corners. A regulations booklet on top, bookmarked."]]);
    if (name === "porthole") say([["", progress.step >= 6
      ? "The sea, black. Up on the cliff, the weather station's shape. No light. Not yet."
      : "The sea, black, all the way to Saltgate. Up on the cliff, a dark shape: the weather station."]]);
    if (name === "hatch") say([["", "The hatch to the lamp room. Bolted from this side. The lamp hasn't turned in months."]]);
    return;
  }
  if (room === "training") return trainingInteract(name);
  if (room === "canteen") return canteenInteract(name);
  if (room === "office") return officeInteract(name);
  if (room === "flat" && phase === "training") return flatInteract(name);
  if (SALTGATE_ROOMS.includes(room)) return saltgateInteract(name);
  if (["concourse", "gates", "express"].includes(room)) return journeyInteract(name);
  // City rooms (Chapter 0): placeholders until each scene is written in
  if (name === "terminal") { termForm = null; ui.openTerminal(); return; }
  if (name === "kiosk") { say(hadCoffee ? NO_MORE_COFFEE : COFFEE); hadCoffee = true; return; }
  ui.openDialog({ name: "", message: `(${name}: coming in Chapter 0)` });
}

// A few lines one after another in the paper dialogue box, then done()
// Enter: next line   ·   ←: previous line
function say(lines, done) {
  let i = 0;
  const show = () => {
    const [name, message] = lines[i];
    ui.openDialog({ name, message, submitLabel: i < lines.length - 1 ? "Next [Enter]" : "OK [Enter]",
                    onSubmit: async () => { i++; if (i < lines.length) show(); else end(); } });
  };
  const onKey = (e) => {
    if (!ui.isOpen()) return end(false);          // closed with Esc
    if ((e.key === "ArrowLeft" || e.key === "h") && i > 0) { e.preventDefault(); i--; show(); }
  };
  const end = (close = true) => {
    window.removeEventListener("keydown", onKey);
    if (close) ui.close();
    done?.();
  };
  window.addEventListener("keydown", onKey);
  show();
}

// The opening:  cards P0–P1 (the world, the assignment)  ->  Central Station, playable: ticket, gate, train
//               ->  on the coast, cards P2–P4 (the crossing, the pier, the lantern)  ->  the lighthouse, dark until lit
// progress.phase: "intro" | "station" | "saltgate" | "crossing" | (introSeen) the island
const RIDE = [
  ["", "The train pulls out. Concrete, then more concrete. Then fields nobody works. Then nothing at all."],
  ["", "It stops at every town on the line, and some that aren't towns any more. The light goes. The rain starts."],
  ["", `It's dark when it reaches the sea. A sign on the platform, half its letters gone: ${TOWN.toUpperCase()}.`],
];
function arrive() {                                  // off the train: the night in Saltgate
  city.time = 19 * 60 + 41; city.chapter = "saltgate"; city.boarded = false;
  saveCity(); setPhase("saltgate"); window.goRoom("saltgate");
}
// The opening shift (after the opening cards, before the letter): Relay Hall 7, the day before the journey.
const TR_BRIEF = [
  ["Supervisor", "Lineman. Your floor. First night, so listen."],
  ["Supervisor", "Coveralls on, from the equipment locker. Not on my floor in that coat. And a torch."],
  ["Supervisor", "The night's folder is on rack 7's tag. Then your desk: office floor, desk forty-one."],
  ["Supervisor", "One ticket a day in your tray. Work it, note each line on the shift log, stamp it, go home."],
  ["Supervisor", "Bench machine's old stock tonight. A lighthouse relay image. Keeper account. Don't ask."],
  ["Elias", "Yes, supervisor."],
];
// The shift (drill.js) runs in the VM: a small command (shift) and the working files under /tmp, written through the
// hidden root shell (checker.js) when he first sits down. He works in the shell and fills in the shift log, a paper
// form in its own tab of the side panel: answer lines he writes in (Enter); action lines (make, copy, edit...) tick
// themselves when the game sees the change on the machine. One form + one installer drive every ticket (tickets.js),
// each a descriptor with its own flag names (t1_*, t2_* ...).
const shiftShown = {};                                    // per shift: has the `shift` command been auto-run yet
const shiftReady = {}, shiftInstalling = {};              // per shift: install state (keyed by S.key)
// Written in short pieces: the hidden shell is a serial line, and a long line loses characters on the way in.
const sq = (t) => `'${t.replace(/'/g, "'\\''")}'`;                 // a single-quoted shell string

function makeShiftForm(S) {
  const paper = document.createElement("div");
  paper.className = "rp-paper";
  const F = (k) => `${S.flag}_${k}`;                       // this ticket's flag names: t1_step / t2_step ...
  let shown = "", msg = "", checking = false, polling = false;
  const answers = () => (city.flags[F("ans")] ||= []);
  const step = () => city.flags[F("step")] || 0;
  const root = () => city.flags[F("root")];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const active = () => phase === "training" && city.flags[S.startFlag] && !city.flags[F("done")];
  const vmTest = (cmd) => checker.run(cmd, 3000).catch(() => false);
  // a line is done: the next opens; a finished part gets a word from the supervisor
  function advance(n, written) {
    answers()[n] = written; city.flags[F("step")] = n + 1; msg = ""; saveCity();
    checker.run(`echo ${n + 1} > ${S.STATE}/step`).catch(() => {});     // the shift command shows the next task
    render(true);
    const part = S.PARTS.findIndex((p) => p.at === n + 1) - 1;          // he just finished the part before this one
    if (part >= 0 && S.PART_DONE[part]) setTimeout(() => say(S.PART_DONE[part]), 400);
    setTimeout(() => {
      paper.querySelector("li.now")?.scrollIntoView({ block: "center", behavior: "smooth" });
      paper.querySelector(".rp-in")?.focus({ preventScroll: true });
    }, 50);
  }
  async function enter(input) {
    const n = step(), d = S.DRILL[n], raw = input.value;
    if (checking || !d || d.kind !== "answer" || !raw.trim()) return;
    checking = true;
    const ok = d.vm ? await vmTest(d.vm(raw)) : d.ok(raw);
    checking = false;
    if (!ok) { msg = S.hintOf(d, root()); render(true); const i = paper.querySelector(".rp-in"); i.value = raw; i.classList.add("bad"); i.focus(); return; }
    advance(n, raw.trim());
  }
  // action lines: look at the machine every second and a half
  setInterval(async () => {
    const n = step(), d = S.DRILL[n];
    if (polling || !active() || !shiftReady[S.key] || !d || d.kind !== "action") return;
    polling = true;
    const ok = await vmTest(d.vm);
    polling = false;
    if (ok && step() === n) advance(n, "done");
  }, 1500);
  function render(force = false) {
    const n = step(), key = `${active()}:${n}`;
    if (!force && key === shown) return;
    shown = key;
    const hadFocus = paper.contains(document.activeElement);
    const done = n >= S.TOTAL;
    let html =
      `<div class="rp-top"><span class="rp-brand">BRIGHTLINE</span><span>${esc(S.code)}</span></div>` +
      `<div class="rp-title">${esc(S.title)}</div>` +
      `<div class="rp-sub">${esc(S.sub)}</div>` +
      `<div class="rp-meta">${S.meta.map(([k, v]) => `<span>${esc(k)} <u class="rp-ink">${esc(v)}</u></span>`).join("")}</div>`;
    S.DRILL.forEach((d, i) => {
      const part = S.PARTS.findIndex((p) => p.at === i);
      if (part >= 0) html += (i ? `</ol>` : "") + `<div class="rp-part">${S.PARTS.length > 1 ? `Part ${part + 1} · ` : ""}${esc(S.PARTS[part].title)}</div><ol class="rp-qs" start="${i + 1}">`;
      const state = i < n ? "ok" : i === n ? "now" : "todo";
      const line = i < n ? `<span class="rp-ink">${esc(answers()[i] || "done")}</span>`
        : i === n && d.kind === "answer" ? `<input class="rp-in" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${esc(d.ph || "")}">`
        : i === n ? `<span class="rp-wait">Do it in the terminal. This line ticks itself.</span>` : "";
      html += `<li class="${state} ${d.kind}"><div class="rp-q">${esc(d.label)} <span class="rp-how">(${esc(d.how)})</span></div>` +
        `<div class="rp-line">${line}</div>` +
        (i === n ? `<div class="rp-ask">${esc(S.askOf(d, root())).replace(/`([^`]+)`/g, "<code>$1</code>")}</div>` : "") +
        (i === n && msg ? `<div class="rp-note">${esc(msg)}</div>` : "") + `</li>`;
    });
    html += `</ol><div class="rp-foot">${done ? "" : `<p class="rp-help">Work in the terminal. Write answers on their line and press Enter.</p>`}` +
      `<div class="rp-sign"><span>Signature</span><u>${done ? `<span class="rp-ink">Elias</span>` : ""}</u></div>` +
      `<div class="rp-sign"><span>Supervisor</span><u></u></div></div>` +
      (done ? `<div class="rp-stamp">COMPLETE<small>${S.TOTAL} / ${S.TOTAL}</small></div>` : "") +
      `<div class="rp-fine">Do not read what passes through. Always on.</div>`;
    paper.innerHTML = html;
    const input = paper.querySelector(".rp-in");
    if (input) {
      input.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") { e.preventDefault(); enter(input); }
        else if (e.key === "Escape") { e.preventDefault(); input.blur(); }
      });
      input.addEventListener("input", () => input.classList.remove("bad"));
      if (hadFocus) input.focus({ preventScroll: true });
    }
  }
  setInterval(() => render(), 300);
  return { el: paper, active, render, S };
}
const ticketForms = TICKETS.map(makeShiftForm);               // one shift log per ticket (one ticket a day)
const activeForm = () => ticketForms.find((f) => f.active()) || null;

// The same files, much faster: all of them in one small shell script (each file a heredoc), gzipped, sent as
// base64 a piece at a time, then unpacked and run in one go. Far fewer round trips through the hidden shell (each
// one is slow on a phone, where the machine runs slower). Falls back to plain base64 without CompressionStream.
const HEREDOC = "__QH_EOF__";
const b64 = (bytes) => { let t = ""; for (let i = 0; i < bytes.length; i += 0x8000) t += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(t); };
async function packCmds(files, tmp = "/tmp/.qh") {
  const script = Object.entries(files).map(([path, text]) => text === "" ? `: > ${path}`
    : `cat > ${path} <<'${HEREDOC}'\n${text.replace(/\n$/, "")}\n${HEREDOC}`).join("\n") + "\n";
  let data, unz = "";
  try {
    const gz = await new Response(new Blob([script]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    data = b64(new Uint8Array(gz)); unz = " | gunzip";
  } catch { data = b64(new TextEncoder().encode(script)); }
  const cmds = [`: > ${tmp}.b64`];
  for (let i = 0; i < data.length; i += 150) cmds.push(`printf '%s' '${data.slice(i, i + 150)}' >> ${tmp}.b64`);
  cmds.push(`base64 -d ${tmp}.b64${unz} > ${tmp}.sh && sh ${tmp}.sh; r=$?; rm -f ${tmp}.b64 ${tmp}.sh; [ $r -eq 0 ]`);
  return cmds;
}
// progress(done, total) is called as the pieces go in (for the loading bar on the terminal)
async function installShift(S, progress = () => {}) {
  if (shiftReady[S.key]) { progress(1, 1); return true; }
  if (shiftInstalling[S.key]) return shiftInstalling[S.key];
  // every command first, so the bar knows how many there are
  const dirs = new Set([S.DIR, S.STATE, "/usr/local/bin"]);
  for (const path of [...Object.keys(S.FILES), `${S.STATE}/q`]) dirs.add(path.slice(0, path.lastIndexOf("/")));
  const cmds = [`rm -rf ${S.DIR}; mkdir -p ${[...dirs].join(" ")}`];
  // his account owns the working files (so he can chmod, edit, delete them); relay's check.sh starts without its x
  cmds.push(`chmod 755 /usr/local/bin/${S.CMD}; chmod -R a+rwX ${S.DIR}; [ -f ${S.DIR}/check.sh ] && chmod 644 ${S.DIR}/check.sh; true`);
  cmds.push(`u=$(ls /home | head -n 1); [ -n "$u" ] && chown -R "$u" ${S.DIR}; true`);
  cmds.push(...S.SETUP);
  cmds.push(...S.DRILL.slice(0, city.flags[`${S.flag}_step`] || 0).map((d) => d.redo).filter(Boolean));   // what he'd already done
  cmds.push(`echo ${city.flags[`${S.flag}_step`] || 0} > ${S.STATE}/step; chmod 644 ${S.STATE}/q ${S.STATE}/step`);
  cmds.push(`[ -x /usr/local/bin/${S.CMD} ] && [ -s ${S.STATE}/q ]`);
  shiftInstalling[S.key] = (async () => {
    // the machine is up?
    if (!(await checker.run("true", 6000))) return false;
    // a shift that needs root (relay line 10): sudo there, or su (with a known root password) instead
    let root = "";
    if (S.ROOT_PW != null) {
      root = (await checker.run("command -v sudo >/dev/null", 6000)) ? "sudo" : "su";
      city.flags[`${S.flag}_root`] = root; saveCity();
    }
    const files = { ...S.FILES, [`${S.STATE}/q`]: S.questions(root) };
    cmds.splice(1, 0, ...(await packCmds(files)));
    if (root === "sudo")
      cmds.push(`u=$(ls /home | head -n 1); [ -n "$u" ] && echo "$u ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/drill && chmod 440 /etc/sudoers.d/drill; true`);
    else if (root === "su")
      cmds.push(`echo 'root:${S.ROOT_PW}' | chpasswd`);
    for (let k = 0; k < cmds.length; k++) {
      if (!(await checker.run(cmds[k], 6000))) return false;
      progress(k + 1, cmds.length);
    }
    return (shiftReady[S.key] = true);
  })();
  const ok = await shiftInstalling[S.key];
  shiftInstalling[S.key] = null;
  return ok;
}
// a loading bar over the terminal while the bench machine gets the shift files (and while it's still booting)
const termLoad = (() => {
  const box = document.createElement("div");
  box.id = "tload";
  box.innerHTML = `<div class="tl-t">Connecting to the bench machine</div><div class="tl-bar"><div></div></div><div class="tl-s"></div>`;
  document.querySelector("#terminal-panel .crt-screen").appendChild(box);
  const bar = box.querySelector(".tl-bar div"), sub = box.querySelector(".tl-s");
  return {
    show(text = "Connecting to the bench machine") { box.querySelector(".tl-t").textContent = text; box.classList.add("on"); this.set(0, ""); },
    set(f, s) { bar.style.width = `${Math.round(f * 100)}%`; sub.textContent = s ?? `${Math.round(f * 100)}%`; },
    hide() { box.classList.remove("on"); },
  };
})();
// the paper whose current line the phone's split terminal shows under it (touch.js): the shift log or the case
let termForm = null;
window.qhTermForm = () => termForm;
async function openShiftTerminal(S) {
  if (BUILD || shiftReady[S.key]) {
    termForm = activeForm()?.el || null;
    ui.openTerminal();
    if (activeForm()) showTab("report");                        // the shift log beside the terminal
    termLoad.hide();
    if (!BUILD && !shiftShown[S.key]) { shiftShown[S.key] = true; emulator.serial0_send(`clear; ${S.CMD}\n`); }
    return;
  }
  emulator.boot();                                              // the first [I]: the machine starts
  if (waiting) return;                                          // already on its way
  let prog = 0;
  waiting = { name: "The bench machine", prog: () => (prog > 0 ? 0.3 + 0.7 * prog : 0.3 * restoreProg), ready: () => !!shiftReady[S.key] };
  for (let attempt = 0; attempt < 60 && !shiftReady[S.key]; attempt++) {
    if (await installShift(S, (d, t) => (prog = d / t))) break;
    await new Promise((r) => setTimeout(r, 2500));               // still starting: try again
  }
}
// Don't wait for him to sit down: as soon as he's in a room whose terminal needs files (and the machine is up),
// they go on in the background. By the time he's read the note, or walked to the bench, it's usually done, and the
// terminal opens straight away. (The loading bar only shows if he gets there first.)
setInterval(() => {
  if (BUILD || !emulator.booted) return;                    // not before he's booted her up himself
  const r = room()?.roomKey;
  if (["saltgate", "crossing", "island"].includes(phase) && !ch1Ready && !ch1Installing) installCh1();
  TICKETS.forEach((S, i) => {
    if (ticketForms[i].active() && !shiftReady[S.key] && !shiftInstalling[S.key]) installShift(S);
  });
}, 3000);
// --- Chapter 1: the case file -----------------------------------------------------------------------------------
// Case 7-L/0312 opens when he reads Ines's note on the table, and stays in the Report tab (the shift log's paper
// form, now the island's). One line per finding (puzzles/chapter1.json): the current line asks (an answer he writes
// in, or a change on the machine the game sees for itself); a confirmed line shows the finding, not the answer.
// progress.step counts the lines done. Ines's files go onto Mabel when he first sits at the desk (case1.js).
const caseOpen = () => !!(progress.introSeen && city.flags.case1);
let ch1Ready = false, ch1Installing = null;
let ch1Prog = 0;                                         // how far the background install has got (0..1)
async function installCh1(bar = () => {}) {
  if (ch1Ready) { bar(1, 1); return true; }
  if (ch1Installing) return ch1Installing;
  ch1Installing = (async () => {
    if (!(await checker.run("true", 6000))) return false;              // still booting
    // the files go over in pieces; then the setup script runs in the background (on a phone the emulated machine is
    // slow, and a script that outlives one command's timeout was being started again and again: "loading forever").
    // We look every second for the file it leaves when it's done.
    const DONE = "/tmp/.ch1.done";
    const cmds = [`rm -rf ${CH1_DIR} ${DONE}; mkdir -p ${CH1_DIR}`, ...(await packCmds({ [`${CH1_DIR}/setup.sh`]: CH1_SETUP })),
      `(sh ${CH1_DIR}/setup.sh ${progress.step || 0} > /tmp/.ch1.log 2>&1; echo $? > ${DONE}; rm -rf ${CH1_DIR}) &`];
    const steps = cmds.length + 1;
    for (let k = 0; k < cmds.length; k++) {
      if (!(await checker.run(cmds[k], 15000))) return false;
      ch1Prog = (k + 1) / steps;
      bar(k + 1, steps);
    }
    for (let waited = 0; ; waited++) {
      if (await checker.run(`[ -f ${DONE} ]`, 15000)) break;
      if (waited > 180) return false;                                  // three minutes: give up, try again later
      await new Promise((r) => setTimeout(r, 1000));
    }
    if (!(await checker.run(`[ "$(cat ${DONE})" = 0 ]`, 15000))) return false;
    ch1Prog = 1; bar(steps, steps);
    ch1Ready = true;
    return true;
  })();
  const ok = await ch1Installing;
  ch1Installing = null;
  return ok;
}
// [I] at a terminal before its machine is ready: no terminal, only the floating sign (who's waking, how far).
// When it's ready the sign turns green and says to press [I] again.
let waiting = null;                                     // { name, prog(), ready() } while he waits for a machine
async function openCaseTerminal() {
  if (BUILD || ch1Ready) {
    termForm = caseOpen() ? caseForm.el : null;
    ui.openTerminal();
    if (caseOpen()) showTab("report");                            // the case beside the terminal
    termLoad.hide();
    return;
  }
  emulator.boot();                                                // Elias boots her up
  waiting = { name: "Mabel", prog: () => (ch1Prog > 0 ? 0.3 + 0.7 * ch1Prog : 0.3 * restoreProg), ready: () => ch1Ready };
  if (!ch1Installing) installCh1();
}
// Mabel waking up: a small floating sign at the top of the screen, over the game or the terminal, never in the way.
// An amber dot that pulses, the words, a thin bar; when she's ready it turns green for a moment and goes.
let restoreProg = 0;                                     // her saved machine arriving (0..1), when booted
emulator.add_listener("download-progress", (e) => {
  if (/state/.test(e.file_name || "")) restoreProg = e.lengthComputable && e.total ? e.loaded / e.total : Math.min(0.95, restoreProg + 0.01);
});
const mabelSign = (() => {
  const el = document.createElement("div");
  el.id = "mabelsign";
  el.innerHTML = `<i></i><span></span><b><u></u></b>`;
  document.body.appendChild(el);
  const txt = el.querySelector("span"), bar = el.querySelector("u");
  let hideAt = 0;
  setInterval(() => {
    if (document.body.classList.contains("booting")) return;    // the loading screen says it all
    if (waiting && !waiting.ready()) {
      const f = Math.max(0, Math.min(1, waiting.prog()));
      el.className = "on";
      txt.textContent = `${waiting.name} is waking up · ${Math.round(f * 100)}%`;
      bar.style.width = `${Math.round(f * 100)}%`;
    } else if (waiting) {
      el.className = "on ready"; bar.style.width = "100%";
      txt.textContent = `${waiting.name} is ready · ${MOBILE ? "tap I" : "press I"}`;
      waiting = null; hideAt = Date.now() + 3500;
    } else if (hideAt && (Date.now() > hideAt || !document.getElementById("terminal-panel").classList.contains("hidden"))) {
      el.className = ""; hideAt = 0;                            // gone after a while, or as soon as he opens the terminal
    }
  }, 300);
  return el;
})();
const INES_NOTE = "To the next keeper,\n\nMabel isn't broken. She's being used.\n\nI've reported it. They'll send someone. " +
  "Everything I found is where a keeper would look first: home.\n\nBe kind to her. Be careful.";   // (the sheet signs it: — I.)
function readInesNote() {
  if (caseOpen()) return say([["", "Her note. \"Be kind to her. Be careful.\""]]);
  ui.noteText(INES_NOTE, () => say([
    ["", "He knew the handwriting before he'd read a word."],
    ["Tobias", "You know her handwriting, Lineman?"],
    ["Elias", "We trained together. A long time ago."],
    ["Elias", "Home. The keeper's home folder, then."],
    ["", "His phone buzzed once. The form from yesterday's shift, with a new heading: INCIDENT CASE 7-L/0312. FINDINGS: —"],
    ["Tobias", "Do you have to write all of it down?"],
    ["Elias", "Only what's true."],
  ], () => {
    city.flags.case1 = true; saveCity(); checkNoted();
    caseForm.render(true); showTab("report");
    room().toast("Case 7-L/0312: the Report tab. Mabel's terminal: the desk.");
  }));
}
const loadingUp = () => document.body.classList.contains("booting");   // the loading screen is still up
const caseForm = (() => {
  const paper = document.createElement("div");
  paper.className = "rp-paper rp-case";
  let shown = "", msg = "", checking = false, polling = false, busy = false, nearShown = -1;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const code = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
  const step = () => progress.step || 0;
  const N = chapter1.length;
  const nextHint = () => { const p = chapter1[step()]; return p ? p.hints[Math.min(hintLevel++, p.hints.length - 1)] : ""; };
  const focusLine = () => setTimeout(() => {
    paper.querySelector("li.now")?.scrollIntoView({ block: "center", behavior: "smooth" });
    paper.querySelector(".rp-in")?.focus({ preventScroll: true });
  }, 50);
  // a line confirmed: the finding goes on the case, the scene plays, then the next line's lead-in
  function confirmed(n) {
    const p = chapter1[n], next = chapter1[n + 1];
    progress.step = n + 1; hintLevel = 0; msg = ""; busy = true;
    saveProgress(); checkNoted(); render(true);
    say([["", p.solved], ...(p.after || [])], () => {
      if (!next) return chapterEnd();
      const go = () => { busy = false; render(true); focusLine(); };
      next.before ? say(next.before, go) : go();
    });
  }
  async function enter(input) {
    const n = step(), p = chapter1[n], raw = input.value;
    if (busy || checking || !p || p.type !== "answer" || !raw.trim()) return;
    checking = true;
    const ok = await check(p, raw);
    checking = false;
    if (!ok) { msg = nextHint(); render(true); const i = paper.querySelector(".rp-in"); i.value = raw; i.classList.add("bad"); i.focus(); return; }
    confirmed(n);
  }
  // a change on the machine (1.7): look every second and a half while the case is open on the island
  setInterval(async () => {
    const n = step(), p = chapter1[n];
    if (polling || busy || !caseOpen() || !ch1Ready || !p || p.type !== "state") return;
    if (MOBILE && !emulator.is_running()) return;                       // she's napping (phone): nothing can have changed
    polling = true;
    const ok = await checker.run(p.check, 3000).catch(() => false);
    if (!ok && p.near && nearShown !== n && (await checker.run(p.near, 3000).catch(() => false))) {
      nearShown = n; msg = p.nearHint; render(true);                // copied, but without its dates
    }
    polling = false;
    if (ok && step() === n) confirmed(n);
  }, 1500);
  // Chapter 1's last scene: the Ministry asks; he sends what he has
  function chapterEnd() {
    say([["", "He sat with Mabel a while, listening to her fans."],
         ["", "His phone, on the desk: BRIGHTLINE · 7-L/0312: STATUS?"],
         ["", "He looked at the case. A page of findings, and a question."]], () => {
      city.flags.case1_sent = true; saveCity(); render(true);
      room().toast("Sent: Case 7-L/0312, Findings — Chapter 1");
      say([["", "RECEIVED. CONTINUE. ALWAYS ON."],
           ["Elias", "Don't worry. Nobody's replacing you tonight."],
           ["Tobias", "Lineman? Whoever it is... what happens to them? When you find them?"],
           ["Elias", "Get some sleep, Tobias."],
           ["", "Mabel's amber light flickered once."]], () => {
        busy = false;
        const [a, b] = CHAPTER_END;
        ui.noteText(a, () => ui.noteText(b, () => {}));
      });
    });
  }
  function render(force = false) {
    const n = step(), key = `${caseOpen()}:${n}:${busy}:${!!city.flags.case1_sent}`;
    if (!force && key === shown) return;
    shown = key;
    const hadFocus = paper.contains(document.activeElement);
    const done = n >= N, sent = !!city.flags.case1_sent;
    let html =
      `<div class="rp-top"><span class="rp-brand">BRIGHTLINE</span><span>CASE 7-L/0312</span></div>` +
      `<div class="rp-title">Incident Case 7-L/0312</div>` +
      `<div class="rp-sub">Relay MABEL · Department 7-L, Lantern Isle</div>` +
      `<div class="rp-meta"><span>Reported by <u class="rp-ink">Ines, departing keeper</u></span>` +
      `<span>Investigator <u class="rp-ink">Elias, lineman II</u></span></div>` +
      `<div class="rp-ask">Order: identify the person responsible. Report.</div>` +
      `<div class="rp-part">Findings — Chapter 1 · the lighthouse</div><ol class="rp-qs">`;
    chapter1.forEach((p, i) => {
      const state = i < n ? "ok" : i === n ? "now" : "todo";
      const now = i === n && !busy;
      const line = i < n ? `<span class="rp-ink">${esc(p.found)}</span>`
        : now && p.type === "answer" ? `<input class="rp-in" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${esc(p.ph || "")}"><span class="rp-wait">Answers open after loading</span>`
        : now ? `<span class="rp-wait">Do it in the terminal. This line fills itself.</span>`
        : `<span class="rp-wait">— not yet established —</span>`;
      html += `<li class="${state} ${p.type === "answer" ? "answer" : "action"}"><div class="rp-q">${esc(p.label)} <span class="rp-how">(${esc(p.how)})</span></div>` +
        `<div class="rp-line">${line}</div>` +
        (now ? `<div class="rp-ask"><i>${code(p.story)}</i><br>${code(p.request)}</div>` : "") +
        (now && msg ? `<div class="rp-note">${esc(msg)}</div>` : "") +
        (now ? `<button class="rp-hintbtn" type="button">Hint</button>` : "") + `</li>`;
    });
    html += `</ol>`;
    if (done) html += `<div class="rp-part">Open question</div>` +
      `<div class="rp-line"><span class="rp-ink">The weather station has been empty for years. Who logs in from it?</span></div>`;
    html += `<div class="rp-foot">${done ? "" : `<p class="rp-help">Work at Mabel's terminal (the desk). Write findings on their line and press Enter.</p>`}` +
      `<div class="rp-sign"><span>Investigator</span><u>${done ? `<span class="rp-ink">Elias</span>` : ""}</u></div>` +
      `<div class="rp-sign"><span>Sent</span><u>${sent ? `<span class="rp-ink">Chapter 1 · received</span>` : ""}</u></div></div>` +
      (sent ? `<div class="rp-stamp">SENT<small>Chapter 1</small></div>` : "") +
      `<div class="rp-fine">Report what is true. Always on.</div>`;
    paper.innerHTML = html;
    const input = paper.querySelector(".rp-in");
    if (input) {
      input.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") { e.preventDefault(); if (!loadingUp()) enter(input); }   // answers wait for the loading
        else if (e.key === "Escape") { e.preventDefault(); input.blur(); }
      });
      input.addEventListener("input", () => input.classList.remove("bad"));
      if (hadFocus && !loadingUp()) input.focus({ preventScroll: true });
    }
    paper.querySelector(".rp-hintbtn")?.addEventListener("click", () => {
      const v = paper.querySelector(".rp-in")?.value || "";
      msg = nextHint(); render(true);
      const i = paper.querySelector(".rp-in"); if (i) { i.value = v; i.focus({ preventScroll: true }); }
    });
  }
  setInterval(() => render(), 300);
  return { el: paper, render };
})();
function startTraining() {
  inPrologue = false; setPhase("training");
  city.chapter = "training"; city.time = 17 * 60 + 20; saveCity();
  window.goRoom("training");
}
// --- The city act: a working day (tickets.js) ---------------------------------------------------------------------
// One ticket a day, worked at his desk on the office floor. He reads it (the slip in his tray), works it at his
// terminal (the shift log fills in), stamps it, goes home (the coat rack), sleeps: the next day brings the next one.
// Day 1 begins with the orientation in the hall (supervisor, locker, rack 7's tag); day 2 he walks to work the long
// way (street, station, train, bus, gate hall); from day 3 the flat's door has a shortcut. After the last ticket:
// the envelope, the letter at home that night, the journey.
const today = () => city.flags.day || 1;
const todaysTicket = () => ticketOfDay(today());
const ticketStep = (t) => city.flags[`${t.flag}_step`] || 0;
const stamped = (t) => !!city.flags[`${t.flag}_done`];
const dayOver = () => { const t = todaysTicket(); return !t || stamped(t); };
const HALE = [
  [["Hale", "Rack 7's tag. Then your tray. I don't do this twice."]],
  [["Hale", "Owners and dates. The auditor checks the dates."]],
  [["Hale", "Count what it says. Don't count what it means."]],
  [["Hale", "Voss again? Leave his coffee. Fix his mess."]],
  [["Hale", "Lists. The bakery's next, they say. More lists."]],
];
function officeInteract(name) {
  const f = city.flags, t = todaysTicket();
  if (name === "desk") {
    if (!t) return say([["", "His desk. An empty tray."]]);
    if (stamped(t)) return say([["", "The tray's empty. Tomorrow's ticket comes tomorrow."]]);
    if (!f[t.startFlag]) return say([["", `TICKET ${t.id} · ${t.title.toUpperCase()}`], ...t.brief], () => {
      f[t.startFlag] = true; saveCity(); openShiftTerminal(t);
    });
    if (ticketStep(t) >= t.TOTAL) return stampTicket(t);
    return openShiftTerminal(t);
  }
  if (name === "supervisor") {
    if (dayOver()) return say([["Supervisor", "Go home, lineman. Same time tomorrow."]]);
    if (t && ticketStep(t) >= t.TOTAL) return say([["Supervisor", "Stamp it at your desk. Then go home."]]);
    return say([["Supervisor", f[t?.startFlag] ? "Your ticket, lineman." : "Your tray, lineman. Desk forty-one."]]);
  }
  if (name === "hale") return say(HALE[Math.min(HALE.length, today()) - 1]);
  if (name === "home") return goHome();
}
function stampTicket(t) {
  say([["", `He stamps it: ${t.id} · DONE. Into the out tray.`], ...t.end], () => {
    const f = city.flags;
    f[`${t.flag}_done`] = true; f.dayDone = t.day;
    if (t.day === 1) {                                     // the torch and the coveralls go back on their hook
      city.take("torch", city.inv.torch || 1); city.torchOn = false; city.sel = -1;
      if (city.has("coveralls")) city.take("coveralls", city.inv.coveralls);
    }
    saveCity(); room().refreshHotbar?.();
    room().toast(t.day >= LAST_DAY ? "An envelope in his pocket. Home: the coat rack." : "Done for the day. Home: the coat rack by the door.");
  });
}
function goHome() {
  if (!dayOver()) return say([["Supervisor", "Not with an open ticket, lineman."]]);
  say([["", "The gate. The bus. The train, the rain on the window all the way."]], () => {
    city.time = Math.max(city.time, 18 * 60) + 50; saveCity(); window.goRoom("flat");
  });
}
// his flat: the bed ends the day (once the ticket's stamped); from day 3 the door has a shortcut to work
function flatInteract(name) {
  const f = city.flags, d = today();
  if (name === "bed") {
    if (!dayOver()) return say([["", "Not now. There's a ticket in his tray."]]);
    if (d >= LAST_DAY) {                                   // the envelope: the letter, that night
      return say([["", "He sits on the bed with the envelope. Brightline. His name, typed."]], () => {
        f.letter = true; saveCity();
        checker.run(`rm -rf ${TICKETS.map((t) => `${t.DIR} ${t.STATE}`).join(" ")} /usr/local/bin/${TICKETS[0].CMD} /etc/sudoers.d/drill`).catch(() => {});
        theLetter();
      });
    }
    return say([["", "The rain on the window. He sleeps."]], () => {
      f.day = d + 1; city.time = 6 * 60 + 50; saveCity();
      window.goRoom("flat");
      setTimeout(() => room().toast(`Day ${d + 1}. 06:50. There'll be a ticket in his tray.`), 700);
    });
  }
  if (name === "work") {
    if (dayOver()) return say([["", "Done for today. Bed."]]);
    if (d <= 2) return say([["", "The first time, he walks it: out the door, the station, the train."]]);
    return say([["", "The 07:52. The bus. The gate."]], () => { city.time = 8 * 60 + 40; saveCity(); window.goRoom("gatehall"); });
  }
  if (name === "wardrobe") return say([["", "His other coat. Brightline grey, like everyone's."]]);
  if (name === "table") return say([["", d === 1 ? "A cup. A chair." : `Day ${d}. A cup. A chair. The same view of the rain.`]]);
}
// the letter (P1): he reads it at home that night; then the station, the next morning
function theLetter() {
  inPrologue = true;
  playPrologue(() => {
    inPrologue = false;
    city.chapter = "station"; city.time = 6 * 60 + 52; saveCity();
    setPhase("station"); window.goRoom("concourse");
  }, { from: "P1", until: "P2" });
}
function trainingInteract(name) {
  const f = city.flags, toast = (t) => room().toast(t);
  if (name === "supervisor") {
    if (!f.tr_brief) return say(TR_BRIEF, () => { f.tr_brief = true; saveCity(); });
    if (f.tr_tag) return say([["Supervisor", "Your desk, lineman. Office floor, through the door on the left. Desk forty-one. Your ticket's in the tray."]]);
    if (f.tr_torch && city.worn.body !== "coveralls") return say([["Supervisor", "Coveralls, lineman. On. Not in your hand."]]);
    return say([["Supervisor", f.tr_tag ? "The console, lineman." : f.tr_torch ? "Rack 7. The tag." : "The locker. Coveralls, a torch."]]);
  }
  if (name === "locker") {
    if (!f.tr_brief) return say([["Supervisor", "Over here first, lineman."]]);
    if (f.tr_torch) return say([["", city.worn.body === "coveralls" ? "Spare fuses. A tin of nothing." : "His coveralls are in the bag. They go on, not in."]]);
    city.add("coveralls"); city.add("torch"); f.tr_torch = true; saveCity(); room().refreshHotbar();
    return say([["", "Navy coveralls on a hook, his number on the chest. A Brightline torch, still in its strap."],
      ["", MOBILE ? "Coveralls: open the bag (E), tap them, Wear. The torch is on your bar: tap to hold it, double-tap to switch it on."
                  : "Coveralls: open the bag [E], pick them, Wear (or select them and press [F]). The torch: its number [1]–[9] holds it; [F] switches it on."]]);
  }
  if (name === "rack") {
    if (f.tr_tag) return say([["", "RACK 7 · SHIFT FILES: /tmp/drill"]]);
    if (city.held() === "torch" && city.torchOn) {
      f.tr_tag = true; saveCity();
      return say([["", "In the torch light, the tag: RACK 7 · SHIFT FILES: /tmp/drill"]]);
    }
    if (city.held() === "torch") return say([["", MOBILE ? "Switch it on: double-tap the torch." : "Switch it on: [F]."]]);
    return say([["", "Rack 7. The tag is in the dark between the racks. Too dark to read."]]);
  }
  if (name === "console") {
    if (!f.tr_brief) return say([["Supervisor", "Not yet, lineman."]]);
    if (city.worn.body !== "coveralls") return say([["Supervisor", "Not in that coat, lineman. Coveralls."]]);
    return say([["Supervisor", "That's the night crew's console. Your desk is on the office floor."]]);
  }
}
// Lunch: the coffee queue (no shell). A breather, and the regular (Voss) the player will miss in Story 2.
function canteenInteract(name) {
  const f = city.flags;
  if (name === "counter") {                                 // the lunch counter: a real shop (coffees, a sandwich, cigarettes)
    return openShop((bought) => { if (bought.length && !f.coffee) { f.coffee = true; saveCity(); } }, { title: "CANTEEN", menu: CANTEEN });
  }
  if (name === "voss") {
    return say([["Voss", "Oat, no sugar. Beat the queue for once."],
      ["Voss", "Manifest desk after this? Rather you than me."],
      ["", "Voss. Same table, same lunch, every day. You could set a clock by him."]]);
  }
}
let phase = progress.introSeen ? "island" : (progress.phase || "intro");
let inPrologue = phase === "intro" || phase === "crossing";
const setPhase = (p) => { phase = progress.phase = p; saveProgress(); };

function crossing() {
  setPhase("crossing"); inPrologue = true;
  playPrologue(() => { inPrologue = false; holdLantern(); saveCity(); window.goRoom("lighthouse"); }, { from: "P2" });
}

const game = startGame({
  ui, onInteract, activity,
  dark: !progress.introSeen,                                  // the lighthouse is dark until he lights the lantern
  paused: () => inPrologue || paperOpen() || fieldNotesOpen(),
  onLit: () => { progress.introSeen = true; setPhase("island"); say(LANTERN_LIT); },
  room: phase === "training" ? (progress.room || "training")
      : phase === "island" ? (progress.room || "lighthouse")
      : phase === "saltgate" ? (progress.room || "saltgate")
      : (progress.room && phase === "station" ? progress.room : "concourse"),
  onRoomChange: (room) => { progress.room = room; saveCity(); },
  onCheck: cardCheck,
  onGate: gateCheck,
  onArrive: () => say(RIDE, arrive),
  onTrigger, canExit, onCaught,
  onWatch: officerNotice,
  onEnter: (room, scene) => {
    if (phase === "training" && room === "gatehall" && city.time < 8 * 60 + 30) { city.time = 8 * 60 + 35; saveCity(); }   // the walk takes the morning
    ambience(AMBIENCE[room] || null, room in INDOORS ? { level: INDOORS[room], muffle: true } : {});
    music(room in MUSIC ? MUSIC[room] : THEME);
    if (room === "inn_room" && !city.flags.found3) {             // found it: the first time the key goes in door 3
      city.flags.found3 = true; saveCity();
      scene.time.delayedCall(450, () => scene.toast("3. The key turns on the second try."));   // once the room is up
    }
    noteWomanApproach(scene);
    scatter(AMBIENCE[room] === "rain" ? "thunder" : null, 30, 80, VOL.thunder * (INDOORS[room] ?? 1));   // thunder now and then (fainter indoors)
  },
  onStep: () => footstep(),
  onUse: useHeld,
});

// Phone test: open the game with ?term to skip the story and get a button that opens Mabel's terminal.
// (A button, because a phone only shows its keyboard after a real tap.)
const VM_TEST = new URLSearchParams(location.search).has("term");
if (VM_TEST) {
  const b = document.createElement("button");
  b.id = "vmtest"; b.textContent = "Open terminal (VM test)";
  b.onclick = () => { b.remove(); termForm = null; ui.openTerminal(); };
  document.body.appendChild(b);
}
if (VM_TEST) {} else if (phase === "intro") playPrologue(startTraining, { until: "P1" });
if (!VM_TEST && phase === "training" && city.flags.letter) theLetter();   // reloaded during the letter
if (phase === "crossing") playPrologue(() => { inPrologue = false; holdLantern(); saveCity(); window.goRoom("lighthouse"); }, { from: "P2" });

// E: the bag / inventory (anywhere he's free to move)
window.addEventListener("keydown", (e) => {
  if ((e.key === "e" || e.key === "E") && !inPrologue && !ui.isOpen() && !panelOpen() && !paperOpen() && !fieldNotesOpen()) { e.preventDefault(); openBag(); }
});

// Debug helpers for the DevTools console
window.check = async (id, answer) => {
  const p = chapter1.find((q) => q.id === id);
  return p ? ((await check(p, answer)) ? "PASS" : "FAIL") : "no such puzzle";
};
window.hint = (id, level = 0) => chapter1.find((q) => q.id === id)?.hints[level];
window.resetProgress = () => { localStorage.removeItem(SAVE_KEY); location.reload(); };

// --- testing: jump("name") puts you at any point of the story (it rewrites the save and reloads) -------
// jump() with no name lists them.
const T = (h, m) => h * 60 + m;
// the whole Saltgate night happened (for the island presets: his field notes and work orders show it)
const NIGHT_DONE = { note: true, room: true, called: true, met: true, checkin: true, oldman: true, fisher: true, woke: true, saw: true, slept: true };
const OVR = { head: null, body: "coveralls", feet: null };   // jumps into the shift: coveralls already on
const JOURNEY = (time, inv, extra = {}) => ({ time, money: 40, inv: { ...inv }, ...extra });
// the city act's flags with tickets 1..n done (orientation included)
const DAYS = (n) => Object.assign({ tr_brief: true, tr_torch: true, tr_tag: true, dayDone: n },
  ...TICKETS.filter((t) => t.day <= n).map((t) => ({ [t.startFlag]: true, [`${t.flag}_step`]: t.TOTAL, [`${t.flag}_done`]: true })));
const JUMPS = {
  title:      ["The title card, a brand-new game", null],
  opening:    ["The opening cards (title, cold open, Lantern Isle), then the opening shift", { phase: "intro", room: "concourse" }],
  training:   ["Relay Hall 7: Elias's shift, from the start", { phase: "training", room: "training",
                city: JOURNEY(T(17, 20), {}, { chapter: "training", flags: {} }) }],
  drill:      ["Day 1 at his desk (orientation done): ticket RH7-0101", { phase: "training", room: "office",
                city: JOURNEY(T(17, 50), { torch: 1, coveralls: 1 }, { chapter: "training", worn: OVR, flags: { tr_brief: true, tr_torch: true, tr_tag: true, day: 1 } }) }],
  day2walk:   ["Day 2, 06:50 in his flat: the walk to work (street, station, train, bus, gates)", { phase: "training", room: "flat",
                city: JOURNEY(T(6, 50), {}, { chapter: "training", flags: { ...DAYS(1), day: 2 } }) }],
  day2:       ["Day 2 at his desk: ticket RH7-0102 (filing)", { phase: "training", room: "office",
                city: JOURNEY(T(9, 0), {}, { chapter: "training", flags: { ...DAYS(1), day: 2 } }) }],
  day3:       ["Day 3, 06:50 in his flat (the shortcut to work)", { phase: "training", room: "flat",
                city: JOURNEY(T(6, 50), {}, { chapter: "training", flags: { ...DAYS(2), day: 3 } }) }],
  day4:       ["Day 4 at his desk: ticket RH7-0104 (the locked cabinet)", { phase: "training", room: "office",
                city: JOURNEY(T(9, 0), {}, { chapter: "training", flags: { ...DAYS(3), day: 4 } }) }],
  day5:       ["Day 5 at his desk: ticket RH7-0105 (the manifest desk)", { phase: "training", room: "office",
                city: JOURNEY(T(9, 0), {}, { chapter: "training", flags: { ...DAYS(4), day: 5 } }) }],
  lunch:      ["The canteen on day 2", { phase: "training", room: "canteen",
                city: JOURNEY(T(12, 30), {}, { chapter: "training", flags: { ...DAYS(1), day: 2 } }) }],
  letter:     ["Day 5 done, home: the bed opens the letter", { phase: "training", room: "flat",
                city: JOURNEY(T(19, 40), {}, { chapter: "training", flags: { ...DAYS(5), day: 5, dayDone: 5 } }) }],
  station:    ["Central Station concourse, 06:52, ₡40, no ticket", { phase: "station", room: "concourse", city: JOURNEY(T(6, 52), {}) }],
  rich:       ["The concourse with ₡500, to try the shop and the bag", { phase: "station", room: "concourse", city: JOURNEY(T(6, 52), {}, { money: 500 }) }],
  gates:      ["The gate hall at 07:09 with a Saltgate ticket (Gate 2 opens at 07:10)", { phase: "station", room: "gates",
                city: JOURNEY(T(7, 9), { ticket: 1 }, { ticket: "Saltgate", money: 18 }) }],
  wronggate:  ["The gate hall at 07:16: Gates 1 and 2 both boarding (try the wrong one)", { phase: "station", room: "gates",
                city: JOURNEY(T(7, 16), { ticket: 1 }, { ticket: "Saltgate", money: 18 }) }],
  train:      ["On the train; it arrives at Saltgate after ~9 s", { phase: "station", room: "express", city: JOURNEY(T(7, 22), {}, { money: 18, boarded: true }) }],
  saltgate:   ["Saltgate station, 19:41, rain (umbrella in the bag)", { phase: "saltgate", room: "saltgate",
                city: JOURNEY(T(19, 41), { umbrella: 1, cigarettes: 5 }, { money: 12, chapter: "saltgate" }) }],
  street:     ["Saltgate street with the note: the inn first, then sneak into the alley", { phase: "saltgate", room: "saltgate_street",
                city: JOURNEY(T(19, 50), { umbrella: 1, note: 1 }, { money: 12, chapter: "saltgate", flags: { note: true } }) }],
  alley:      ["The alley: Ines (silhouette)", { phase: "saltgate", room: "alley",
                city: JOURNEY(T(19, 58), { umbrella: 1, note: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, room: true, called: true } }) }],
  inn:        ["The Low Tide on arrival: register, the call", { phase: "saltgate", room: "inn",
                city: JOURNEY(T(19, 52), { umbrella: 1, note: 1 }, { money: 12, chapter: "saltgate", flags: { note: true } }) }],
  back:       ["The Low Tide after the alley: the message, the small talk", { phase: "saltgate", room: "inn",
                city: JOURNEY(T(20, 20), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, room: true, called: true, met: true } }) }],
  night:      ["Room 3 at 03:04, just woken: go to the window", { phase: "saltgate", room: "inn_room",
                city: JOURNEY(T(3, 4), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, met: true, room: true, called: true, checkin: true, woke: true } }) }],
  dawn:       ["Room 3 at 05:40: go down and out to the pier", { phase: "saltgate", room: "inn_room",
                city: JOURNEY(T(5, 40), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, met: true, room: true, called: true, checkin: true, woke: true, saw: true, slept: true } }) }],
  crossing:   ["The crossing cards (P2 to P4), then the dark lighthouse", { phase: "crossing", room: "lighthouse",
                city: JOURNEY(T(5, 55), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, met: true, room: true, slept: true } }) }],
  lighthouse: ["The lighthouse in the dark: light the lantern (I)", { phase: "island", room: "lighthouse",
                city: JOURNEY(T(6, 30), { umbrella: 1, note: 1, keys: 1, notebook: 1, lantern: 1, cigarettes: 4 }, { money: 6, flags: NIGHT_DONE }) }],
};
const ISLAND = (step) => ({ introSeen: true, phase: "island", room: "lighthouse", step,
  city: JOURNEY(T(6, 30), { umbrella: 1, note: 1, keys: 1, notebook: 1, lantern: 1, cigarettes: 4 }, { money: 6,
    flags: { ...NIGHT_DONE, ...(step > 0 ? { case1: true } : {}), ...(step >= chapter1.length ? { case1_sent: true } : {}) } }) });
chapter1.forEach((_, i) => { JUMPS[`ch1-${i + 1}`] = [`Chapter 1, case line ${i + 1} of ${chapter1.length} (lantern lit${i ? ", case open" : ", note unread"})`, ISLAND(i)]; });
JUMPS["ch1-done"] = ["Chapter 1 finished", ISLAND(chapter1.length)];
JUMPS.cityday = ["Chapter 0 rooms (a day in the city): Elias's flat", { introSeen: true, phase: "island", room: "flat",
  city: JOURNEY(T(6, 40), { lantern: 1 }) }];

window.jump = (name, { fresh = false } = {}) => {
  if (!name || !JUMPS[name]) {
    console.table(Object.fromEntries(Object.entries(JUMPS).map(([k, [what]]) => [k, what])));
    return name ? `No jump called "${name}".` : "jump(\"name\")";
  }
  let save = JUMPS[name][1];
  // keep what he's carrying (bag, hotbar, money); only add what that point of the story needs.
  // jump(name, { fresh: true }) uses that point's own bag instead.
  if (save?.city && !fresh) {
    const cur = city.save(), want = save.city.inv || {};
    const inv = { ...cur.inv };
    for (const [id, n] of Object.entries(want)) inv[id] = Math.max(inv[id] || 0, n);
    save = { ...save, city: { ...save.city, inv, slots: cur.slots, sel: cur.sel,
      money: Math.max(cur.money, save.city.money ?? 0), ticket: save.city.ticket ?? cur.ticket } };
  }
  if (!save) localStorage.removeItem(SAVE_KEY);
  else localStorage.setItem(SAVE_KEY, JSON.stringify({ step: 0, introSeen: false, ...save }));
  location.reload();
};
// --- the loading screen ---------------------------------------------------------------------------------------
// The heavy things all happen here, before he can move: the room's pictures and sounds, then Mabel's machine (her
// saved state arriving, her starting up, and on the island Ines's files going onto her), then a moment for the frames
// to settle. So once the screen fades, walking is smooth and her terminal answers at once. If she takes too long, he
// goes in anyway and she catches up in the background (the floating sign shows it when he presses [I]).
if (!BUILD && !new URLSearchParams(location.search).has("jump")) {
  const scr = document.createElement("div");
  scr.id = "bootscreen";
  scr.innerHTML = `<div class="bs-title">QUIET HOURS</div><div class="bs-sub">Lantern Isle · Department 7-L</div>` +
    `<div class="bs-bar"><u></u></div><div class="bs-step">Loading the world</div><div class="bs-fine">Always on.</div>`;
  // someone coming back: the screen covers only the game picture, and the panel (Tasks, Notes, Profile, Phone, the
  // Case) stays readable while Mabel loads. Anything that acts (answers, replies) waits until it's gone.
  if (progress.introSeen || (progress.phase && progress.phase !== "intro")) scr.classList.add("strip");
  document.body.appendChild(scr);
  document.body.classList.add("booting");
  const bar = scr.querySelector("u"), step = scr.querySelector(".bs-step");
  const show = (frac, text) => { bar.style.width = `${Math.round(Math.min(1, frac) * 100)}%`; if (text) step.textContent = text; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let t0 = performance.now();
  const late = () => performance.now() - t0 > 150000;
  (async () => {
    // 1. the room's pictures and sounds
    for (;;) {
      const sc = game.scene.getScene("room");
      if (sc?.sys?.isActive() && !sc.load.isLoading()) break;
      show(0.02 + 0.1 * (sc?.load?.progress || 0));
      await sleep(100);
      if (performance.now() - t0 > 30000) break;
    }
    // 2. Mabel: her saved machine arriving, then her answering on her hidden line. (The first time on a phone, wait
    // for the offline keeper so her machine is kept as it arrives.)
    if (firstTime()) { step.textContent = "Getting ready to play offline"; await offlineReady(); }
    // the first time: her machine comes onto the phone, with how far along it is (it's big; on mobile data it takes
    // a few minutes). It doesn't count toward the "too long" limit below.
    const mb = (b) => (b / 1048576).toFixed(0);
    const t2 = performance.now();
    const fresh = await fetchMabel((got, total) => {
      const f = total ? got / total : 0;
      show(0.12 + 0.4 * f, total ? `Downloading Mabel · ${Math.round(f * 100)}% · ${mb(got)} of ${mb(total)} MB` : `Downloading Mabel · ${mb(got)} MB`);
    });
    if (fresh) t0 += performance.now() - t2;
    emulator.boot();
    while (!late()) {
      show((fresh ? 0.52 : 0.12) + (fresh ? 0.1 : 0.5) * restoreProg, restoreProg > 0 && restoreProg < 1 ? `Restoring Mabel · ${Math.round(restoreProg * 100)}%` : "Waking Mabel");
      if (await checker.run("true", 4000).catch(() => false)) break;
      await sleep(1000);
    }
    // 3. on the island: Ines's files, before he can reach the desk
    if (!late() && phase === "island" && !ch1Ready) {
      step.textContent = "Setting up Mabel's files";
      while (!ch1Ready && !late()) {
        if (!ch1Installing) installCh1();
        show(0.65 + 0.25 * ch1Prog);
        await sleep(400);
      }
    }
    // 4. a moment for the frames to settle (20 quick ones in a row, or 4 s at most)
    step.textContent = late() ? "Mabel will catch up in the background" : "Settling in";
    await new Promise((done) => {
      let last = performance.now(), calm = 0;
      const t1 = last;
      const tick = (now) => {
        calm = now - last < 34 ? calm + 1 : 0; last = now;
        show(0.9 + 0.1 * Math.min(1, calm / 20));
        if (calm >= 20 || now - t1 > 4000) return done();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    show(1, "Ready");
    fillOffline();
    setTimeout(() => { scr.classList.add("gone"); document.body.classList.remove("booting"); }, 300);
    setTimeout(() => scr.remove(), 1300);
  })();
}

// goRoom("flat"), goRoom("station"), goRoom("lighthouse")...
window.game = game;
window.goRoom = (room) => game.scene.getScene("room").goTo({ to: room });
window.term = term;                                   // the terminal, for testing from the console
window.checker = checker;                             // checker.run("shell test") from the console
window.city = city;                                   // e.g. city.time = 7*60+9 (07:09), city.money = 100
window.playOpening = () => { progress.phase = "intro"; progress.room = "concourse"; delete progress.city; saveProgress(); location.reload(); };

// Phones have no console: ?jump=name in the address does jump("name") (the address is cleaned first, so it runs once).
{
  const q = new URLSearchParams(location.search), name = q.get("jump"), fresh = q.has("fresh");
  if (name) {
    q.delete("jump"); q.delete("fresh");
    history.replaceState(null, "", location.pathname + (q.toString() ? `?${q}` : ""));
    window.jump(name, { fresh });                    // &fresh: start with that point's own bag (an empty one at the title)
  }
}
