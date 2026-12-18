import { ticketOfDay } from "./tickets.js";
// The journey (opening): clock, departures, wallet, inventory, and the small terminal-style panels
// for the ticket counter, the kiosk, the departures board and the inventory.

export const TOWN = "Saltgate";
// TESTING: the wallet is topped up to this on every load (existing saves too). Set to 0 for the real game.
export const TEST_MONEY = 9999;                  // the small town on the coast; the ferry leaves from there
const START_TIME = 6 * 60 + 52;                  // 06:52
const MIN_PER_SEC = 1 / 1.5;                     // one game minute every 1.5 real seconds
const BOARDING = 10;                             // gates open this many minutes before departure

// One cycle of departures (repeats every CYCLE minutes). Each gate boards one train at a time.
const CYCLE = 140;
const BASE = [
  ["06:44", "Northgate", 1], ["06:52", "Eastworks", 3], ["07:01", "Northgate", 1], ["07:09", "Relay District", 3],
  ["07:20", TOWN, 2], ["07:26", "Eastworks", 1], ["07:34", "Relay District", 3], ["07:41", "Northgate", 1],
  ["07:48", TOWN, 3], ["07:55", "Eastworks", 2], ["08:03", "Northgate", 1], ["08:12", "Relay District", 3],
  ["08:20", TOWN, 2], ["08:27", "Eastworks", 1], ["08:35", "Northgate", 3], ["08:44", "Relay District", 2],
  ["08:52", TOWN, 1],
].map(([t, dest, gate]) => ({ t: +t.slice(0, 2) * 60 + +t.slice(3), dest, gate }));

export const FARES = { "Northgate": 6, "Relay District": 5, "Eastworks": 8, [TOWN]: 22 };

// how the player uses what he is holding: F on a keyboard, a double-tap on the hotbar on a phone
const USE_KEY = matchMedia("(pointer: coarse)").matches ? "Double-tap it" : "F";
export const ITEMS = {
  phone:      { name: "Phone", desc: "Brightline issue. Messages, time, balance." },
  ticket:     { name: "Ticket", desc: "" },
  coffee:     { name: "Coffee", desc: "Paper cup. Still warm.", price: 3 },
  americano:  { name: "Americano", desc: "Black, machine-pulled. Bitter and hot.", price: 3 },
  latte:      { name: "Latte", desc: "Milky. The machine hisses twice.", price: 4 },
  espresso:   { name: "Espresso", desc: "A short, hot shot.", price: 3 },
  sandwich:   { name: "Sandwich", desc: "Grey bread, thin filling. Canteen issue.", price: 5 },
  newspaper:  { name: "Newspaper", desc: "The Brightline Times. Today's edition.", price: 2 },
  cigarettes: { name: "Cigarettes", desc: "A pack of five. Ration brand.", price: 6, count: 5 },
  umbrella:   { name: "Umbrella", desc: "Black. Folding. The coast is wet, they say.", price: 12 },
  note:       { name: "Note", desc: "Folded small. Pencil. No name." },
  roomkey:    { name: "Room key", desc: "Brass, on a wooden tag. Burnt into the tag: 3. The Low Tide, upstairs." },
  keys:       { name: "Lighthouse keys", desc: "A ring of two. The big one is the lamp room. The small one fits nothing she ever found." },
  notebook:   { name: "Ines's notebook", desc: "Hers. Never filed." },
  fieldnotes: { name: "Field notes", desc: "His own. Brightline-issue grey, squared paper, small block letters. What he notices, not what he reports." },
  lantern:    { name: "Lantern", desc: "The keeper's lantern. Sticks in the cold. Hit it twice, gently." },
  coveralls:  { name: "Coveralls", desc: "Brightline navy. Cotton, a zip to the throat, the hall's number on the chest. Floor staff wear them on the floor. Wear it: it goes on the Body slot." },
  cap:        { name: "Sailor's cap", desc: `Black wool, a brass button, an anchor on the badge. The old man's spare. Wear it: it goes on the Head slot.` },
  torch:      { name: "Torch", desc: `Electric. Brightline issue. A cold white beam. ${USE_KEY} to switch it on.`, price: 15 },
};
export const SLOTS = 9;   // hotbar shortcuts (keys 1-9); the bag (I) holds everything
export const SHOP = ["coffee", "newspaper", "cigarettes", "umbrella", "torch"];
export const CANTEEN = ["americano", "latte", "espresso", "coffee", "sandwich", "cigarettes"];   // the lunch counter

