// The two HTML overlays: the terminal panel and the dialogue box.
import { faceFor } from "./portraits.js";

export function createUI(term) {
  const $ = (id) => document.getElementById(id);
  const panel = $("terminal-panel"), dialog = $("dialog");
  const who = $("dialog-who"), text = $("dialog-text"), input = $("dialog-input");
  const hint = $("dialog-hint"), status = $("dialog-status");
  const btnSubmit = $("btn-submit"), btnHint = $("btn-hint"), btnClose = $("btn-close");

  let mode = null;      // null | "terminal" | "dialog"
  let current = {};     // handlers for the open dialog
  const api = {};       // api.onSpeak(name | null): who is talking now (the game marks them in the scene)

  // --- terminal panel ---
  function openTerminal() {
    mode = "terminal";
    panel.classList.remove("hidden");
    term.focus();
  }

  // Esc inside xterm: close the panel instead of sending ESC to the shell
  term.attachCustomKeyEventHandler((e) => e.key !== "Escape");

  // --- dialogue box ---
  function openDialog({ name, message, needsInput = false, onSubmit = null, onHint = null, submitLabel = null }) {
    mode = "dialog";
    current = { onSubmit, onHint };
    who.textContent = name;
    api.onSpeak?.(name || null);
    const face = faceFor(name);
    $("dialog-face").style.display = face ? "" : "none";
    if (face) $("dialog-face").src = face;
    dialog.classList.toggle("with-face", !!face);
    // [I], [Enter]... show as key caps
    // spoken (a name): the name, then the words in quotes. Narration (no name): italic, no quotes, a little dimmer.
    const spoken = !!name && !needsInput && !String(message).includes("\n");
    dialog.classList.toggle("narration", !name);
    dialog.classList.toggle("speech", !!name);
    const body = String(message).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))
      .replace(/\[([^\]\s]{1,7})\]/g, (_, k) => `<kbd>${k}</kbd>`);
    text.innerHTML = spoken && !/^[“"]/.test(body) ? `“${body}”` : body;
    hint.textContent = "";
    status.textContent = "";
    status.className = "";
    input.value = "";
    input.style.display = needsInput ? "block" : "none";
    btnSubmit.style.display = onSubmit ? "" : "none";
    btnSubmit.textContent = submitLabel || (needsInput ? "Answer [Enter]" : "Check [Enter]");
    btnHint.style.display = onHint ? "" : "none";
    dialog.classList.remove("hidden");
    (needsInput ? input : onSubmit ? btnSubmit : btnClose).focus();
  }

  function setStatus(msg, ok) {
    status.textContent = msg;
    status.className = ok ? "ok" : "bad";
  }

  async function submit() {
    if (!current.onSubmit) return;
    status.className = "";
    status.textContent = "Checking...";
    await current.onSubmit(input.value);
  }

  btnSubmit.onclick = submit;
  btnHint.onclick = () => { if (current.onHint) hint.textContent = "Hint: " + current.onHint(); };
  btnClose.onclick = close;
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); submit(); }
  });

  // A few pages of story text, one after another, then done()
  function story(name, pages, done = null) {
    let i = 0;
    const show = () => openDialog({
      name,
      message: pages[i],
      submitLabel: i < pages.length - 1 ? "Next [Enter]" : "OK [Enter]",
      onSubmit: async () => {
        i++;
        if (i < pages.length) show();
        else { close(); if (done) done(); }
      },
    });
    show();
  }

  // --- Ines's paper note ---
  const note = $("note"), sheet = note.querySelector(".sheet");
  const nPage = note.querySelector(".page"), nStory = note.querySelector(".story");
  const nTask = note.querySelector(".task"), nLine = note.querySelector(".line");
  const nInput = $("note-input"), nFeedback = note.querySelector(".feedback");
  const nMargin = note.querySelector(".margin"), nStamp = note.querySelector(".stamp");
  const nKeys = note.querySelector(".keys");
  let noteCtl = {};     // { needsInput, onSubmit, onHint, onContinue }

  // A puzzle note: story text, typed task, answer line, hints in the margin
  function openNote({ page = "", story = "", task = "", needsInput = false, onSubmit, onHint }) {
    mode = "note";
    noteCtl = { needsInput, onSubmit, onHint };
    nPage.textContent = page;
    nStory.textContent = story;
    nTask.textContent = task;
    nLine.style.display = needsInput ? "" : "none";
    nInput.value = "";
    nFeedback.textContent = "";
    nMargin.innerHTML = "";
    nStamp.classList.remove("show");
    nKeys.textContent = (needsInput ? "[Enter] answer" : "[Enter] check") + "  ·  [Tab] hint  ·  [Esc] put down";
    note.classList.remove("note-hidden");
    (needsInput ? nInput : sheet).focus?.();
    if (!needsInput) document.activeElement?.blur();
  }

  // Just Ines's handwriting, e.g. her reaction after a solve, then continue
  function noteText(story, onContinue, { stamp = false, page = "" } = {}) {
    mode = "note";
    noteCtl = { onContinue };
    nPage.textContent = page;
    nStory.textContent = story;
    nTask.textContent = "";
    nLine.style.display = "none";
    nFeedback.textContent = "";
    nMargin.innerHTML = "";
    nStamp.classList.toggle("show", stamp);
    nKeys.textContent = "[Enter] continue  ·  [Esc] put down";
    note.classList.remove("note-hidden");
    document.activeElement?.blur();
  }

  // After an answer: red tick, or a pencilled "not quite" and a shake
  function noteResult(ok) {
    if (ok) { nStamp.classList.remove("show"); void nStamp.offsetWidth; nStamp.classList.add("show"); nFeedback.textContent = ""; }
    else {
      nFeedback.textContent = "not quite...";
      nLine.classList.remove("shake"); void nLine.offsetWidth; nLine.classList.add("shake");
    }
  }

  async function noteSubmit() {
    if (noteCtl.onContinue) { const fn = noteCtl.onContinue; noteCtl = {}; close(); fn(); return; }
    if (noteCtl.onSubmit) { nFeedback.textContent = "checking..."; await noteCtl.onSubmit(nInput.value); }
  }

  function noteHint() {
    if (!noteCtl.onHint) return;
    const d = document.createElement("div");
    d.textContent = noteCtl.onHint();
    nMargin.appendChild(d);
  }

  nInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); noteSubmit(); }
  });

  // --- shared ---
  function close() {
    panel.classList.add("hidden");
    dialog.classList.add("hidden");
    api.onSpeak?.(null);
    note.classList.add("note-hidden");
    document.activeElement?.blur();
    mode = null;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mode) { e.preventDefault(); close(); return; }
    if (mode !== "note") return;
    if (e.key === "Tab") { e.preventDefault(); noteHint(); }
    else if (e.key === "Enter" && document.activeElement !== nInput) { e.preventDefault(); noteSubmit(); }
  });

  return Object.assign(api, { openTerminal, openDialog, story, setStatus, openNote, noteText, noteResult, close, isOpen: () => mode !== null });
}
