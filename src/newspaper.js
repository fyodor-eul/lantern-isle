// The Brightline Times: the newspaper he can buy at the kiosk and read (F).
// Old-press look: yellowed sheet, blackletter masthead, dense columns, a halftone photo.
// Editions are plain data, so a new day's front page is just text. ← → turn the page, Esc folds it away.
import "@fontsource/unifrakturmaguntia/400.css";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "@fontsource/im-fell-english-sc/400.css";

export const EDITIONS = {
  // the morning he leaves for the coast
  journey: {
    day: "Day 2,196", edition: "Central Edition", price: "One Credit",
    ears: ["ALWAYS ON", "WEATHER: GREY"],
    pages: [
      {
        label: "Front page",
        kicker: "Ministry of Harmony",
        headline: "CONSENT RATE REACHES 99.8%",
        deck: "“A City That Agrees,” Says Minister. Remaining 0.2% “Being Helped.”",
        photo: { src: "/items/paper_photo1.png", caption: "Retrieval Unit 14 assists citizens on Block Nine. (Ministry photograph)" },
        lead: [
          "The Ministry of Harmony announced yesterday that consent across all city departments has reached ninety-nine point eight per cent, the highest figure since records began on Day One.",
          "“Every form signed is a voice heard,” the Minister told a full chamber. “A city that agrees is a city that is safe.” Officials confirmed that the remaining citizens are receiving every assistance, and that retrieval units are on hand to help.",
          "Asked what the remaining citizens had declined to consent to, a spokesman said the question did not apply.",
        ],
        columns: [
          { title: "Relay Uptime: Another Record Week",
            text: "The relay network ran without interruption for the two hundred and eleventh consecutive week. Linemen of the Relay Halls were thanked by name in the Ministry bulletin. Retrieval units report they have “never been busier.”" },
          { title: "Rations Unchanged, and Welcome",
            text: "The morning ration remains one cup of coffee and one portion of bread per citizen. The Ministry reminds citizens that a ration unused is a ration returned to the city." },
          { title: "Weather",
            text: "Today: grey. Tomorrow: grey. The coast: rain, as ever. Citizens travelling west are advised to carry an umbrella." },
        ],
      },
      {
        label: "Page six",
        kicker: "Departments",
        headline: "Coastal Departments Report Minor Signal Irregularities",
        deck: "Nothing to Worry About, Says Relay Office",
        lead: [
          "Several coastal departments have reported minor irregularities on their relay lines in recent weeks, chiefly during the small hours. The Relay Office describes the matter as routine.",
          "Department 7-L (Lantern Isle) filed an anomaly report earlier this month. A lineman has been dispatched from the city. “We expect the matter to be closed quickly,” said an official.",
        ],
        columns: [
          { title: "Saltgate Ferry",
            text: "The Saltgate ferry service is suspended until further notice owing to weather. Crossings for official business will be arranged locally. Citizens are reminded that the sea is not a reason to stop working." },
          { title: "Questions",
            text: "Questions may be submitted to the Ministry in writing, in triplicate. Answers are not guaranteed. Questions about questions will not be accepted." },
        ],
        notices: [
          "MISSING: ▇▇▇▇▇▇▇▇▇, 34, last seen at ▇▇▇▇▇▇▇▇. Do not enquire.",
          "LOST: one grey glove, Platform 2. Owner may collect it at the counter with proof of glove.",
          "FOR SALE: umbrella, black, barely opened. ₡9 or nearest offer.",
          "Reminder: the night curfew begins at 22:00. Always on.",
        ],
      },
    ],
  },
};

