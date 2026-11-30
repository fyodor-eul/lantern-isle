// The side panel (laptops: docked on the left, like VS Code's sidebar; phones: under the picture). Always open.
// Tabs: Tasks (his Brightline work orders) and Notes (his field notes), plus a third tab while a shop is open
// (the ticket counter, a kiosk, the departures board, a phone message): that panel shows in the sidebar's place.
// Tab switches between the tabs on a keyboard.
import { city, kbd } from "./city.js";
import { workOrders, fieldNotes } from "./records.js";

const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const PHONE = matchMedia("(pointer: coarse)").matches;
let el = null, tab = "tasks", shown = new Set(), folded = new Set(), opened = new Set(), state = null, onRead = null, hidden = () => false, shop = () => null, closeShop = () => {}, extra = () => null, lastHTML = "", lastTabs = "";

export const drawerOpen = () => !!el && !hidden();

// getState(): what records.js needs; read(ids): the notes he has now seen; hide(): nothing should show (the story cards);
// shopLabel(): the label of an open shop panel, or null; endShop(): close it (clicking Tasks / Notes)
// extraTab(): { id, label, el } for a tab whose page the game owns (the drill report), or null
export function setupDrawer({ getState, read, hide = () => false, shopLabel = () => null, endShop = () => {}, extraTab = () => null }) {
  state = getState; onRead = read; hidden = hide; shop = shopLabel; closeShop = endShop; extra = extraTab;
  el = document.createElement("div");
  el.id = "drawer";
  el.innerHTML = `<div class="dw-tabs"></div><div class="dw-body"></div>` + (PHONE ? "" : `<div class="dw-foot">Tab: switch tabs</div>`);
  document.body.appendChild(el);
  el.addEventListener("pointerdown", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { e.preventDefault(); if (t.dataset.tab !== "shop") { if (shop()) closeShop(); show(t.dataset.tab); } return; }
    const st = e.target.closest("[data-step]");      // a step: open / close its explanation
    if (st) { const k = st.dataset.step; opened.has(k) ? opened.delete(k) : opened.add(k); render(true); return; }
    const o = e.target.closest("[data-order]");      // open / close an order's list (open orders start open)
    if (o) {
      const id = o.dataset.order, isOpen = o.dataset.state === "open";
      const set = isOpen ? folded : shown;
      set.has(id) ? set.delete(id) : set.add(id); render(true);
    }
  });
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || hidden() || shop() || e.target?.closest?.("#terminal-panel, input, textarea")) return;   // Tab completes in the terminal
    e.preventDefault();
    const order = ["tasks", "notes", ...(extra() ? [extra().id] : [])];
    show(order[(order.indexOf(tab) + 1) % order.length] || "tasks");
  }, true);
  setTimeout(() => { show("tasks"); setInterval(() => render(), 300); }, 0);   // after the game's own setup has run
}

// jump to a tab (e.g. a new note)
export function showTab(which) { show(which); }

function show(which) {
  tab = which;
  render(true);
  const body = el.querySelector(".dw-body");
  body.scrollTop = tab === "notes" ? 1e6 : 0;                               // notes: newest at the bottom
  const cur = tab === "tasks" && body.querySelector(".dw-o.open");          // tasks: the current one in view
  if (cur) body.scrollTop = Math.max(0, cur.offsetTop - body.offsetTop - 8);
}

// the tab bar: Tasks | Notes (+ the game's extra tab) (+ the open shop)
function tabBar(label, x) {
  return `<button data-tab="tasks" class="${!label && tab === "tasks" ? "on" : ""}">Tasks</button>` +
    `<button data-tab="notes" class="${!label && tab === "notes" ? "on" : ""}">Notes</button>` +
    (x ? `<button data-tab="${x.id}" class="${!label && tab === x.id ? "on" : ""}">${esc(x.label)}</button>` : "") +
    (label ? `<button data-tab="shop" class="on">${esc(label)}</button>` : "") +
    `<span class="dw-meta">${city.clock()} · ₡${city.money}</span>`;
}

function render(force = false) {
  if (!el) return;
  el.classList.toggle("open", !hidden());
  const s = state(), label = shop(), x = extra();
  if (tab !== "tasks" && tab !== "notes" && (!x || x.id !== tab)) tab = "tasks";        // the extra tab went away
  if (x && tab === x.id) {                                                             // the game's own page: mounted, not rebuilt
    const tabsX = tabBar(label, x);
    if (tabsX !== lastTabs) { el.querySelector(".dw-tabs").innerHTML = tabsX; lastTabs = tabsX; }
    el.classList.toggle("shop", !!label);
    const body = el.querySelector(".dw-body");
    if (body.firstChild !== x.el || body.childNodes.length !== 1) { body.innerHTML = ""; body.appendChild(x.el); lastHTML = ""; }
    return;
  }
  const tabs = tabBar(label, x);
  if (tabs !== lastTabs) { el.querySelector(".dw-tabs").innerHTML = tabs; lastTabs = tabs; }
  el.classList.toggle("shop", !!label);
  let html;
  if (tab === "tasks") {
    html = workOrders(s).map((o) => {
      const open = o.state === "open", expanded = open ? !folded.has(o.id) : shown.has(o.id);
      const next = o.steps.findIndex((t) => !t.done);
      const steps = o.steps.map((t, i) => {
        const k = `${o.id}:${i}`, on = opened.has(k), cls = t.done ? "ok" : i === next && open ? "now" : "todo";
        if (!t.info) return `<li class="${cls}"><i></i><span>${esc(t.label)}</span></li>`;
        return `<li class="${cls} more${on ? " on" : ""}" data-step="${k}"><i></i><span>${esc(t.label)}</span><b class="cv">${on ? "▾" : "▸"}</b></li>` +
          (on ? `<li class="info">${kbd(t.info)}</li>` : "");
      }).join("");
      const count = o.steps.length ? `<span class="n">${o.steps.filter((t) => t.done).length}/${o.steps.length}</span>` : "";
      return `<div class="dw-o ${o.state}"><div class="t" data-order="${o.id}" data-state="${o.state}">` +
        `<span><b class="cv">${expanded ? "▾" : "▸"}</b><i class="dot"></i>${esc(o.title)}</span><span class="st">${count}${o.state.toUpperCase()}</span></div>` +
        (expanded ? `<div class="d">${esc(o.detail)}</div>${steps ? `<ul class="steps">${steps}</ul>` : ""}` : "") + `</div>`;
    }).join("");
  } else {
    const notes = fieldNotes(s), fresh = new Set(notes.map((n) => n.id).filter((i) => !(city.read || []).includes(i)));
    const threads = [];
    for (const n of notes) { let t = threads.find((x) => x.name === n.thread); if (!t) threads.push(t = { name: n.thread, items: [] }); t.items.push(n); }
    html = `<div class="fn-paper"><div class="fn-head"><span>FIELD NOTES</span><span>7-L/0312</span></div>` +
      threads.map((t) => `<h4>${esc(t.name)}</h4>${t.items.map((n) => `<p${fresh.has(n.id) ? ' class="new"' : ""}>${esc(n.text)}</p>`).join("")}`).join("") +
      `</div>`;
    if (fresh.size && !label) setTimeout(() => onRead?.(notes.map((n) => n.id)), 2500);    // seen: the red dots go next time
  }
  if (force || html !== lastHTML) {
    const body = el.querySelector(".dw-body"), atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 4;
    body.innerHTML = html; lastHTML = html;
    if (tab === "notes" && atEnd) body.scrollTop = 1e6;
  }
}