const hhmm = (m) => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

// --- what he can wear: the item -> the slot it goes on. Worn things leave the hotbar and the bag grid
// (like armour in Minecraft) and sit in their own slots in the bag: Head, Body, Boots.
export const WEAR = { cap: "head", coveralls: "body" };
export const WORN_SLOTS = [["head", "Head"], ["body", "Body"], ["feet", "Boots"]];

export const city = {
  time: START_TIME, money: TEST_MONEY || 40, inv: {}, ticket: null, boarded: false,
  // hotbar: 6 slots of item ids, the one in his hand (-1: hands in pockets)
  slots: [null, null, null, null, null, null, null, null, null], sel: -1,
  onBag: null,          // (id) => ...  a new item didn't fit on the hotbar and went into the bag
  onPutOut: null,       // () => ...    he dropped a lit cigarette
  sips: 0,              // sips taken from the current coffee (3 and it's gone)
  lit: 0,               // seconds left on a lit cigarette
  cig: "hand",          // where the cigarette is: "hand" (cigarette slot selected) or "mouth" (F toggles)
  umbrellaOpen: false,
  torchOn: false,       // the torch is on (only while it's in his hand)
  chapter: "station",   // "station" (Central Station, the train) | "saltgate" (the night on the coast)
  flags: {},            // saltgate: note, room, called, met, checkin, woke, saw, slept (he carries his bag until "room", and again after "slept")
  wet: 0,               // seconds out in the rain without the umbrella open
  worn: { head: null, body: null, feet: null },   // what he has on (item ids), see WEAR

  load(s) {
    if (!s) return;
    Object.assign(this, { time: s.time, money: s.money, inv: { ...s.inv }, ticket: s.ticket ?? null, boarded: !!s.boarded,
                          sel: s.sel ?? -1, sips: s.sips || 0, chapter: s.chapter || "station", flags: { ...(s.flags || {}) }, wet: s.wet || 0,
                          noted: s.noted ?? null, read: s.read ?? [] });
    this.worn = { head: null, body: null, feet: null, ...(s.worn || {}) };
    if (this.flags.capOn && this.has("cap")) { this.worn.head = "cap"; delete this.flags.capOn; }   // saves from before the slots
    if (TEST_MONEY && this.money < TEST_MONEY) this.money = TEST_MONEY;
    this.slots = Array.from({ length: SLOTS }, (_, i) => (s.slots || [])[i] ?? null);   // older saves had 6
    for (const s2 of Object.values(this.worn)) { const i = this.slots.indexOf(s2); if (s2 && i >= 0) this.slots[i] = null; }
    for (const id of Object.keys(this.inv)) if (!this.slots.includes(id) && !this.isWorn(id) && this.slots.includes(null)) this.slots[this.slots.indexOf(null)] = id;
  },
  save() { return { time: this.time, money: this.money, inv: this.inv, ticket: this.ticket, boarded: this.boarded,
                    slots: this.slots, sel: this.sel, sips: this.sips, chapter: this.chapter, flags: this.flags, wet: this.wet,
                    noted: this.noted, read: this.read, worn: this.worn }; },
  isWorn(id) { return Object.values(this.worn).includes(id); },
  // put it on: off the hotbar, onto its slot (whatever was there comes off, back to the bar / bag)
  wear(id) {
    const slot = WEAR[id];
    if (!slot || !this.has(id) || this.worn[slot] === id) return false;
    if (this.worn[slot]) this.unwear(slot);
    const held = this.held(), i = this.slots.indexOf(id);
    if (i >= 0) this.slots[i] = null;
    this.worn[slot] = id;
    this.sel = held && held !== id ? this.slots.indexOf(held) : -1;
    return true;
  },
  // take it off: back on the first free hotbar slot (or just in the bag)
  unwear(slot) {
    const id = this.worn[slot];
    if (!id) return null;
    this.worn[slot] = null;
    const i = this.slots.indexOf(null);
    if (i >= 0 && !this.slots.includes(id)) this.slots[i] = id;
    return id;
  },
  // what's in his hand
  held() { const id = this.sel >= 0 ? this.slots[this.sel] : null; return id && this.has(id) ? id : null; },
  select(i) {
    this.sel = this.sel === i ? -1 : i;
    // an open umbrella stays up: it moves to his other hand while this one holds something else
    if (this.held() !== "torch") this.torchOn = false;               // put the torch away: it clicks off
    // a lit cigarette in his hand when he picks something else: he drops it and grinds it out
    // (one between his lips stays there; take it out with F first)
    if (this.lit > 0 && this.cig === "hand" && this.held() !== "cigarettes") { this.lit = 0; this.onPutOut?.(); }
  },
  tick(dt) { this.time += dt * MIN_PER_SEC; },
  wait(min) { this.time += min; },
  clock() { return hhmm(this.time); },
  fmt: hhmm,

  // trains near now (the base cycle shifted by whole cycles)
  trains() {
    const c = Math.floor((this.time - BASE[0].t) / CYCLE);
    const out = [];
    for (const k of [c - 1, c, c + 1]) for (const b of BASE) out.push({ ...b, t: b.t + k * CYCLE });
    return out.sort((a, b) => a.t - b.t);
  },
  status(tr) {
    if (this.time >= tr.t) return "DEPARTED";
    if (this.time >= tr.t - BOARDING) return "BOARDING";
    return "ON TIME";
  },
  // the train boarding at this gate right now, if any
  boarding(gate) { return this.trains().find((tr) => tr.gate === gate && this.status(tr) === "BOARDING") || null; },
  // the rows a departures board shows
  board(n = 6) { return this.trains().filter((tr) => tr.t >= this.time - 2).slice(0, n); },
  next(dest) { return this.trains().find((tr) => tr.dest === dest && tr.t > this.time); },

  has(id) { return (this.inv[id] || 0) > 0; },
  // the same item stacks (one slot, a count); a new kind fills the first free hotbar slot, or goes into the bag
  add(id, n = 1) {
    const had = this.has(id);
    this.inv[id] = (this.inv[id] || 0) + n;
    if (!this.slots.includes(id) && !this.isWorn(id)) {
      const i = this.slots.indexOf(null);
      if (i >= 0) this.slots[i] = id;
      else if (!had) this.onBag?.(id);
    }
  },
  // put an item on hotbar slot i (the item that was there goes back to the bag)
  // put an item on slot i. If something else was there, the two swap places (or it just leaves the bar).
  // Whatever he's holding stays in his hand.
  assign(id, i) {
    const old = this.slots.indexOf(id), held = this.held();
    if (old === i) return;
    const other = this.slots[i];
    if (old >= 0) this.slots[old] = other;
    this.slots[i] = id;
    if (held) this.sel = this.slots.indexOf(held);
  },
  take(id, n = 1) {
    this.inv[id] = Math.max(0, (this.inv[id] || 0) - n);
    if (!this.inv[id]) { delete this.inv[id]; const i = this.slots.indexOf(id); if (i >= 0) this.slots[i] = null;
      for (const k of Object.keys(this.worn)) if (this.worn[k] === id) this.worn[k] = null; }
  },

  objective(roomKey) {
    if (this.chapter === "training") {                        // the city act: one ticket a day (tickets.js)
      const f = this.flags, day = f.day || 1, t = ticketOfDay(day);
      if (day === 1 && !f.tr_tag) {                           // the first night's orientation, in the hall
        if (!f.tr_brief) return "First night. Report to the supervisor.";
        if (!f.tr_torch) return "Coveralls and a torch: the equipment locker.";
        if (this.worn?.body !== "coveralls") return "Coveralls on: the bag, Wear.";
        return "Read the tag on rack 7. Too dark: hold the torch and switch it on.";
      }
      const open = t && !f[`${t.flag}_done`];
      if (!open) return roomKey === "flat" ? "Done for the day. Bed." : "Done for the day. Home: the coat rack on the office floor.";
      if (roomKey === "office") {
        if (!f[t.startFlag]) return `Day ${day}. Your desk: today's ticket is in the tray.`;
        if ((f[`${t.flag}_step`] || 0) >= t.TOTAL) return `${t.id} done. Stamp it at your desk.`;
        return `${t.id} · ${t.title}. Work it at your desk; note each line on the shift log.`;
      }
      if (roomKey === "flat") return day === 2 ? `Day ${day}. Work: out the door, the station, the train.` : `Day ${day}. Work: Go to work, by the door.`;
      if (roomKey === "training") return "Your desk: the office floor, through the door on the left.";
      if (roomKey === "canteen") return "Lunch. Then back to the floor.";
      return `Day ${day}. To work: Relay Hall 7, the office floor.`;
    }
    if (this.chapter === "saltgate") {
      const f = this.flags;
      if (!f.note) return `${TOWN}. Find somewhere to stay.`;
      if (!f.room) return "The inn: The Low Tide. Get a room.";
      if (!f.met) return "The alley behind the fish market. Eight o'clock.";
      if (!f.checkin) return "Back to the inn.";
      if (f.woke && !f.saw) return "Something woke him. The window.";
      if (!f.slept) return "Get some sleep. The room is upstairs.";
      return "The pier, 06:00. Ask for Bram.";
    }
    if (roomKey === "express" || this.boarded) return `On the train to ${TOWN}.`;
    if (this.ticket !== TOWN) return `Buy a ticket to ${TOWN}.`;
    const tr = this.next(TOWN);
    if (!tr) return "";
    const st = this.status(tr);
    if (st === "BOARDING") return `${TOWN} ${hhmm(tr.t)}: Gate ${tr.gate} is boarding. Queue there.`;
    return `${TOWN} ${hhmm(tr.t)}, Gate ${tr.gate}. Boarding from ${hhmm(tr.t - BOARDING)}.`;
  },
};

