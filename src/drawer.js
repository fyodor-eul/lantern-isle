// The side panel (laptops: docked on the left, like VS Code's sidebar; phones: under the picture). Always open.
// Tabs: Tasks (his Brightline work orders) and Notes (his field notes), plus a third tab while a shop is open
// (the ticket counter, a kiosk, the departures board, a phone message): that panel shows in the sidebar's place.
// Tab switches between the tabs on a keyboard. Whatever he's reading or filling in (the newspaper, a notebook, a note,
// a form) opens as its own tab too, on top; it goes when he folds it away (or clicks another tab).
import { city, kbd } from "./city.js";
import { workOrders, fieldNotes, profile, phoneLog } from "./records.js";

const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const PHONE = matchMedia("(pointer: coarse)").matches;
let el = null, tab = "tasks", shown = new Set(), folded = new Set(), opened = new Set(), state = null, onRead = null, hidden = () => false, shop = () => null, closeShop = () => {}, extra = () => null, paper = () => null, reply = () => {}, phoneView = "messages", before = "tasks", lastHTML = "", lastPaper = null, lastTabs = "";

export const drawerOpen = () => !!el && !hidden();

// getState(): what records.js needs; read(ids): the notes he has now seen; hide(): nothing should show (the story cards);
// shopLabel(): the label of an open shop panel, or null; endShop(): close it (clicking Tasks / Notes)
// extraTab(): { id, label, el } for a tab whose page the game owns (the drill report), or null
// paperTab(): { id: "paper", label, el, close } for what he's reading / filling in, or null
export function setupDrawer({ getState, read, hide = () => false, shopLabel = () => null, endShop = () => {}, extraTab = () => null, paperTab = () => null, phoneReply = () => {} }) {
  state = getState; onRead = read; hidden = hide; shop = shopLabel; closeShop = endShop; extra = extraTab; paper = paperTab; reply = phoneReply;
  el = document.createElement("div");
  el.id = "drawer";
  el.innerHTML = `<div class="dw-tabs"></div><div class="dw-body"></div>` + (PHONE ? "" : `<div class="dw-foot">Tab: switch tabs</div>`);
  document.body.appendChild(el);
  el.addEventListener("pointerdown", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) {
      e.preventDefault();
      if (t.dataset.tab === "shop") return;                                     // (another tab leaves a paper open in its own tab)
      if (shop()) closeShop();
      show(t.dataset.tab); return;
    }
    const pv = e.target.closest("[data-pv]");        // the phone: Messages | Calls | Orders
    if (pv) { phoneView = pv.dataset.pv; show("phone"); return; }
    if (e.target.closest("[data-reply]")) { reply(); return; }   // answer the message that's waiting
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
    if (e.key === "Tab" && paper()?.el && tab === "paper") { e.preventDefault(); return; }   // reading / writing: Tab does nothing
    if (e.key !== "Tab" || hidden() || shop() || e.target?.closest?.("#terminal-panel, input, textarea")) return;   // Tab completes in the terminal
    e.preventDefault();
    const order = ["tasks", "notes", "profile", "phone", ...(extra() ? [extra().id] : []), ...(paper() ? ["paper"] : [])];
    show(order[(order.indexOf(tab) + 1) % order.length] || "tasks");
  }, true);
  setTimeout(() => { show("tasks"); setInterval(() => render(), 300); }, 0);   // after the game's own setup has run
}

// jump to a tab (e.g. a new note)
export function showTab(which) { show(which); }

function show(which) {
  if (which === "paper" && tab !== "paper") before = tab;
  tab = which;
  render(true);
  const body = el.querySelector(".dw-body");
  body.scrollTop = tab === "notes" || (tab === "phone" && phoneView === "messages") ? 1e6 : 0;   // newest at the bottom                               // notes: newest at the bottom
  const cur = tab === "tasks" && body.querySelector(".dw-o.open");          // tasks: the current one in view
  if (cur) body.scrollTop = Math.max(0, cur.offsetTop - body.offsetTop - 8);
}

// the tab bar: Tasks | Notes (+ the game's extra tab) (+ the open shop) (+ what he's reading)
function tabBar(label, x, p) {
  return `<button data-tab="tasks" class="${!label && tab === "tasks" ? "on" : ""}">Tasks</button>` +
    `<button data-tab="notes" class="${!label && tab === "notes" ? "on" : ""}">Notes</button>` +
    `<button data-tab="profile" class="${!label && tab === "profile" ? "on" : ""}">Profile</button>` +
    `<button data-tab="phone" class="${!label && tab === "phone" ? "on" : ""}">Phone${phoneUnread() ? '<i class="dw-dot"></i>' : ""}</button>` +
    (x ? `<button data-tab="${x.id}" class="${!label && tab === x.id ? "on" : ""}">${esc(x.label)}</button>` : "") +
    (label ? `<button data-tab="shop" class="on">${esc(label)}</button>` : "") +
    (p ? `<button data-tab="paper" class="paper${!label && tab === "paper" ? " on" : ""}">${esc(p.label)}</button>` : "") +
    `<span class="dw-meta">${city.clock()} · ₡${city.money}</span>`;
}

