// Phones (portrait): the game picture on top, text and touch controls underneath,
// and at Mabel's terminal an extra key row above the phone keyboard.
// Desktop is untouched: nothing here runs unless the main pointer is a finger.
import { city, ITEMS, SLOTS } from "./city.js";

export const MOBILE = matchMedia("(pointer: coarse)").matches;

// the game listens for real key presses, so the buttons send the same ones
function key(type, k, keyCode) {
  const e = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true });
  Object.defineProperty(e, "keyCode", { get: () => keyCode });
  Object.defineProperty(e, "which", { get: () => keyCode });
  window.dispatchEvent(e);
}
const press = (k, code) => { key("keydown", k, code); key("keyup", k, code); };

export function setupTouch({ term, emulator, ui }) {
  if (!MOBILE) return;
  document.body.classList.add("mobile");

  // --- under the picture: what to do, the hotbar, the buttons --------------------------------
  const bar = document.createElement("div");
  bar.id = "mbar";
  bar.innerHTML = `
    <div id="mtext"><div class="obj"></div><div class="note"></div></div>
    <div id="mhot">${Array.from({ length: SLOTS }, (_, i) => `<button data-slot="${i}"><b>${i + 1}</b><img alt=""><i></i></button>`).join("")}</div>
    <div id="mpad">
      <div class="walk"><button data-hold="ArrowLeft,37">◀</button><button data-hold="ArrowUp,38">▲</button><button data-hold="ArrowDown,40">▼</button><button data-hold="ArrowRight,39">▶</button></div>
      <div class="acts"><button data-key="i,73">I</button><button data-key="e,69">E</button><button data-key="Escape,27">✕</button>
        <button data-key=" ,32">jump</button></div>
    </div>`;
  document.body.appendChild(bar);

  // hold ◀ ▶ ▲ ▼ to walk: down while the finger is on the button, up when it lifts or slides off
  for (const b of bar.querySelectorAll("[data-hold]")) {
    const [k, c] = b.dataset.hold.split(",");
    let down = false;
    const up = () => { if (down) { down = false; b.classList.remove("on"); key("keyup", k, +c); } };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); down = true; b.classList.add("on"); key("keydown", k, +c); });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up);
  }
  for (const b of bar.querySelectorAll("[data-key]")) {
    const [k, c] = b.dataset.key.split(",");
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(k, +c); });
  }
  // hotbar: tap = hold it, double-tap = use it (what F does on a keyboard), tap what he's holding = put it away.
  // Putting away waits a moment, in case that tap is the first half of a double-tap.
  let last = null, pending = null;
  for (const b of bar.querySelectorAll("[data-slot]")) {
    const i = +b.dataset.slot, n = i + 1;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const now = performance.now();
      if (last && last.i === i && now - last.t < 350) {          // the second tap: use it
        clearTimeout(pending); pending = null; last = null;
        if (city.sel !== i) press(String(n), 48 + n);
        press("f", 70);
        return;
      }
      last = { i, t: now };
      clearTimeout(pending); pending = null;
      if (city.sel !== i) press(String(n), 48 + n);               // hold it now
      else pending = setTimeout(() => { pending = null; if (city.sel === i) press(String(n), 48 + n); }, 350);   // put it away
    });
  }

  // tap the story box, the newspaper or the notebook to go on (= Enter). On the newspaper a drag scrolls
  // the page instead, so only a short tap that didn't move counts.
  let tap = null;
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, a, #cpanel, #terminal-panel, #mbar, #mkeys")) return;
    if (e.target.closest("#newspaper")) { tap = { x: e.clientX, y: e.clientY, t: performance.now() }; return; }
    if (e.target.closest("#dialog, #notebook")) { e.preventDefault(); press("Enter", 13); }
  });
  document.addEventListener("pointerup", (e) => {
    if (!tap) return;
    const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y), quick = performance.now() - tap.t < 300;
    tap = null;
    if (moved < 8 && quick && e.target.closest("#newspaper")) press("Enter", 13);
  });
  document.addEventListener("pointercancel", () => { tap = null; });

  // --- keep the text and hotbar under the picture up to date ---------------------------------
  const obj = bar.querySelector(".obj"), note = bar.querySelector(".note");
  const slots = [...bar.querySelectorAll("[data-slot]")];
  setInterval(() => {
    const sc = window.game?.scene?.getScene?.("room");
    if (sc?.sys?.isActive()) {
      if (sc.hudObj) { sc.hudObj.setAlpha(0); sc.hudClock?.setAlpha(0); }        // shown below, in readable text instead
      obj.textContent = sc.hudObj?.text || "";
      const clock = sc.hudClock?.text?.replace(/\s+/g, " ").trim();
      obj.dataset.clock = clock || "";
      note.textContent = sc.toastText && sc.toastText.alpha > 0.3 ? sc.toastText.text : "";
      for (const h of sc.hotbar || []) for (const o of Object.values(h)) o.setAlpha?.(0);
      for (const t of sc.hotbarNums || []) t.setAlpha(0);
    }
    slots.forEach((b, i) => {
      const id = city.slots[i], has = id && city.has(id);
      const img = b.querySelector("img");
      if (has) { if (!img.src.endsWith(`/items/${id}.png`)) img.src = `/items/${id}.png`; img.style.visibility = "visible"; }
      else img.style.visibility = "hidden";
      b.querySelector("i").textContent = has && city.inv[id] > 1 ? city.inv[id] : "";
      b.title = has ? ITEMS[id]?.name || id : "";
      b.classList.toggle("held", i === city.sel);
    });
  }, 150);

  // --- Mabel's terminal: full width, sized to what the keyboard leaves, extra keys above it ---
  const keys = document.createElement("div");
  keys.id = "mkeys";
  const SEND = { Tab: "\t", Esc: "\x1b", "^C": "\x03", "^O": "\x0f", "^X": "\x18", "↑": "\x1b[A", "↓": "\x1b[B", "←": "\x1b[D", "→": "\x1b[C", "|": "|", "/": "/", "-": "-", "~": "~" };
  keys.innerHTML = Object.keys(SEND).map((k) => `<button data-send="${k}">${k}</button>`).join("") + `<button data-close>Close</button>`;
  document.body.appendChild(keys);
  for (const b of keys.querySelectorAll("button")) {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();                                   // keep the keyboard up
      if (b.dataset.close !== undefined) { ui.close(); return; }
      emulator.serial0_send(SEND[b.dataset.send]);
      term.focus();
    });
  }
  term.options.fontSize = 12;
  const panel = document.getElementById("terminal-panel");
  const fit = () => {
    const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    const open = !panel.classList.contains("hidden");
    document.body.classList.toggle("typing", open);
    if (!open) return;
    const KEYS_H = 44;
    panel.style.top = `${top}px`;
    panel.style.height = `${h - KEYS_H}px`;
    keys.style.top = `${top + h - KEYS_H}px`;
    const cw = 12 * 0.6, ch = 12 * 1.18;                    // one character of 12 px monospace
    const cols = Math.max(30, Math.floor((panel.clientWidth - 20) / cw));
    const rows = Math.max(6, Math.floor((h - KEYS_H - 30 - (document.getElementById("tstrip")?.offsetHeight || 0)) / ch));
    if (cols !== term.cols || rows !== term.rows) term.resize(cols, rows);
  };
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  new MutationObserver(fit).observe(panel, { attributes: true, attributeFilter: ["class"] });
}