// ---------------------------------------------------------------------------------------------
// Panels: one at a time, keyboard only (↑ ↓ Enter Esc). While a panel is open the game is paused.
let panel = null;
export const panelOpen = () => panel !== null;

function openPanel(render, onKey) {
  closePanel();
  const el = document.createElement("div");
  el.id = "cpanel";
  document.body.appendChild(el);
  const key = (e) => {
    // walking away closes it (and he walks): nobody should need Esc to get moving again. Not in the phone bag (← → move there).
    if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D", "h", "l", "H", "L"].includes(e.key) && !panel?.el.classList.contains("bag")) { closePanel(); return; }
    e.stopPropagation();
    if (e.key === "Escape") { e.preventDefault(); return closePanel(); }
    onKey(e);
  };
  window.addEventListener("keydown", key, true);
  // tap / click a row to choose it, its button (Buy, Send, Hold) to do it. On pointerdown, not click: the panel is redrawn
  // often (the clock), and a redraw between finger-down and finger-up would swallow the click.
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    const off = e.target.closest("[data-off]");
    if (off && panel?.off) return panel.off(off.dataset.off);
    const b = e.target.closest("[data-act]");
    if (b && panel?.act) return panel.act();
    const put = e.target.closest("[data-put]");
    if (put && panel?.put) return panel.put(+put.dataset.put);
    const t = e.target.closest("[data-i]");
    if (t && panel?.tap) panel.tap(+t.dataset.i);
  });
  panel = { el, key, render };
  render(el);
}
export function closePanel() {
  if (!panel) return;
  window.removeEventListener("keydown", panel.key, true);
  panel.el.remove(); const done = panel.done; panel = null; done?.();
}
const rerender = () => panel?.render(panel.el);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
// "[Enter] buy" -> a key cap and its word, so keys never read as words (I, E, F)
export const kbd = (s) => esc(s).replace(/\[([^\]\s]{1,7}(?: \/ [^\]\s]{1,5})?)\]/g, (_, k) => `<kbd>${k}</kbd>`);