// Everything he reads or fills in (the paper, Ines's notebook, the note, the inn's register card) opens as a tab in
// the side panel, beside the game, not over it. One at a time. setPaperHost(fn) is how the side panel shows it.
// Switching to another tab leaves it open (half-filled, on the page he was on): it stays as a tab to come back to.
// Only while its tab is showing does it take the keys and pause the game.
let open = null, host = null;
export const paperOpen = () => open !== null && open.active;
export const paperTab = () => open && { id: "paper", label: open.label, el: open.el, close: open.close, setActive };
export function setPaperHost(fn) { host = fn; }
function setActive(on) {
  if (!open || open.active === on) return;
  open.active = on;
  if (on) open.onShow?.(); else document.activeElement?.blur?.();   // his pen off the card: keys go back to the game
}
// already open in its tab (he switched away): just bring it back
function reopen(label) { if (open?.label !== label) return false; if (host) host(open); setActive(true); return true; }
const live = (el) => !!open && open.el === el && open.active;
function mount(o) {
  if (open) open.close();                            // something else was left open in its tab: fold it away first
  open = { ...o, active: true };
  if (host) host(open); else document.body.appendChild(o.el);
}

// --- age: paper grain, blotchy yellowing, foxing, torn edges, rough ink ---------------------------
const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
// fine fibres / grain
const GRAIN = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.10  0 0 0 0 0.13  0 0 0 0 0.15  0.95 0 0 0 -0.32'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`);
// large uneven yellowing / water marks
const MOTTLE = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='900' height='700'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.009' numOctaves='4' seed='7'/><feColorMatrix values='0 0 0 0 0.14  0 0 0 0 0.18  0 0 0 0 0.20  2.2 0 0 0 -0.78'/></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>`);
// a few small brown foxing spots, scattered
function foxing(rnd) {
  const out = [];
  for (let k = 0; k < 14; k++) {
    const r = 2 + rnd() * 5, a = 0.10 + rnd() * 0.18;
    out.push(`radial-gradient(circle ${r.toFixed(1)}px at ${(rnd() * 100).toFixed(1)}% ${(rnd() * 100).toFixed(1)}%, rgba(52,58,56,${a.toFixed(2)}), transparent)`);
  }
  return out;
}

// rough print: the ink is displaced a hair by noise, like worn type on cheap paper
function ensureInkFilter() {
  if (document.getElementById("np-filters")) return;
  const d = document.createElement("div");
  d.id = "np-filters";
  d.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="np-rough">
    <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  document.body.appendChild(d);
}

