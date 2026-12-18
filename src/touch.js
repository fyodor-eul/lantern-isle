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
      <div class="stick" aria-label="walk"><div class="ring"></div><div class="knob"></div></div>
      <div class="acts"><button data-key="i,73">I</button><button data-key="e,69">E</button><button data-key="Escape,27">✕</button>
        <button data-key=" ,32">jump</button></div>
    </div>`;
  document.body.appendChild(bar);

  // the joystick: put a thumb on it and push. Left/right walks, up/down steps along the lane (and up/down the
  // stairs); pushed right out to the rim, he runs (Shift). It presses and releases the same arrow keys a keyboard
  // would, so the game needs nothing new. Let go and the knob springs back: everything is released.
  const stick = bar.querySelector(".stick"), knob = stick.querySelector(".knob");
  const KEYS = { left: ["ArrowLeft", 37], right: ["ArrowRight", 39], up: ["ArrowUp", 38], down: ["ArrowDown", 40], run: ["Shift", 16] };
  const held = new Set();
  const want = (set) => {
    for (const k of Object.keys(KEYS)) {
      const on = set.has(k);
      if (on && !held.has(k)) { held.add(k); key("keydown", ...KEYS[k]); }
      else if (!on && held.has(k)) { held.delete(k); key("keyup", ...KEYS[k]); }
    }
  };
  let sid = null, cx = 0, cy = 0;
  const R = () => stick.clientWidth * 0.36;                  // how far the knob can travel
  const move = (e) => {
    const r = R(); let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > r) { dx *= r / d; dy *= r / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const nx = dx / r, ny = dy / r, set = new Set();
    if (nx < -0.3) set.add("left"); else if (nx > 0.3) set.add("right");
    if (ny < -0.45) set.add("up"); else if (ny > 0.45) set.add("down");
    if (Math.abs(nx) > 0.9) set.add("run");                   // shoved to the side: running
    stick.classList.toggle("run", set.has("run"));
    want(set);
  };
  const release = () => {
    if (sid === null) return;
    sid = null; knob.style.transform = ""; stick.classList.remove("on", "run"); want(new Set());
  };
  stick.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    stick.setPointerCapture?.(e.pointerId);
    sid = e.pointerId;
    const b = stick.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2;
    stick.classList.add("on"); move(e);
  });
  stick.addEventListener("pointermove", (e) => { if (e.pointerId === sid) move(e); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(ev, (e) => { if (e.pointerId === sid) release(); });
  window.addEventListener("blur", release);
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
    if (e.target.closest("#dialog, #notebook, #note") && !e.target.closest("#note-input")) { e.preventDefault(); press("Enter", 13); }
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
      // no objective line in this room (the lighthouse): the side panel moves up to the picture, no black gap.
      // (A message then floats over the top of the panel instead, so nothing jumps.)
      document.body.classList.toggle("mtext-empty", !obj.textContent && !obj.dataset.clock);
      for (const h of sc.hotbar || []) for (const o of Object.values(h)) o.setAlpha?.(0);
      for (const t of sc.hotbarNums || []) t.setAlpha(0);
    }
    slots.forEach((b, i) => {
      const id = city.slots[i], has = id && city.has(id);
      const img = b.querySelector("img");
      if (has) { if (!img.src.endsWith(`items/${id}.png`)) img.src = `items/${id}.png`; img.style.visibility = "visible"; }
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
  keys.innerHTML = `<button data-paste>Paste</button>` +
    Object.keys(SEND).map((k) => `<button data-send="${k}">${k}</button>`).join("") + `<button data-close>Close</button>`;
  document.body.appendChild(keys);
  // a close button you can always see, top right of the terminal (the key row's Close can scroll out of sight)
  const tclose = document.createElement("button");
  tclose.id = "tclose"; tclose.type = "button"; tclose.textContent = "✕"; tclose.setAttribute("aria-label", "Close the terminal");
  tclose.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); ui.close(); });
  document.getElementById("terminal-panel").appendChild(tclose);
  // ⤢ / ⤡: the terminal as a see-through window over the game picture (the game runs on behind it, and the panel
  // below stays: the shift log, the case, the hotbar), or the whole screen for long output
  const tmode = document.createElement("button");
  tmode.id = "tmode"; tmode.type = "button"; tmode.setAttribute("aria-label", "Terminal size");
  let split = (() => { try { return localStorage.getItem("qh-term") !== "full"; } catch { return true; } })();
  tmode.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    split = !split;
    try { localStorage.setItem("qh-term", split ? "split" : "full"); } catch {}
    fit();
  });
  document.getElementById("terminal-panel").appendChild(tmode);
  tmode.addEventListener("touchend", (e) => e.preventDefault(), { passive: false });   // keep the keyboard up
  // Paste: what the phone's clipboard holds (it may ask once), else what was last copied from the terminal, else a
  // box to paste into by hand. The text goes in as if typed; nothing runs until Enter.
  let clip = "";                                           // the last thing copied from the terminal (below)
  const pasteIn = async () => {
    let text = "";
    try { text = await navigator.clipboard.readText(); } catch { /* not allowed here */ }
    if (!text) text = clip;
    if (!text) text = window.prompt("Paste here:") || "";
    if (text) term.paste(text.replace(/\r?\n$/, ""));      // (a trailing newline would run it: leave that to him)
    term.focus();
  };
  // iPhones: a tap on a button moves the focus off the terminal (at the tap's "click") and the keyboard drops.
  // Cancelling the end of a tap stops that click, so the focus stays (the buttons work on their pointer events);
  // a drag along the row isn't cancelled, so the row still scrolls. If the terminal lost the focus anyway, the end
  // of a real tap is a moment iOS allows to raise the keyboard: give it back.
  const keepKeyboard = (el) => {
    let x0 = 0, y0 = 0;
    el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0];
      if (!e.target.closest("button") || e.target.closest("[data-close], [data-a=x]")) return;
      if (Math.hypot(t.clientX - x0, t.clientY - y0) > 10) return;           // a drag: the row scrolled
      e.preventDefault();
      if (document.body.classList.contains("typing") && document.activeElement !== term.textarea) term.focus();
    }, { passive: false });
  };
  keepKeyboard(keys);
  keys.querySelector("[data-paste]").addEventListener("pointerup", (e) => { e.preventDefault(); pasteIn(); });
  for (const b of keys.querySelectorAll("button")) {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();                                   // keep the keyboard up
      if (b.dataset.paste !== undefined) return;            // (on pointerup: reading the clipboard needs a finished tap)
      if (b.dataset.close !== undefined) { ui.close(); return; }
      emulator.serial0_send(SEND[b.dataset.send]);
      term.focus();
    });
  }
  // bigger type than the screen is wide: the terminal keeps 80 columns (what commands expect) and the screen
  // scrolls sideways under it, following the cursor as he types. Swipe left/right to read a long line.
  const FONT = 15, MIN_COLS = 80;
  term.options.fontSize = FONT;
  term.options.cursorStyle = "bar";                      // a thin line, like a phone's text cursor
  term.options.cursorWidth = 2;
  // see-through: the room shows behind the text (style.css: --term-dim, the blur, the dark edge on the letters)
  term.options.allowTransparency = true;
  term.options.theme = { ...term.options.theme, background: "rgba(0,0,0,0)" };
  const panel = document.getElementById("terminal-panel");
  const backdrop = document.createElement("div");
  backdrop.id = "tbackdrop";
  document.body.appendChild(backdrop);
  let shotTimer = null;
  const shoot = () => window.game?.renderer?.snapshot?.((img) => { if (img?.src) backdrop.style.backgroundImage = `url("${img.src}")`; });
  const startBackdrop = () => { if (shotTimer) return; shoot(); shotTimer = setInterval(shoot, 1500); backdrop.classList.add("on"); };
  const stopBackdrop = () => { clearInterval(shotTimer); shotTimer = null; backdrop.classList.remove("on"); };
  let lastLayout = "";
  const fit = () => {
    const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    const open = !panel.classList.contains("hidden");
    document.body.classList.toggle("typing", open);
    // behind the see-through terminal: a picture of the game as it is now, filling the screen (taken when the
    // terminal opens, then every second and a half, so the lantern and the people still move behind the text)
    const gameEl = document.getElementById("game"), drawerEl = document.getElementById("drawer");
    const unpin = () => { gameEl.style.top = ""; drawerEl.style.top = drawerEl.style.bottom = drawerEl.style.height = ""; };
    if (!open) { stopBackdrop(); document.body.classList.remove("tsplit"); unpin(); lastLayout = ""; return; }
    if (split) stopBackdrop(); else startBackdrop();
    const KEYS_H = 44;
    const room = h - KEYS_H;
    document.body.classList.toggle("tsplit", split);
    tmode.textContent = split ? "⤢" : "⤡";
    let ph = room;
    if (split) {
      // over the game: the screen stays put and everything fits in what the keyboard leaves. Top: the game picture
      // (it follows the visible area, so iOS moving the page for an answer box can't slide it away) with the
      // terminal over it. Under it: the side panel (shift log, case), down to the extra keys. The objective line
      // and the hotbar step aside while he's at the terminal.
      ph = Math.round(Math.min(innerWidth * 0.5625, room * 0.55));
      gameEl.style.top = `${top}px`;
      drawerEl.style.top = `${top + ph + 4}px`;
      drawerEl.style.bottom = "auto";
      drawerEl.style.height = `${Math.max(80, room - ph - 8)}px`;
      // the size changed (opened, keyboard up or down): the current line back into view in the panel
      const key = `${ph}|${room}`;
      if (key !== lastLayout) {
        lastLayout = key;
        requestAnimationFrame(() => drawerEl.querySelector("li.now")?.scrollIntoView({ block: "start" }));
      }
    } else unpin();
    panel.style.top = `${top}px`;
    panel.style.height = `${ph}px`;
    keys.style.top = `${top + h - KEYS_H}px`;
    const cw = FONT * 0.6, ch = FONT * 1.18;                // one character of the terminal's monospace
    const cols = Math.max(MIN_COLS, Math.floor((panel.clientWidth - 20) / cw));
    const rows = Math.max(4, Math.floor((ph - 20 - (document.getElementById("tstrip")?.offsetHeight || 0)) / ch));
    if (cols !== term.cols || rows !== term.rows) term.resize(cols, rows);
  };
  // an answer box tapped while the terminal is open: keep the page from scrolling (the layout above follows the
  // visible area instead), and bring the current line into view inside the panel
  document.addEventListener("focusin", (e) => {
    if (!document.body.classList.contains("tsplit") || !e.target.matches?.("input, textarea")) return;
    requestAnimationFrame(() => {
      if (window.scrollY) window.scrollTo(0, 0);
      fit();
      e.target.closest("li")?.scrollIntoView({ block: "nearest" });
    });
  });
  // no AutoFill, no word suggestions, no autocorrect on the game's answer boxes or the terminal (iOS took the case
  // answer for a name field and offered contacts). Safari ignores autocomplete="off" alone; a "search" name helps.
  const quiet = (el) => {
    if (el.dataset.quiet) return;
    el.dataset.quiet = "1";
    el.setAttribute("autocomplete", "off"); el.setAttribute("autocorrect", "off");
    el.setAttribute("autocapitalize", "off"); el.setAttribute("spellcheck", "false");
    if (el.tagName === "INPUT" && !el.name) el.name = "search_answer";
  };
  const quietAll = () => document.querySelectorAll("input:not([data-quiet]), textarea:not([data-quiet])").forEach(quiet);
  new MutationObserver(quietAll).observe(document.body, { childList: true, subtree: true });
  quietAll();
  let selecting = false;                                    // a long-press selection is under way (below)
  // swipe up/down to scroll back through the output (the screen itself only scrolls sideways). xterm can only move
  // by whole lines, so between lines the text is slid by hand (a transform on its screen) to follow the finger pixel
  // by pixel; a flick glides on with a long, soft slowdown like the phone's own lists; past the first or last line it
  // stretches a little and springs back. Built to feel like the sideways scroll, which is the phone's own.
  {
    const el = panel.querySelector(".crt-screen");
    const screen = () => document.querySelector("#terminal .xterm-screen");
    const lineH = () => (document.getElementById("terminal").offsetHeight || 1) / term.rows;
    let y0 = null, x0 = 0, axis = null, vel = 0, lastT = 0, frac = 0, over = 0, glide = 0;
    const paint = () => { const s = screen(); if (s) s.style.transform = frac || over ? `translateY(${(frac + over).toFixed(1)}px)` : ""; };
    // move the text by px (positive: finger going down, showing earlier lines)
    const move = (px, drag) => {
      const b = term.buffer.active, h = lineH();
      if (over && Math.sign(px) !== Math.sign(over)) {              // coming back from a stretch first
        const back = Math.sign(over) * Math.min(Math.abs(over), Math.abs(px));
        over -= back; px += back;
      }
      frac += px;
      while (frac >= h / 2 && b.viewportY > 0) { term.scrollLines(-1); frac -= h; }
      while (frac <= -h / 2 && b.viewportY < b.baseY) { term.scrollLines(1); frac += h; }
      // at the very top/bottom: what's left becomes a stretch, with resistance
      if ((frac > 0 && b.viewportY === 0) || (frac < 0 && b.viewportY === b.baseY)) {
        over = Math.max(-70, Math.min(70, over + frac * (drag ? 0.35 : 0.15))); frac = 0;
      }
      paint();
    };
    // let go: the half-line and any stretch ease back to rest
    const settle = () => {
      const f0 = frac, o0 = over, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - k, 3);
        frac = f0 * (1 - e); over = o0 * (1 - e); paint();
        if (k < 1) glide = requestAnimationFrame(step); else { frac = over = 0; paint(); }
      };
      glide = requestAnimationFrame(step);
    };
    el.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      cancelAnimationFrame(glide);
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; axis = null; vel = 0; lastT = performance.now();
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (y0 === null) return;
      if (selecting) { y0 = null; return; }                       // the finger is selecting text, not scrolling
      const t = e.touches[0], dy = t.clientY - y0, dx = t.clientX - x0;
      if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      if (axis !== "y") return;                                   // sideways: the screen's own scroll
      e.preventDefault();
      const now = performance.now(), dt = Math.max(1, now - lastT);
      vel = 0.8 * (dy / dt) + 0.2 * vel;                           // px per ms, smoothed
      move(dy, true);
      y0 = t.clientY; x0 = t.clientX; lastT = now;
    }, { passive: false });
    el.addEventListener("touchend", () => {
      if (axis === "y") {
        if (Math.abs(vel) > 0.15 && !over) {                       // a flick: glide on, slowing softly
          let v = vel, last = performance.now();
          const step = (now) => {
            const dt = Math.min(32, now - last); last = now;
            move(v * dt, false);
            v *= Math.pow(0.9975, dt);                             // about the phone's own deceleration
            if (Math.abs(v) > 0.02 && !over) glide = requestAnimationFrame(step); else settle();
          };
          glide = requestAnimationFrame(step);
        } else settle();
      }
      y0 = null; axis = null;
    });
  }
  // copying: press and hold on the text to select the word there, then drag to stretch the selection; a small bar
  // offers Copy (and All, for everything on screen). A plain tap still just brings up the keyboard.
  {
    const el = panel.querySelector(".crt-screen");
    const bar = document.createElement("div");
    bar.id = "tcopy";
    bar.innerHTML = `<button data-a="copy">Copy</button><button data-a="paste">Paste</button><button data-a="all">All</button><button data-a="x">✕</button>`;
    document.body.appendChild(bar);
    let hold = 0, startCell = null, sx = 0, sy = 0;
    const cell = (x, y) => {                                     // a point on screen -> { col, row } in the buffer
      const r = document.getElementById("terminal").getBoundingClientRect();
      const cw = r.width / term.cols, ch = r.height / term.rows;
      const col = Math.max(0, Math.min(term.cols - 1, Math.floor((x - r.left) / cw)));
      const row = term.buffer.active.viewportY + Math.max(0, Math.min(term.rows - 1, Math.floor((y - r.top) / ch)));
      return { col, row };
    };
    let word = null;                                             // the word first held: { a, b } cells
    const selectWord = (c) => {
      const line = term.buffer.active.getLine(c.row)?.translateToString(false) || "";
      const isWord = (ch) => ch && !/\s/.test(ch);
      let a = c.col, b = c.col;
      if (isWord(line[c.col])) { while (isWord(line[a - 1])) a--; while (isWord(line[b + 1])) b++; }
      word = { a: { col: a, row: c.row }, b: { col: b, row: c.row } };
      term.select(a, c.row, b - a + 1);
    };
    const idx = (c) => c.row * term.cols + c.col;
    const stretch = (to) => {                                    // the held word stays selected; the finger moves the far end
      const from = idx(to) >= idx(word.a) ? word.a : to;
      const till = idx(to) >= idx(word.a) ? (idx(to) > idx(word.b) ? to : word.b) : word.b;
      term.select(from.col, from.row, idx(till) - idx(from) + 1);
    };
    const showBar = (on) => bar.classList.toggle("on", on);
    const end = () => { selecting = false; startCell = null; };
    el.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      clearTimeout(hold);
      hold = setTimeout(() => {                                   // held still for half a second: select
        selecting = true;
        startCell = cell(sx, sy);
        selectWord(startCell);
        navigator.vibrate?.(10);
        showBar(true);
      }, 450);
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      const t = e.touches[0];
      if (!selecting) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) clearTimeout(hold); return; }
      e.preventDefault();
      stretch(cell(t.clientX, t.clientY));
    }, { passive: false });
    let t0 = 0, moved = false;
    el.addEventListener("touchstart", () => { t0 = performance.now(); moved = false; }, { passive: true });
    el.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) moved = true; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      clearTimeout(hold);
      if (selecting) { e.preventDefault(); end(); return; }
      if (!moved && performance.now() - t0 < 300) tapCursor(cell(sx, sy));      // a quick tap: move the cursor there
    });
    // tap a spot in the command he's typing and the cursor goes there. It presses ◀ / ▶ as many times as it takes,
    // so the shell moves its own cursor and the command itself is never touched. Only on the line being typed (with
    // its wrapped rows), only at the shell's prompt (not in less / vi, which keep their own screen).
    const tapCursor = (c) => {
      const buf = term.buffer.active;
      if (buf.type === "alternate" || term.hasSelection()) return;
      const cy = buf.baseY + buf.cursorY;
      let first = cy, last = cy;                                  // the rows of the line he's on
      while (first > 0 && buf.getLine(first)?.isWrapped) first--;
      while (buf.getLine(last + 1)?.isWrapped) last++;
      if (c.row < first || c.row > last) return;                  // a tap on old output: nothing
      let text = "";
      for (let r = first; r <= last; r++) text += (buf.getLine(r)?.translateToString(false) || "").padEnd(term.cols).slice(0, term.cols);
      const m = /[$#] /.exec(text);                               // the prompt ends at its "$ " or "# "
      if (!m) return;
      const start = m.index + 2, at = (cy - first) * term.cols + buf.cursorX;
      if (at < start) return;
      const end = Math.max(at, text.trimEnd().length);
      const want = Math.max(start, Math.min(end, (c.row - first) * term.cols + c.col));
      const d = want - at;
      if (d) emulator.serial0_send((d < 0 ? "\x1b[D" : "\x1b[C").repeat(Math.abs(d)));
    };
    const copy = async (text) => {
      clip = text;
      try { await navigator.clipboard.writeText(text); }
      catch {                                                    // older phones: the old way
        const ta = Object.assign(document.createElement("textarea"), { value: text });
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
    };
    bar.addEventListener("pointerdown", async (e) => {
      const a = e.target.closest("button")?.dataset.a;
      if (!a) return;
      e.preventDefault(); e.stopPropagation();
      if (a === "all") { term.selectAll(); return; }
      if (a === "paste") return;                                 // (pointerup: below)
      if (a === "copy" && term.hasSelection()) {
        await copy(term.getSelection());
        bar.querySelector("[data-a=copy]").textContent = "Copied";
        setTimeout(() => { bar.querySelector("[data-a=copy]").textContent = "Copy"; }, 900);
      }
      setTimeout(() => { term.clearSelection(); showBar(false); }, a === "copy" ? 500 : 0);
    });
    bar.querySelector("[data-a=paste]").addEventListener("pointerup", (e) => {
      e.preventDefault(); term.clearSelection(); showBar(false); pasteIn();
    });
    term.onSelectionChange(() => { if (!term.hasSelection()) showBar(false); });
    keepKeyboard(bar);
  }
  // keep the cursor in sight: scroll the screen sideways when it goes past either edge
  const scr = panel.querySelector(".crt-screen");
  const follow = () => {
    if (!document.body.classList.contains("typing")) return;
    const el = document.getElementById("terminal"), w = el.scrollWidth / term.cols;
    const x = term.buffer.active.cursorX * w, pad = w * 6;
    if (x < scr.scrollLeft + pad) scr.scrollLeft = Math.max(0, x - pad);
    else if (x > scr.scrollLeft + scr.clientWidth - pad) scr.scrollLeft = x - scr.clientWidth + pad;
  };
  term.onCursorMove(follow);
  term.onResize(() => setTimeout(follow, 0));
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  new MutationObserver(fit).observe(panel, { attributes: true, attributeFilter: ["class"] });
}