// a list you move through with ↑ ↓ and pick with Enter
// action: the label of the button the chosen row shows on a phone ("Buy"), or a function of the row (null: no button)
// cls: an extra class for the panel; start: which row is chosen first
function listPanel({ title, rows, hint, onPick, onClose, footer, money = true, action = "OK", cls = "", start = 0 }) {
  let sel = start;
  openPanel((el) => {
    const r = rows();
    if (cls) el.className = cls;
    sel = Math.min(sel, Math.max(0, r.length - 1));
    el.innerHTML = `<div class="ct"><span>${esc(title)}</span><span>${money ? `₡ ${city.money}` : city.clock()}</span></div>` +
      r.map((row, i) => `<div class="cr${i === sel ? " sel" : ""}${row.dim ? " dim" : ""}" data-i="${i}">` +
        `<span>${i === sel ? "›" : " "} ${esc(row.left)}</span><span>${esc(row.right || "")}` +
        `${i === sel && action ? `<button class="ca" data-act>${esc(typeof action === "function" ? action(row) : action)}</button>` : ""}</span></div>`).join("") +
      (footer ? `<div class="cf">${esc(footer(r[sel]))}</div>` : "") +
      `<div class="ck">${kbd(hint)}</div>`;
  }, (e) => {
    const r = rows();
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "j") { e.preventDefault(); sel = (sel + 1) % r.length; rerender(); }
    else if (e.key === "ArrowUp" || e.key === "w" || e.key === "k") { e.preventDefault(); sel = (sel - 1 + r.length) % r.length; rerender(); }
    else if (e.key === "Enter" || e.key === "i") { e.preventDefault(); if (r[sel]) onPick(r[sel], rerender); }
  });
  panel.done = onClose;
  panel.tap = (i) => { if (i !== sel) { sel = i; rerender(); } };
  panel.act = () => { const r = rows(); if (r[sel]) onPick(r[sel], rerender); };
}