// a worn edge: fine fibrous wobble that drifts slowly, and now and then a small tear
function seeded() { let s = Math.floor(Math.random() * 1e6) + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function tornClip(rnd) {
  const pts = [];
  const edge = (n) => {                       // n points of a gently drifting line, 0..~0.6 (% of the sheet)
    let d = rnd() * 0.3; const out = [];
    for (let k = 0; k < n; k++) {
      d = Math.min(0.55, Math.max(0, d + (rnd() - 0.5) * 0.18));
      const tear = rnd() < 0.015 ? 0.5 + rnd() * 0.5 : 0;
      out.push(d + rnd() * 0.12 + tear);
    }
    return out;
  };
  const N = 140, top = edge(N), right = edge(N), bot = edge(N), left = edge(N);
  for (let k = 0; k < N; k++) pts.push(`${(k * 100 / (N - 1)).toFixed(2)}% ${top[k].toFixed(2)}%`);
  for (let k = 0; k < N; k++) pts.push(`${(100 - right[k]).toFixed(2)}% ${(k * 100 / (N - 1)).toFixed(2)}%`);
  for (let k = 0; k < N; k++) pts.push(`${(100 - k * 100 / (N - 1)).toFixed(2)}% ${(100 - bot[k]).toFixed(2)}%`);
  for (let k = 0; k < N; k++) pts.push(`${left[k].toFixed(2)}% ${(100 - k * 100 / (N - 1)).toFixed(2)}%`);
  return `polygon(${pts.join(",")})`;
}

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function pageHTML(ed, pg, i) {
  const photo = pg.photo ? `
    <figure class="np-photo">
      <div class="np-img"><img src="${pg.photo.src}" alt="" onerror="this.remove()"></div>
      <figcaption>${esc(pg.photo.caption)}</figcaption>
    </figure>` : "";
  const cols = (pg.columns || []).map((c) => `<section><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></section>`).join("");
  const notices = pg.notices ? `<aside class="np-notices"><h4>Notices</h4>${pg.notices.map((n) => `<p>${esc(n).replace(/▇+/g, (m) => `<span class="np-redact">${m}</span>`)}</p>`).join("")}</aside>` : "";
  return `
    <header class="np-mast">
      <div class="np-ear">${esc(ed.ears[0])}</div>
      <h1>The Brightline Times</h1>
      <div class="np-ear">${esc(ed.ears[1])}</div>
    </header>
    <div class="np-dateline"><span>${esc(ed.day)}</span><span>${esc(ed.edition)}</span><span>${esc(pg.label)}</span><span>${esc(ed.price)}</span></div>
    <div class="np-kicker">${esc(pg.kicker)}</div>
    <h2 class="np-head">${esc(pg.headline)}</h2>
    <div class="np-deck">${esc(pg.deck)}</div>
    <div class="np-body${pg.photo ? " has-photo" : ""}">
      ${photo}
      <div class="np-lead">${pg.lead.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
    </div>
    <div class="np-cols">${cols}${notices}</div>
    <div class="np-foot"><span>${i > 0 ? "← previous page" : ""}</span><span>${i + 1} / ${ed.pages.length}</span><span>${i < ed.pages.length - 1 ? "next page →" : "Esc: fold it away"}</span></div>`;
}

export function openNewspaper(id = "journey", done) {
  if (reopen("Newspaper")) return;
  const ed = EDITIONS[id];
  const el = document.createElement("div");
  el.id = "newspaper";
  el.innerHTML = `<div class="np-wrap"><div class="np-sheet"><div class="np-ink"></div></div></div>`;
  ensureInkFilter();
  const wrap = el.querySelector(".np-wrap"), sheet = el.querySelector(".np-sheet"), ink = el.querySelector(".np-ink");
  const rnd = seeded();
  sheet.style.clipPath = tornClip(rnd);
  sheet.style.backgroundImage = [
    ...foxing(rnd), MOTTLE, GRAIN,
    // a coffee ring, a tea-coloured stain
    "radial-gradient(circle at 87% 80%, transparent 40px, rgba(48,56,58,.34) 41px, rgba(48,56,58,.14) 45px, transparent 48px)",
    "radial-gradient(ellipse 160px 110px at 12% 24%, rgba(60,70,72,.26), transparent 70%)",
    // darker, browner towards the edges
    "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(22,28,32,.62) 100%)",
  ].join(",");
  let i = 0;
  const show = () => { ink.innerHTML = pageHTML(ed, ed.pages[i], i); wrap.classList.remove("turn"); void wrap.offsetWidth; wrap.classList.add("turn"); };
  const key = (e) => {
    if (!live(el)) return;
    e.stopPropagation();
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "l" || e.key === "Enter") { e.preventDefault(); if (i < ed.pages.length - 1) { i++; show(); } else close(); }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "h") { e.preventDefault(); if (i > 0) { i--; show(); } }
    else if (e.key === "Escape" || e.key === "f" || e.key === "F") { e.preventDefault(); close(); }
  };
  const close = () => {
    window.removeEventListener("keydown", key, true);
    el.remove(); open = null; done?.();
  };
  el.addEventListener("pointerdown", (e) => {          // tap the footer to turn the page
    const f = e.target.closest(".np-foot > span"); if (!f) return;
    const k = [...f.parentNode.children].indexOf(f);
    if (k === 0 && i > 0) { i--; show(); } else if (k === 2) { if (i < ed.pages.length - 1) { i++; show(); } else close(); }
  });
  window.addEventListener("keydown", key, true);
  mount({ el, label: "Newspaper", close });
  show();
}

