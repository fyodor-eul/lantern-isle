import "@fontsource/caveat/500.css";
import "@fontsource/special-elite/400.css";
import "./style.css";
import { startLinux } from "./linux.js";
import { createChecker } from "./checker.js";
import { createUI } from "./ui.js";
import { startGame } from "./game.js";
import { playPrologue } from "./prologue.js";
import { city, TOWN, ITEMS, openCounter, openShop, openBoard, openInventory, panelOpen } from "./city.js";
import { openNewspaper, openNotebook, paperOpen } from "./newspaper.js";
import chapter1 from "./puzzles/chapter1.json";

const { emulator, term, activity } = startLinux();
const checker = createChecker(emulator);
const ui = createUI(term);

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
const saveCity = () => { progress.city = city.save(); saveProgress(); };
// a new kind of item when all 9 hotbar slots are taken: it's in the bag
city.onBag = (id) => { try { room().toast(`${id === "ticket" ? "Ticket" : ITEMS[id].name} → bag (E)`); } catch { /* not started yet */ } };
city.onPutOut = () => { try { room().toast("He drops it and grinds it out under his heel."); } catch { /* not started yet */ } };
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
  ["Tobias", "'To the next keeper.' That's me. But it's... it's probably for you, Technician. Isn't it."],
  ["", "Walk with \u2190 \u2192 or A D. Hold Shift to hurry. Press I next to things. E opens your bag.\nStart with the note."],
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
let lastCheck = -1;
function cardCheck(done, room) {
  const set = ["concourse", "gates", "express"].includes(room) ? JOURNEY_CHECKS : CARD_CHECKS;
  let i; do { i = Math.floor(Math.random() * set.length); } while (i === lastCheck && set.length > 1);
  lastCheck = i;
  // the officer notices what's in his hand first
  const pre = [];
  if (city.lit > 0) { pre.push(["Officer", "Put that out."], ["", "He drops it and steps on it."]); city.lit = 0; city.cig = "hand"; }
  if (city.umbrellaOpen) { pre.push(["Officer", "Close that. You're indoors, Technician."]); city.umbrellaOpen = false; }
  say([...pre, ...set[i]], done);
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
  if (name === "counter") return openCounter((r) => {
    saveCity();
    if (r === "department") say([["Clerk", `${TOWN}? That's twenty-two.`], ["", "His card comes back red."],
      ["Clerk", "...Reassignment order. Department pays, then. You could have said."]]);
    else if (r === "bought") say([["Clerk", "Next."]]);
  });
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
    ["Officer", "No ticket, no gate. The counter is behind you, Technician. Out of my line."]], () => r("out"));
  if (city.ticket !== tr.dest) return say([["Officer", "Ticket."], ["", "The officer looks at it. Then at him."],
    ["Officer", `This is ${where}. Your ticket says ${city.ticket}. Can you read a board?`], ["Officer", "Out of my line."]], () => r("out"));
  if (tr.dest !== TOWN) return say([["Officer", "Ticket."], ["", "Green. Then the scanner shows something else, and the officer frowns."],
    ["Officer", `Your order says ${TOWN}. Not ${tr.dest}. You don't get to choose where you go, Technician. Out.`]], () => r("out"));
  say([["Officer", "Ticket."], ["", "He holds it out. The officer tears it in half without looking at him."], ["Officer", `Platform ${gate}. Go.`]], () => {
    city.take("ticket"); city.ticket = null; city.boarded = true; saveCity(); r("pass");
  });
}

// --- Saltgate: the night before the crossing -------------------------------------------------------
const SALTGATE_ROOMS = ["saltgate", "saltgate_street", "alley", "inn", "inn_room"];