// --- a message on his phone that wants an answer ------------------------------------------------
// done(answer) with the picked row's text, or null if he put the phone away (Esc)
export function openPhone({ title, message, answers }, done) {
  let answer = null;
  listPanel({
    title, money: false, action: "Send",
    rows: () => answers.map((a) => ({ left: a })),
    footer: () => message,
    hint: "[Enter] send   [Esc] later",
    onPick: (row) => { answer = row.left; closePanel(); },
    onClose: () => done?.(answer),
  });
}

// --- his phone: Brightline work orders (records.js works them out) ---------------------------------
export function openOrders(orders, done) {
  const first = Math.max(0, orders.findIndex((o) => o.state === "open"));
  listPanel({
    title: `BRIGHTLINE · 7-L/0312 · ₡${city.money}`, money: false, action: null, cls: "orders", start: first,
    rows: () => orders.map((o) => ({ ...o, left: `${o.state === "open" ? "○" : "●"} ${o.title}`, right: o.state.toUpperCase(), dim: o.state !== "open" })),
    footer: (row) => (row ? row.detail : ""),
    hint: "[↑↓] read   [Esc] put it away",
    onPick: () => {},
    onClose: () => done?.(),
  });
}

// --- ticket counter -----------------------------------------------------------------------------
// done(result): "bought" | "department" (couldn't pay, charged to the department) | null
export function openCounter(done) {
  let result = null, msg = "";
  listPanel({
    title: "CENTRAL STATION · TICKETS", action: (row) => `Buy ₡${row.fare}`,
    rows: () => Object.entries(FARES).map(([dest, fare]) => {
      const tr = city.next(dest);
      return { dest, fare, left: `${dest.padEnd(15)} ₡${String(fare).padStart(3)}`, right: tr ? `next ${hhmm(tr.t)}  G${tr.gate}` : "" };
    }),
    footer: () => msg || "One way. Valid today, any train.",
    hint: "[↑↓] choose   [Enter] buy   [Esc] leave",
    onPick: (row, again) => {
      if (city.ticket === row.dest) { msg = "You already have that ticket."; return again(); }
      if (city.money < row.fare) {
        if (row.dest !== TOWN) { msg = "Not enough credit."; return again(); }
        city.ticket = TOWN; city.add("ticket"); result = "department";   // no softlock: the department pays
        return closePanel();
      }
      city.money -= row.fare;
      if (city.ticket) city.take("ticket");                               // one ticket at a time
      city.ticket = row.dest; city.add("ticket");
      result = "bought"; msg = `Ticket: ${row.dest}. ₡${row.fare} deducted.`;
      again();
    },
    onClose: () => done?.(result),
  });
}