// --- Ines's notebook: her own relay notes, never filed. Handwritten, lined paper, a page torn out. ------
import "@fontsource/caveat/400.css";
const NOTEBOOK = [
  [ "Relay log. Mine, not theirs.",
    "Day 2,170. 03:05 again. Half an hour, then gone. A login from the weather station, which has been dead for years. Not weather. Not the cable.",
    "Day 2,174. It only comes on the nights the passenger list goes in. Write it down anyway.",
    "Day 2,181. Someone on this island knows the relay better than I do." ],
  [ "Day 2,185. Filed the anomaly report. Kept this one.",
    "Day 2,188. They've moved me. Department 4-C. Nobody will say what 4-C does.",
    "For whoever comes after me: the lantern sticks in the cold. Hit it twice, gently.",
    "The small key: I never found the door." ],
];
export function openNotebook(done) {
  if (reopen("Notebook")) return;
  const el = document.createElement("div");
  el.id = "notebook";
  let i = 0;
  const show = () => {
    const last = i === NOTEBOOK.length - 1;
    el.innerHTML = `<div class="nb-page${last ? " torn" : ""}">${NOTEBOOK[i].map((l) => `<p>${esc(l)}</p>`).join("")}
      ${last ? `<div class="nb-torn">a page has been torn out</div>` : ""}
      <div class="nb-foot"><span>${i > 0 ? "← back" : ""}</span><span>${i + 1} / ${NOTEBOOK.length}</span><span>${last ? "Esc: close it" : "next →"}</span></div></div>`;
  };
  const key = (e) => {
    if (!live(el)) return;
    e.stopPropagation();
    if (e.key === "ArrowRight" || e.key === "Enter" || e.key === "d" || e.key === "l") { e.preventDefault(); if (i < NOTEBOOK.length - 1) { i++; show(); } else close(); }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "h") { e.preventDefault(); if (i > 0) { i--; show(); } }
    else if (e.key === "Escape" || e.key === "f" || e.key === "F") { e.preventDefault(); close(); }
  };
  const close = () => { window.removeEventListener("keydown", key, true); el.remove(); open = null; done?.(); };
  el.addEventListener("pointerdown", (e) => {
    const f = e.target.closest(".nb-foot > span"); if (!f) return;
    const k = [...f.parentNode.children].indexOf(f);
    if (k === 0 && i > 0) { i--; show(); } else if (k === 2) { if (i < NOTEBOOK.length - 1) { i++; show(); } else close(); }
  });
  window.addEventListener("keydown", key, true);
  mount({ el, label: "Notebook", close });
  show();
}

