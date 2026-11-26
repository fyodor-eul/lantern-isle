import "@fontsource/caveat/500.css";
import "@fontsource/special-elite/400.css";
import "./style.css";
import { startLinux } from "./linux.js";
import { createChecker } from "./checker.js";
import { createUI } from "./ui.js";
import { startGame } from "./game.js";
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

// --- story text ---
const INTRO = [
  "Lantern Isle.\nThe ferry leaves you at the pier as the sun goes down.",
  "You're the new keeper of the lighthouse, and of Old Mabel, the server that keeps the island running.",
  "The last keeper, Ines, left suddenly. No goodbye. Just a note on the table.",
  "Walk with the arrow keys or WASD. Press E next to things.\nStart with the note.",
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
function onInteract(name) {
  if (name === "desk") ui.openTerminal();
  if (name === "table") showPuzzle();
  if (name === "mabel") ui.openDialog({ name: "Mabel", message: mabelLine() });
}

startGame({ ui, onInteract, activity });

// Opening scene, first time only
if (!progress.introSeen) {
  ui.story("Lantern Isle", INTRO, () => { progress.introSeen = true; saveProgress(); });
}

// Debug helpers for the DevTools console
window.check = async (id, answer) => {
  const p = chapter1.find((q) => q.id === id);
  return p ? ((await check(p, answer)) ? "PASS" : "FAIL") : "no such puzzle";
};
window.hint = (id, level = 0) => chapter1.find((q) => q.id === id)?.hints[level];
window.resetProgress = () => { localStorage.removeItem(SAVE_KEY); location.reload(); };