function onTrigger(id, scene) {
  const f = city.flags;
  if (id === "note" && !f.note) {
    say([["Old woman", "You dropped this."],
         ["", "A folded note pressed into his hand. He didn't drop anything. By the time he looks up she is already shuffling off into the rain."],
         ["", "Pencil. No name. He knows the handwriting."],
         ["Note", "The alley behind the fish market. Eight."]], () => { f.note = true; city.add("note"); saveCity(); scene.refreshHotbar(); });
  }
  if (id === "ines") {
    if (f.met) return scene.toast("Empty. Just the rain on the bins.");
    scene.faceTo(scene.figures.ines.x);
    scene.showFigure("ines", () => say(ALLEY, () => {
      f.met = true; city.add("keys"); city.add("notebook"); saveCity(); scene.refreshHotbar();
      scene.hideFigure("ines", () => scene.toast("When he looks again, the alley is empty."));
    }));
  }
}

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
  if (exit.to === "inn_room" && !f.room) { say([["Innkeeper", "Rooms are for guests."]]); return false; }
  if (exit.to === "pier") {
    if (!f.slept) say([["", "The pier is black water and a chain across the steps. The crossing is at dawn."]]);
    else crossing();
    return false;
  }
  return true;
}

function saltgateInteract(name) {
  const f = city.flags;
  if (name === "innkeeper") {
    if (f.room) return openShop((bought) => { saveCity(); room().refreshHotbar();
      say([["Innkeeper", bought.length ? "Card. ...Room three's upstairs, if you've forgotten." : "Room three. Upstairs. Don't open the window, it doesn't close."]]); });
    const first = city.wet > 25 ? ["Innkeeper", "You're soaked through. Towel's extra."] : ["Innkeeper", "Evening."];
    const pay = city.money >= 6
      ? (city.money -= 6, [["", "Card. Beep."], ["Innkeeper", "Room three. Upstairs. Don't open the window, it doesn't close."]])
      : [["", "His card comes back red."], ["Innkeeper", "...Department business? Fine. They'll pay. They always pay, eventually."]];
    return say([first, ["Innkeeper", "One night, six credits. Breakfast is whatever's left."], ...pay], () => { f.room = true; saveCity(); });
  }
  if (name === "bed") {
    if (!f.met) return say([["", "He sits on the bed with his coat still on. Not yet. Eight o'clock. The alley."]]);
    if (f.slept) return say([["", "Grey light at the window. The pier. Six o'clock."]]);
    return say([["", "He lies down in his coat. The rain keeps on. He reads two pages of her notebook and doesn't sleep, and then he does."]], () => {
      const cam = room().cameras.main;
      cam.fadeOut(900, 0, 0, 0);
      cam.once("camerafadeoutcomplete", () => {
        city.time = 5 * 60 + 40; f.slept = true; saveCity();
        cam.fadeIn(1200, 0, 0, 0);
        room().toast("05:40. Her train left ten minutes ago.");
      });
    });
  }
}