// --- kiosk ----------------------------------------------------------------------------------------
export function openShop(done, { title = "KIOSK", menu = SHOP } = {}) {
  let msg = "", bought = [];
  listPanel({
    title, action: (row) => `Buy ₡${ITEMS[row.id].price}`,
    rows: () => menu.map((id) => ({ id, left: `${ITEMS[id].name.padEnd(12)} ₡${String(ITEMS[id].price).padStart(3)}`,
                                    right: city.has(id) ? `have ${city.inv[id]}` : "", dim: city.money < ITEMS[id].price })),
    footer: (row) => msg || (row ? ITEMS[row.id].desc : ""),
    hint: "[↑↓] choose   [Enter] buy   [Esc] leave",
    onPick: (row, again) => {
      const it = ITEMS[row.id];
      if (city.money < it.price) { msg = "Not enough credit."; return again(); }
      city.money -= it.price; city.add(row.id, it.count || 1); bought.push(row.id);
      msg = `${it.name}. ₡${it.price}.`; again();
    },
    onClose: () => done?.(bought),
  });
}

// --- departures board (the full list) ------------------------------------------------------------
export function openBoard(done) {
  const tick = setInterval(rerender, 500);
  openPanel((el) => {
    el.innerHTML = `<div class="ct"><span>DEPARTURES</span><span>${city.clock()}</span></div>` +
      `<div class="cr dim"><span>TIME  DESTINATION      GATE</span><span>STATUS</span></div>` +
      city.board(8).map((tr) => {
        const st = city.status(tr);
        return `<div class="cr${st === "BOARDING" ? " sel" : ""}${st === "DEPARTED" ? " dim" : ""}">` +
          `<span>${hhmm(tr.t)} ${esc(tr.dest.padEnd(16))} ${tr.gate}</span><span>${st}</span></div>`;
      }).join("") + `<div class="ck">[Esc] close</div>`;
  }, () => {});
  panel.done = () => { clearInterval(tick); done?.(); };
}