function render(force = false) {
  if (!el) return;
  el.classList.toggle("open", !hidden());
  const s = state(), label = shop(), x = extra(), p = paper();
  if (p && p.el !== lastPaper && tab !== "paper") { before = tab; tab = "paper"; }      // something new to read: on top
  lastPaper = p?.el || null;
  if (!p && tab === "paper") tab = before;                                             // folded away: back where he was
  p?.setActive(tab === "paper" && !label);                                                       // left in its tab: the game gets the keys back
  if (tab !== "tasks" && tab !== "notes" && tab !== "profile" && tab !== "phone" && tab !== "paper" && (!x || x.id !== tab)) tab = "tasks";   // the extra tab went away
  const page = p && tab === "paper" && !label ? p : x && tab === x.id ? x : null;
  if (page) {                                                                          // a page the game owns: mounted, not rebuilt
    const tabsX = tabBar(label, x, p);
    if (tabsX !== lastTabs) { el.querySelector(".dw-tabs").innerHTML = tabsX; lastTabs = tabsX; }
    el.classList.toggle("shop", !!label);
    const foot = el.querySelector(".dw-foot");
    if (foot) foot.textContent = p ? (p.label === "Register" ? "Enter: next line · Esc: put the pen down" : "←/→: turn · Esc: fold it away") : "Tab: switch tabs";
    const body = el.querySelector(".dw-body");
    if (body.firstChild !== page.el || body.childNodes.length !== 1) { body.innerHTML = ""; body.appendChild(page.el); body.scrollTop = 0; lastHTML = ""; }
    return;
  }
  const tabs = tabBar(label, x, p);
  const foot = el.querySelector(".dw-foot"); if (foot && foot.textContent !== "Tab: switch tabs") foot.textContent = "Tab: switch tabs";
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
  } else if (tab === "phone") {
    html = phonePage(s);
  } else if (tab === "profile") {
    const p = profile(s);
    const rows = (list) => list.map(([k, v]) => `<div class="pf-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    html = `<div class="pf-card"><div class="pf-head"><span>BRIGHTLINE · PERSONNEL</span><span>P-1</span></div>` +
      `<div class="pf-top"><div class="pf-photo"><img src="/portraits/keeper.png" alt=""></div>` +
      `<div class="pf-id"><div class="pf-name">ELIAS</div><div class="pf-sub">Relay lineman · Hall 7</div><div class="pf-stamp">ALWAYS ON</div></div></div>` +
      `<h5>Record</h5>${rows(p.record.filter(([k]) => k !== "Name" && k !== "Consent"))}` +
      `<h5>Now</h5>${rows(p.now)}` +
      `<h5>Conduct</h5>${p.conduct.map((t) => `<p class="pf-c">${esc(t)}</p>`).join("")}` +
      `<h5>Supervisor's remark</h5><p class="pf-remark">“${esc(p.remark)}”</p></div>`;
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
    if ((tab === "notes" || (tab === "phone" && phoneView === "messages")) && atEnd) body.scrollTop = 1e6;
  }
}

// --- the Phone tab: Brightline's messages, his calls, the work orders. A red dot on the tab: something unread ---------
function phoneUnread() {
  try { const s = state(), seen = city.flags.phoneSeen || []; return phoneLog(s).some((m) => m.kind !== "out" && !seen.includes(m.id)); }
  catch { return false; }
}
function phonePage(s) {
  const log = phoneLog(s), seen = city.flags.phoneSeen || [];
  const fresh = (m) => m.kind !== "out" && !seen.includes(m.id);
  const nMsg = log.filter((m) => m.kind !== "call" && fresh(m)).length, nCall = log.filter((m) => m.kind === "call" && fresh(m)).length;
  const sub = (id, t, n) => `<button data-pv="${id}" class="${phoneView === id ? "on" : ""}">${t}${n ? ` <b>${n}</b>` : ""}</button>`;
  let body;
  if (phoneView === "messages") {
    const msgs = log.filter((m) => m.kind !== "call");
    body = `<div class="ph-from">BRIGHTLINE</div>` + msgs.map((m) =>
      `<div class="ph-msg ${m.kind}${fresh(m) ? " new" : ""}"><div class="ph-text">${esc(m.text)}</div><div class="ph-time">${esc(m.time)}${m.kind === "out" ? " · sent" : ""}</div>` +
      (m.wait ? `<button class="ph-reply" data-reply>Reply</button>` : "") + `</div>`).join("");
  } else if (phoneView === "calls") {
    const calls = log.filter((m) => m.kind === "call");
    body = calls.length ? calls.map((m) => { const [who, ...rest] = m.text.split(" · ");
      return `<div class="ph-call${fresh(m) ? " new" : ""}"><span>↙ ${esc(who)}<small>${esc(rest.join(" · "))}</small></span><span>${esc(m.time)}</span></div>`; }).join("")
      : `<div class="ph-empty">No calls.</div>`;
  } else {
    body = workOrders(s).map((o) => `<div class="ph-order ${o.state}"><div class="t"><span>${o.state === "open" ? "○" : "●"} ${esc(o.title)}</span>` +
      `<span>${o.state.toUpperCase()}</span></div><div class="d">${esc(o.detail)}</div></div>`).join("");
  }
  // what's showing has been seen (after a moment): the dots go
  const show = log.filter((m) => fresh(m) && (phoneView === "calls" ? m.kind === "call" : phoneView === "messages" ? m.kind !== "call" : false));
  if (show.length) setTimeout(() => { if (tab === "phone") { city.flags.phoneSeen = [...new Set([...(city.flags.phoneSeen || []), ...show.map((m) => m.id)])]; onRead?.(city.read || []); } }, 2000);
  return `<div class="ph"><div class="ph-top"><div class="ph-bar"><span>BRIGHTLINE · 7-L/0312</span><span>${city.clock()} · ₡${city.money}</span></div>` +
    `<div class="ph-sub">${sub("messages", "Messages", nMsg)}${sub("calls", "Calls", nCall)}${sub("orders", "Orders", 0)}</div></div>` +
    `<div class="ph-body">${body}</div></div>`;
}
export function showPhone(view = "messages") { phoneView = view; show("phone"); }