// F: use what he's holding. Short things are a note at the top (the game keeps going);
// reading the paper is a proper dialogue.
const room = () => game.scene.getScene("room");
const COFFEE_SIPS = ["A sip. Bitter. Warm.", "Another sip. The station is a little less grey.", "The last of it. The cup goes in the bin."];
function useHeld(id) {
  const toast = (t) => room().toast(t);
  if (id === "phone") toast(`${city.clock()}  ·  ₡${city.money}\nBRIGHTLINE: REASSIGNMENT 7-L/0312\nCentral Station → ${TOWN}. Crossing arranged.`);
  else if (id === "ticket") toast(`One way to ${city.ticket}. Valid today, any train.`);
  else if (id === "coffee") {
    toast(COFFEE_SIPS[city.sips]);
    if (++city.sips >= COFFEE_SIPS.length) { city.sips = 0; city.take("coffee"); }
  }
  else if (id === "newspaper") openNewspaper("journey");
  else if (id === "note") toast("Pencil. No name. He knows the handwriting.\n“The alley behind the fish market. Eight.”");
  else if (id === "keys") toast("Two keys on a ring. The big one: the lamp room. The small one: no door she ever found.");
  else if (id === "notebook") openNotebook();
  else if (id === "lantern") toast("The keeper's lantern. It sticks in the cold. Hit it twice, gently.");
  else if (id === "torch") { city.torchOn = !city.torchOn; toast(city.torchOn ? "Click. A cold white beam." : "Click. Dark again."); }
  else if (id === "cigarettes") {                    // F: from his fingers to his lips and back
    if (city.cig === "mouth") { city.cig = "hand"; toast("He takes it from his lips. Smoke drifts off his fingers."); }
    else {
      if (city.lit <= 0) { city.take("cigarettes"); city.lit = 60; toast("He lights it under the NO SMOKING sign. Nobody looks. Yet."); }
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

function showPuzzle() {
  if (progress.step >= chapter1.length) {
    const [a, b] = CHAPTER_END;
    ui.noteText(a, () => ui.noteText(b, () => {}));
    return;
  }
  const p = chapter1[progress.step];
  ui.openNote({
    page: `${progress.step + 1}/${chapter1.length}`,
    story: p.story,
    task: p.request + (p.type === "state" ? "\n(Do it at the terminal, then come back and check.)" : ""),
    needsInput: p.type === "answer",
    onSubmit: async (answer) => {
      const ok = await check(p, answer);
      ui.noteResult(ok);
      if (!ok) return;
      progress.step++;
      hintLevel = 0;
      saveProgress();
      setTimeout(() => ui.noteText(p.solved, showPuzzle, { stamp: true }), 900);
    },
    onHint: () => p.hints[Math.min(hintLevel++, p.hints.length - 1)],
  });
}

// --- what happens when the player presses E next to something ---
function onInteract(name, room = "lighthouse") {
  if (room === "lighthouse") {
    if (name === "desk") ui.openTerminal();
    if (name === "table") showPuzzle();
    if (name === "mabel") ui.openDialog({ name: "Mabel", message: mabelLine() });
    return;
  }
  if (SALTGATE_ROOMS.includes(room)) return saltgateInteract(name);
  if (["concourse", "gates", "express"].includes(room)) return journeyInteract(name);
  // City rooms (Chapter 0): placeholders until each scene is written in
  if (name === "terminal") { ui.openTerminal(); return; }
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
    if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); i--; show(); }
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
  paused: () => inPrologue || paperOpen(),
  onLit: () => { progress.introSeen = true; setPhase("island"); say(LANTERN_LIT); },
  room: phase === "island" ? (progress.room || "lighthouse")
      : phase === "saltgate" ? (progress.room || "saltgate")
      : (progress.room && phase === "station" ? progress.room : "concourse"),
  onRoomChange: (room) => { progress.room = room; saveCity(); },
  onCheck: cardCheck,
  onGate: gateCheck,
  onArrive: () => say(RIDE, arrive),
  onTrigger, canExit, onCaught,
  onUse: useHeld,
});

if (phase === "intro") playPrologue(() => { inPrologue = false; setPhase("station"); }, { until: "P2" });
if (phase === "crossing") playPrologue(() => { inPrologue = false; holdLantern(); saveCity(); window.goRoom("lighthouse"); }, { from: "P2" });