// --- inventory --------------------------------------------------------------------------------------
// The bag (I): everything he owns, as a grid. Arrows choose; 1-9 put it on that hotbar slot;
// Enter puts it in his hand (onto the bar if it isn't there yet). Using it is F in the game.
const TOUCH = matchMedia("(pointer: coarse)").matches;
// the worn slots, as a strip: Head / Coat / Boots, an icon or the slot's name. Click / tap one to take it off.
function wornStrip() {
  return `<div class="bag-worn"><span class="bw-t">WORN</span>${WORN_SLOTS.map(([k, label]) => {
    const id = city.worn[k];
    return `<div class="bw-slot${id ? " on" : ""}" data-off="${k}" title="${id ? `${ITEMS[id].name}: click to take it off` : label}">` +
      (id ? `<img src="items/${id}.png" alt="">` : "") + `<span>${label}</span></div>`;
  }).join("")}</div>`;
}
const wearLabel = (id) => (WEAR[id] ? "Wear" : "Hold");
export function openInventory(done) {
  let sel = 0, msg = "", picked = null;
  const COLS = 5;
  const ids = () => Object.keys(city.inv).filter((id) => !city.isWorn(id));
  const nameOf = (id) => (id === "ticket" ? `Ticket: ${city.ticket}` : ITEMS[id].name);
  const icon = (id) => `<img src="items/${id}.png" alt="">`;
  openPanel((el) => {
    const list = ids();
    sel = Math.min(sel, Math.max(0, list.length - 1));
    const id = list[sel];
    el.className = "bag";
    el.innerHTML = `<div class="ct"><span>INVENTORY</span><span>₡ ${city.money}</span></div>` + wornStrip() +
      `<div class="bag-bar">${city.slots.map((s, i) => `<div class="bag-slot${i === city.sel ? " held" : ""}" data-put="${i}"><b>${i + 1}</b>${s && city.has(s) ? icon(s) : ""}</div>`).join("")}</div>` +
      `<div class="bag-grid">${list.map((it, i) => `<div class="bag-cell${i === sel ? " sel" : ""}" data-i="${i}">${icon(it)}` +
        `<span class="bag-name">${esc(nameOf(it))}</span>${city.inv[it] > 1 ? `<span class="bag-n">×${city.inv[it]}</span>` : ""}` +
        `${city.slots.includes(it) ? `<span class="bag-k">${city.slots.indexOf(it) + 1}</span>` : ""}</div>`).join("") || `<div class="bag-empty">Empty.</div>`}</div>` +
      `<div class="cf">${esc(msg || (id ? (id === "ticket" ? `One way to ${city.ticket}. Valid today, any train.` : ITEMS[id].desc) : ""))}` +
      `${id ? `<span class="tip">${TOUCH ? "Tap a slot above to put it there." : "Click a slot below (or press 1–9) to put it there."}</span>` +
        `<button class="ca" data-act>${wearLabel(id)} ${esc(nameOf(id))}</button>` : ""}</div>` +
      `<div class="ck">[←↑→↓] choose   [1-9] put on that slot   [Enter] hold / wear it   [Esc / E] close</div>`;
  }, (e) => {
    const list = ids(), n = list.length;
    const k = e.key;
    if (k === "e" || k === "E") { e.preventDefault(); return closePanel(); }
    if (!n) return;
    if (k === "ArrowRight" || k === "d" || k === "l") { e.preventDefault(); sel = (sel + 1) % n; msg = ""; }
    else if (k === "ArrowLeft" || k === "a" || k === "h") { e.preventDefault(); sel = (sel - 1 + n) % n; msg = ""; }
    else if (k === "ArrowDown" || k === "s" || k === "j") { e.preventDefault(); sel = Math.min(n - 1, sel + COLS); msg = ""; }
    else if (k === "ArrowUp" || k === "w" || k === "k") { e.preventDefault(); sel = Math.max(0, sel - COLS); msg = ""; }
    else if (/^[1-9]$/.test(k)) { e.preventDefault(); city.assign(list[sel], +k - 1); msg = `${nameOf(list[sel])} → slot ${k}.`; }
    else if (k === "Enter" || k === "i") {
      e.preventDefault();
      if (WEAR[list[sel]]) { const id = list[sel]; city.wear(id); msg = `${nameOf(id)}: on.`; }
      else { picked = list[sel]; return closePanel(); }
    }
    else return;
    rerender();
  });
  panel.tap = (i) => { if (i !== sel) { sel = i; msg = ""; rerender(); } };
  panel.act = () => { const list = ids(), id = list[sel]; if (!id) return;
    if (WEAR[id]) { city.wear(id); msg = `${nameOf(id)}: on.`; rerender(); } else { picked = id; closePanel(); } };
  panel.off = (k) => { const id = city.unwear(k); if (id) { msg = `${nameOf(id)}: off, back in the bag.`; rerender(); } };
  panel.put = (i) => { const list = ids(); if (!list[sel]) return; city.assign(list[sel], i); msg = `${nameOf(list[sel])} → slot ${i + 1}.`; rerender(); };
  panel.done = () => {
    if (picked) {
      let i = city.slots.indexOf(picked);
      if (i < 0) { i = city.slots.indexOf(null); if (i < 0) i = Math.max(city.sel, 0); city.assign(picked, i); }
      city.sel = -1; city.select(i);                  // in his hand now
    }
    done?.(picked);
  };
}