// --- The Low Tide's guest register: a card he fills in by hand, one line at a time ----------------------
// Printed in typewriter, written in his hand. Each line is checked when he presses Enter; a wrong one gets a
// note in the innkeeper's red pencil. Then he signs (Enter) and it's stamped. done(values) or done(null) (Esc).
const REGISTER = [
  { key: "name", label: "Name in full", ok: (v) => /elias/i.test(v), hint: "That's not the name on your card." },
  { key: "from", label: "Arriving from", ok: (v) => v.trim().length >= 2, hint: "Where from. They like to know." },
  { key: "purpose", label: "Purpose of visit", ok: (v) => v.trim().length >= 3, hint: "Everyone has a purpose. Write one down." },
  { key: "ref", label: "Dept. reference", ok: (v) => /7\s*-?\s*l/i.test(v), hint: "Your department reference. It's on your work order." },
  { key: "nights", label: "Nights", ok: (v) => /^\s*(1|one)\s*$/i.test(v), hint: "One night. That's what's booked." },
];
export function openRegister(done) {
  if (reopen("Register")) return;
  const el = document.createElement("div");
  el.id = "register";
  el.innerHTML = `<div class="rg-card"></div>`;
  const card = el.querySelector(".rg-card");
  const vals = {};
  let i = 0, note = "", signed = false;
  const render = () => {
    const rows = REGISTER.map((f, k) => {
      const line = k < i ? `<span class="rg-hand">${esc(vals[f.key])}</span>`
        : k === i ? `<input class="rg-in rg-hand" spellcheck="false" autocomplete="off" autocapitalize="off">` : "";
      return `<div class="rg-row${k === i ? " now" : ""}"><span class="rg-label">${esc(f.label)}</span><span class="rg-line">${line}</span></div>` +
        (k === i && note ? `<div class="rg-note">${esc(note)}</div>` : "");
    }).join("");
    const sign = i < REGISTER.length ? "" : signed ? `<span class="rg-hand rg-sig">Elias</span>` : `<span class="rg-wait">Enter: sign</span>`;
    card.innerHTML = `
      <div class="rg-top"><span>THE LOW TIDE · SALTGATE</span><span>No. 0417</span></div>
      <div class="rg-title">Guest Register</div>
      <div class="rg-sub">All guests to register on arrival. Copies forwarded as required.</div>
      ${rows}
      <div class="rg-row rg-signrow"><span class="rg-label">Signature</span><span class="rg-line">${sign}</span></div>
      ${signed ? `<div class="rg-stamp">LOGGED</div>` : ""}
      <div class="rg-foot">${signed ? "" : i < REGISTER.length ? "Write on the line, Enter for the next. Esc: put the pen down." : "Esc: put the pen down."}</div>`;
    const input = card.querySelector(".rg-in");
    if (input) { input.focus(); input.addEventListener("input", () => input.classList.remove("bad")); }
  };
  const key = (e) => {
    if (!live(el)) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return close(null); }
    if (e.key !== "Enter") return;                     // everything else is just writing
    e.preventDefault(); e.stopPropagation();
    if (signed) return;
    if (i >= REGISTER.length) {                        // sign it, stamp it, hand it back
      signed = true; render();
      setTimeout(() => close({ ...vals }), 1100);
      return;
    }
    const f = REGISTER[i], input = card.querySelector(".rg-in"), v = input?.value || "";
    if (!v.trim() || !f.ok(v)) { note = f.hint; render(); const n = card.querySelector(".rg-in"); n.value = v; n.classList.add("bad"); return; }
    vals[f.key] = v.trim(); note = ""; i++; render();
  };
  // the pen stays on the card: a click anywhere else (the game, the tabs) gives the line back its cursor
  const refocus = () => setTimeout(() => { if (live(el)) card.querySelector(".rg-in")?.focus(); }, 0);
  const close = (result) => {
    window.removeEventListener("keydown", key, true);
    window.removeEventListener("pointerup", refocus, true);
    el.remove(); open = null; done?.(result);
  };
  window.addEventListener("keydown", key, true);
  window.addEventListener("pointerup", refocus, true);
  mount({ el, label: "Register", close: () => close(null), onShow: refocus });
  render();
}

// --- a scrap of paper: the note the woman in the rain hands him. Pencil, no name. --------------------------
export function openNote(lines, aside = "", done) {
  if (reopen("Note")) return;
  const el = document.createElement("div");
  el.id = "papernote";
  el.innerHTML = `<div class="pn-scrap">${lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>${aside ? `<div class="pn-aside">${esc(aside)}</div>` : ""}<div class="pn-foot">Esc: fold it away</div>`;
  const key = (e) => {
    if (!live(el)) return;
    e.stopPropagation();
    if (["Escape", "Enter", "f", "F"].includes(e.key)) { e.preventDefault(); close(); }
  };
  const close = () => { window.removeEventListener("keydown", key, true); el.remove(); open = null; done?.(); };
  el.querySelector(".pn-foot").addEventListener("pointerdown", close);
  window.addEventListener("keydown", key, true);
  mount({ el, label: "Note", close });
}
