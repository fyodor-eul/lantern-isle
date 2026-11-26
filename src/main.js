import "./style.css";
import { startLinux } from "./linux.js";
import { createChecker } from "./checker.js";
import { createUI } from "./ui.js";
import { startGame } from "./game.js";
import chapter1 from "./puzzles/chapter1.json";

const { emulator, term } = startLinux();
const checker = createChecker(emulator);
const ui = createUI(term);

// --- puzzles ---
const normalize = (s) => String(s).trim().toLowerCase();

async function check(p, answer) {
  return p.type === "answer"
    ? p.answers.map(normalize).includes(normalize(answer))
    : await checker.run(p.check);
}

let step = 0;        // which Chapter 1 puzzle we're on
let hintLevel = 0;

function showPuzzle() {
  if (step >= chapter1.length) {
    ui.openDialog({ name: "Ines's note", message: "Chapter 1 complete.\nMabel hums quietly. The weather station waits..." });
    return;
  }
  const p = chapter1[step];
  ui.openDialog({
    name: `Ines's note  (${step + 1}/${chapter1.length})`,
    message: p.request + (p.type === "state" ? "\n\nUse the terminal at the desk, then come back and check." : ""),
    needsInput: p.type === "answer",
    onSubmit: async (answer) => {
      if (await check(p, answer)) {
        ui.setStatus("Solved!", true);
        step++;
        hintLevel = 0;
        setTimeout(showPuzzle, 900);
      } else {
        ui.setStatus("Not quite. Try again.", false);
      }
    },
    onHint: () => p.hints[Math.min(hintLevel++, p.hints.length - 1)],
  });
}

// --- what happens when the player presses E next to something ---
function onInteract(name) {
  if (name === "desk") ui.openTerminal();
  if (name === "table") showPuzzle();
  if (name === "mabel") ui.openDialog({ name: "Mabel", message: "An old server rack, warm to the touch.\nHer lights blink: still alive." });
}

startGame({ ui, onInteract });

// Debug helpers for the DevTools console
window.check = async (id, answer) => {
  const p = chapter1.find((q) => q.id === id);
  return p ? ((await check(p, answer)) ? "PASS" : "FAIL") : "no such puzzle";
};
window.hint = (id, level = 0) => chapter1.find((q) => q.id === id)?.hints[level];