// --- the docked bag (laptops, bottom panel) -------------------------------------------------------
// Not a pop-up: it stays on screen and the game keeps running. Click to choose / put on a slot / Hold.
// E gives it the keyboard (arrows, 1-9, Enter); Esc or E gives the keyboard back to the game.
export function mountBagDock(onHold) {
  const el = document.createElement("div");
  el.id = "bagdock"; el.className = "bag";
  document.body.appendChild(el);
  const ids = () => Object.keys(city.inv).filter((id) => !city.isWorn(id));
  const nameOf = (id) => (id === "ticket" ? `Ticket: ${city.ticket}` : ITEMS[id].name);
  const icon = (id) => `<img src="items/${id}.png" alt="">`;
  let sel = 0, msg = "", focused = false, last = "";
  const hold = (id) => {
    if (WEAR[id]) { city.wear(id); msg = `${nameOf(id)}: on.`; onHold?.(); return; }   // a cap: on his head, not in his hand
    let i = city.slots.indexOf(id);
    if (i < 0) { i = city.slots.indexOf(null); if (i < 0) i = Math.max(city.sel, 0); city.assign(id, i); }
    if (city.sel !== i) { city.sel = -1; city.select(i); }
    msg = `${nameOf(id)}: in his hand.`; onHold?.();
  };
  const render = (force) => {
    const list = ids();
    sel = Math.min(sel, Math.max(0, list.length - 1));
    const id = list[sel];
    const html = wornStrip() + `<div class="bag-grid">${list.map((it, i) => `<div class="bag-cell${i === sel ? " sel" : ""}" data-i="${i}">${icon(it)}` +
        `<span class="bag-name">${esc(nameOf(it))}</span>${city.inv[it] > 1 ? `<span class="bag-n">×${city.inv[it]}</span>` : ""}` +
        `${city.slots.includes(it) ? `<span class="bag-k">${city.slots.indexOf(it) + 1}</span>` : ""}</div>`).join("") || `<div class="bag-empty">Empty.</div>`}</div>` +
      `<div class="cf">${esc(msg || (id ? (id === "ticket" ? `One way to ${city.ticket}. Valid today, any train.` : ITEMS[id].desc) : ""))}` +
        `${id ? `<span class="tip">${WEAR[id] ? "It goes on the Worn slots above." : "Click a slot below to put it there."}</span><button class="ca" data-act>${wearLabel(id)} ${esc(nameOf(id))}</button>` : ""}</div>` +
      `<div class="ck">${kbd(focused ? "[↑] [↓] choose   [1–9] put on that slot   [Enter] hold / wear it   [Esc] or walk: back to the game"
                                 : "Click an item, or press [E] to choose with the keyboard")}</div>` +
      `<div class="bag-bar">${city.slots.map((s, i) => `<div class="bag-slot${i === city.sel ? " held" : ""}" data-put="${i}"><b>${i + 1}</b>${s && city.has(s) ? icon(s) : ""}</div>`).join("")}</div>`;
    if (force || html !== last) { el.innerHTML = html; last = html; }
    el.classList.toggle("focused", focused);
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    const list = ids();
    if (e.target.closest("[data-off]")) { const id = city.unwear(e.target.closest("[data-off]").dataset.off); if (id) msg = `${nameOf(id)}: off, back in the bag.`; }
    else if (e.target.closest("[data-act]")) { if (list[sel]) hold(list[sel]); }
    else if (e.target.closest("[data-put]")) { const i = +e.target.closest("[data-put]").dataset.put; if (list[sel]) { city.assign(list[sel], i); msg = `${nameOf(list[sel])} → slot ${i + 1}.`; } }
    else if (e.target.closest("[data-i]")) { sel = +e.target.closest("[data-i]").dataset.i; msg = ""; }
    else return;
    e.preventDefault(); render(true); onHold?.();
  });
  window.addEventListener("keydown", (e) => {
    if (!focused) return;
    const list = ids(), n = list.length, k = e.key;
    // walking hands the keyboard back to the game straight away (and he walks)
    if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D", "h", "l", "H", "L", " "].includes(k)) { focused = false; msg = ""; render(true); return; }
    e.stopPropagation();
    if (k === "Escape" || k === "e" || k === "E") { e.preventDefault(); focused = false; msg = ""; }
    else if (!n) return;
    else if (k === "ArrowDown" || k === "s" || k === "j") { e.preventDefault(); sel = (sel + 1) % n; msg = ""; }
    else if (k === "ArrowUp" || k === "w" || k === "k") { e.preventDefault(); sel = (sel - 1 + n) % n; msg = ""; }
    else if (/^[1-9]$/.test(k)) { e.preventDefault(); city.assign(list[sel], +k - 1); msg = `${nameOf(list[sel])} → slot ${k}.`; onHold?.(); }
    else if (k === "Enter" || k === "i") { e.preventDefault(); hold(list[sel]); }
    else if (k === "Tab") return;
    else e.preventDefault();
    render(true);
  }, true);
  setInterval(() => render(), 300);
  render(true);
  return { el, focus(on = true) { focused = on; msg = ""; render(true); }, get focused() { return focused; } };
}
