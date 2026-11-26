// The two HTML overlays: the terminal panel and the dialogue box.
export function createUI(term) {
  const $ = (id) => document.getElementById(id);
  const panel = $("terminal-panel"), dialog = $("dialog");
  const who = $("dialog-who"), text = $("dialog-text"), input = $("dialog-input");
  const hint = $("dialog-hint"), status = $("dialog-status");
  const btnSubmit = $("btn-submit"), btnHint = $("btn-hint"), btnClose = $("btn-close");

  let mode = null;      // null | "terminal" | "dialog"
  let current = {};     // handlers for the open dialog

  // --- terminal panel ---
  function openTerminal() {
    mode = "terminal";
    panel.classList.remove("hidden");
    term.focus();
  }

  // Esc inside xterm: close the panel instead of sending ESC to the shell
  term.attachCustomKeyEventHandler((e) => e.key !== "Escape");

  // --- dialogue box ---
  function openDialog({ name, message, needsInput = false, onSubmit = null, onHint = null }) {
    mode = "dialog";
    current = { onSubmit, onHint };
    who.textContent = name;
    text.textContent = message;
    hint.textContent = "";
    status.textContent = "";
    status.className = "";
    input.value = "";
    input.style.display = needsInput ? "block" : "none";
    btnSubmit.style.display = onSubmit ? "" : "none";
    btnSubmit.textContent = needsInput ? "Answer [Enter]" : "Check [Enter]";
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

  // --- shared ---
  function close() {
    panel.classList.add("hidden");
    dialog.classList.add("hidden");
    document.activeElement?.blur();
    mode = null;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mode) { e.preventDefault(); close(); }
  });

  return { openTerminal, openDialog, setStatus, close, isOpen: () => mode !== null };
}