// E: the bag / inventory (anywhere he's free to move)
window.addEventListener("keydown", (e) => {
  if ((e.key === "e" || e.key === "E") && !inPrologue && !ui.isOpen() && !panelOpen() && !paperOpen()) { e.preventDefault(); openInventory(() => { saveCity(); room().refreshHotbar(); room().showHeldName(); }); }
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
const JOURNEY = (time, inv, extra = {}) => ({ time, money: 40, inv: { phone: 1, ...inv }, ...extra });
const JUMPS = {
  title:      ["The title card, a brand-new game", null],
  opening:    ["The opening cards (world, Ines's report, the assignment), then the station", { phase: "intro", room: "concourse" }],
  station:    ["Central Station concourse, 06:52, ₡40, no ticket", { phase: "station", room: "concourse", city: JOURNEY(T(6, 52), {}) }],
  rich:       ["The concourse with ₡500, to try the shop and the bag", { phase: "station", room: "concourse", city: JOURNEY(T(6, 52), {}, { money: 500 }) }],
  gates:      ["The gate hall at 07:09 with a Saltgate ticket (Gate 2 opens at 07:10)", { phase: "station", room: "gates",
                city: JOURNEY(T(7, 9), { ticket: 1 }, { ticket: "Saltgate", money: 18 }) }],
  wronggate:  ["The gate hall at 07:16: Gates 1 and 2 both boarding (try the wrong one)", { phase: "station", room: "gates",
                city: JOURNEY(T(7, 16), { ticket: 1 }, { ticket: "Saltgate", money: 18 }) }],
  train:      ["On the train; it arrives at Saltgate after ~9 s", { phase: "station", room: "express", city: JOURNEY(T(7, 22), {}, { money: 18, boarded: true }) }],
  saltgate:   ["Saltgate station, 19:41, rain (umbrella in the bag)", { phase: "saltgate", room: "saltgate",
                city: JOURNEY(T(19, 41), { umbrella: 1, cigarettes: 5 }, { money: 12, chapter: "saltgate" }) }],
  street:     ["Saltgate street with the note: sneak past the officer into the alley", { phase: "saltgate", room: "saltgate_street",
                city: JOURNEY(T(19, 50), { umbrella: 1, note: 1 }, { money: 12, chapter: "saltgate", flags: { note: true } }) }],
  alley:      ["The alley: Ines (silhouette)", { phase: "saltgate", room: "alley",
                city: JOURNEY(T(19, 58), { umbrella: 1, note: 1 }, { money: 12, chapter: "saltgate", flags: { note: true } }) }],
  inn:        ["The Low Tide, after meeting Ines: get a room", { phase: "saltgate", room: "inn",
                city: JOURNEY(T(20, 20), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 12, chapter: "saltgate", flags: { note: true, met: true } }) }],
  dawn:       ["Room 3 at 05:40: go down and out to the pier", { phase: "saltgate", room: "inn_room",
                city: JOURNEY(T(5, 40), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, met: true, room: true, slept: true } }) }],
  crossing:   ["The crossing cards (P2 to P4), then the dark lighthouse", { phase: "crossing", room: "lighthouse",
                city: JOURNEY(T(5, 55), { umbrella: 1, note: 1, keys: 1, notebook: 1 }, { money: 6, chapter: "saltgate", flags: { note: true, met: true, room: true, slept: true } }) }],
  lighthouse: ["The lighthouse in the dark: light the lantern (I)", { phase: "island", room: "lighthouse",
                city: JOURNEY(T(6, 30), { umbrella: 1, note: 1, keys: 1, notebook: 1, lantern: 1, cigarettes: 4 }, { money: 6 }) }],
};
const ISLAND = (step) => ({ introSeen: true, phase: "island", room: "lighthouse", step,
  city: JOURNEY(T(6, 30), { umbrella: 1, note: 1, keys: 1, notebook: 1, lantern: 1, cigarettes: 4 }, { money: 6 }) });
chapter1.forEach((_, i) => { JUMPS[`ch1-${i + 1}`] = [`Chapter 1, puzzle ${i + 1} of ${chapter1.length} (lantern lit)`, ISLAND(i)]; });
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
// goRoom("flat"), goRoom("station"), goRoom("lighthouse")...
window.game = game;
window.goRoom = (room) => game.scene.getScene("room").goTo({ to: room });
window.city = city;                                   // e.g. city.time = 7*60+9 (07:09), city.money = 100
window.playOpening = () => { progress.phase = "intro"; progress.room = "concourse"; delete progress.city; saveProgress(); location.reload(); };
