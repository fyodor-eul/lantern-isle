// The prologue: story cards (worn paper over the location art), shown once on the first play.
// Enter / Space / →: next   ·   ← / Backspace: back   ·   Esc: skip the rest
import { faceFor } from "./portraits.js";

// A page is a list of lines. A plain string is narration; ["Name", "text"] is someone speaking.
// { letter: "..." } shows a handwritten letter instead.
const SCENES = [
  { id: "P0", img: "/locations/title.png", title: true },

  // Cold open: the anomaly itself, before anyone explains anything. Black cards, no names.
  { id: "C", img: "/locations/coldopen.png", pages: [
    ["Night. A lighthouse at the edge of the map.", "Inside, an old relay machine hums, passing everything along. Every light steady."],
    ["03:05.", "A line scrolls up its screen.", "LOGIN: WEATHER STATION."],
    ["The weather station has been dead for years."],
    ["03:35. The line is gone. Every light steady again.", "As if someone switched it off."],
  ] },

  { id: "P0.4", img: "/locations/island.png", pages: [
    ["Far from the city, at the very edge of the Grid, lies Lantern Isle.", "Two hundred people. One street. One ferry. One cable under the sea.",
     "And one old machine, Mabel, humming in the lighthouse, passing everything along."],
    ["For forty years, nothing went wrong.", "This spring, everything started to. And Brightline announced Upgrade Day."],
  ] },

  { id: "P1", img: "/locations/flat.png", pages: [
    ["TECHNICIAN ELIAS, RELAY HALL 7. REASSIGNMENT.", "DEPARTMENT 7-L (LANTERN ISLE). ANOMALY REPORT 7-L/0312: REPEATED TAMPERING WITH RELAY \"MABEL\", 03:05, NIGHTLY.",
     "IDENTIFY THE PERSON RESPONSIBLE. REPORT. A NEW KEEPER WILL ACCOMPANY YOU.",
     "TRAVEL: CENTRAL STATION, TRAIN TO SALTGATE (COAST). CROSSING ARRANGED FROM SALTGATE."],
    ["Reported by: Technician Ines, departing keeper."],
    ["He read it twice. The second time, slowly, the name at the bottom."],
    [["Elias", "...Ines."]],
    ["He packed one bag."],
    ["06:50 the next morning. Central Station."],
  ] },

  { id: "P2", img: "/locations/crossing.png", pages: [
    ["The ferry never came. A fisherman took them instead."],
    [["Tobias", "Tobias. The new keeper. I'm, um. I've read everything about Lantern Isle, Technician. All forty pages."],
     ["Elias", "Then you know more than me."], ["Tobias", "...I don't think that's true, sir."]],
    [["Bram", "Ferry's been late every week this month. Schedule says one thing, boat does another."],
     ["Elias", "Has that always happened?"], ["Bram", "Never. Not in thirty years."]],
    [["Bram", "And now the Ministry sends a man. Two men."], ["Tobias", "I'm just the keeper!"], ["Bram", "Hmph."]],
    ["The boat lurched. Elias steadied his lantern without looking at it."],
    [["Bram", "You've done this before. Boats."], ["Elias", "A few times."],
     ["Bram", "...You ask a lot of questions for someone who doesn't answer any, Ministry."]],
  ] },

  { id: "P3", img: "/locations/pier.png", pages: [
    [["Marta", "You must be the new keeper! Oh, you're soaked. Here, bread, still warm. Ines always forgot to eat."],
     ["Tobias", "Oh! Thank you, ma'am. That's very kind."], ["Marta", "Kind nothing, you're skin and bones. And you, love?"]],
    [["Elias", "Elias. From the Ministry."], "A small silence on the pier.",
     ["Marta", "...Well. You look like you need bread too."]],
    [["Elias", "Ines left recently?"],
     ["Marta", "Transferred. Packed one bag and got on the boat. Didn't even say goodbye properly. Not like her."]],
    [["Rowan", "Let me carry that! I'm Rowan, I help at the post office. If you need anything, anything, come find me."],
     ["Elias", "I'll remember that."]],
    [["Rowan", "You're here about Mabel, then? She's been acting strange. Crashes, slow mail, the ferry schedule going wrong..."],
     ["Rowan", "Honestly? Upgrade Day can't come soon enough. Brightline's new unit never fails!"]],
    [["Marta", "Rowan! He's been here two minutes."], ["Rowan (laughing)", "Just saying! Welcome to Lantern Isle!"]],
    ["Elias watched him go. A nice young man, he thought. And then he thought nothing else about it, on purpose."],
    ["At the top of the street, the screen in the square glowed:", "UPGRADE DAY: 30 DAYS. ALWAYS ON."],
  ] },

  { id: "P4", img: "/locations/lighthouse_outside.png", pages: [
    ["The door was unlocked. Inside: dust, the hum of old fans, and darkness."],
    [["Tobias", "The regulations say the keeper lights the... oh. You've got it."]],
  ] },
];

// --- Kept, not played in the opening -----------------------------------------------------------------
// The world and Elias's repeating days open STORY 2 (he's back in the city; now the player sees it).
export const STORY2_OPENING = [
  { id: "P0.1", img: "/locations/city.png", pages: [
    ["After the dark years, Brightline brought the light back.", "Light, and order, and safety. And the Grid, to keep it all connected."],
    ["Every door. Every letter. Every step. Recorded.", "The machines keep the Grid growing. Nobody looks up at them anymore."],
    ["ALWAYS ON."],
  ] },

  { id: "P0.2", img: "/locations/workers.png", pages: [
    ["Everyone works for Brightline. Everyone wears the coat.", "Scan in. Work. Scan out. Sleep.", "Scan in. Work. Scan out. Sleep."],
    ["Nobody complains. Complaints are recorded too."],
  ] },

  { id: "P0.3", img: "/locations/relay_hall.png", pages: [
    ["DAY 2,191", "06:00. Wake.", "06:20. Coat. Shirt. Tie. Armband.", "06:40. Tram. Scan."],
    ["07:00. Relay Hall 7. Forty faults in the queue.", "Fix them. Don't read what passes through."],
    [["Supervisor", "Technician. Your fault rate is excellent. Your curiosity rate is also noted."], ["Elias", "Yes, supervisor."]],
    ["19:00. Scan. Tram.", "19:40. Soup. Sleep."],
    ["DAY 2,192", "Wake. Coat. Tram. Scan. Faults. Don't read. Scan. Soup. Sleep."],
    ["DAY 2,193", "Wake. Scan. Work. Scan. Sleep."],
    ["DAY 2,194", "The same."],
    ["And then, on a Tuesday, something came that wasn't the same."],
  ] },

];
// Ines sending the report (cut: the assignment says she reported it; she first appears in the Saltgate alley).
export const CUT = [
  { id: "P0.5", img: "/locations/ines_night.png", faces: { ines: "ines_silhouette" }, pages: [
    ["3:05 a.m. Again.", "A line scrolls up the screen: a login from the weather station. A machine that has been dead for years."],
    [["Ines", "There you are."], ["Ines", "Someone's in you, Mabel."]],
    ["She opened the anomaly form. Location. Time. Suspected tampering.", "Her cursor rested on SEND for a long time."],
    ["She sent it."],
    ["A week later, the transfer order came, as they do. Department 4-C, effective Monday.",
     "She wrote a note for the next keeper, left her logbook where a keeper would look, and walked down to the morning ferry with one bag."],
  ] },

];


const FADE_MS = 900;

// from / until: scene ids. The opening plays P0 up to (not including) P2, then the player takes the
// train; on the coast it plays from P2 to the end.
export function playPrologue(done, { from = "P0", until = null } = {}) {
  const first = SCENES.findIndex((s) => s.id === from);
  const end = until ? SCENES.findIndex((s) => s.id === until) : SCENES.length;
  for (const s of SCENES) if (s.img) new Image().src = s.img;   // preload
  for (const f of ["keeper", "bram", "marta", "rowan", "tobias", "ines_silhouette"]) new Image().src = `/portraits/${f}.png`;

  const root = document.createElement("div");
  root.id = "prologue";
  root.innerHTML = `
    <img class="bg" alt="">
    <div class="title"><h1>QUIET HOURS</h1><p>${matchMedia("(pointer: coarse)").matches ? "Tap to begin" : "Press Enter"}</p></div>
    <div class="pcard"></div>
    <div class="sheet letter"></div>
    <div class="keys">[&larr;] back &nbsp;·&nbsp; [Enter] next &nbsp;·&nbsp; [Esc] skip</div>`;
  document.body.appendChild(root);

  const bg = root.querySelector(".bg"), title = root.querySelector(".title");
  const card = root.querySelector(".pcard"), letter = root.querySelector(".letter");
  const keys = root.querySelector(".keys");

  let scene = -1, page = 0, busy = false, finished = false;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const hide = (el) => el.classList.remove("show");
  const show = (el) => { el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); };

  function renderPage(p, faces = {}) {
    hide(card); hide(letter);
    if (p.letter) { letter.textContent = p.letter; show(letter); return; }
    card.innerHTML = "";
    for (const line of p) {
      const d = document.createElement("div");
      if (typeof line === "string") { d.className = "ln narr"; d.textContent = line; }
      else {
        d.className = "ln speak";
        const url = faceFor(line[0], faces);
        if (url) { const f = document.createElement("img"); f.className = "face"; f.src = url; d.append(f); }
        const body = document.createElement("div");
        const who = document.createElement("span");
        who.className = "who"; who.textContent = line[0];
        body.append(who, document.createTextNode(line[1]));
        d.append(body);
      }
      card.appendChild(d);
    }
    show(card);
  }

  // Fade to scene `to`, opening it at page `atPage` (-1 = its last page)
  async function goScene(to, atPage = 0) {
    busy = true;
    hide(card); hide(letter); hide(title);
    bg.classList.remove("on");
    await wait(FADE_MS);
    scene = to;
    if (scene >= end) return finish();
    const s = SCENES[scene];
    page = s.title ? 0 : (atPage < 0 ? s.pages.length - 1 : atPage);
    if (s.img) {                                  // art not made yet -> plain black, no broken image
      bg.onerror = () => bg.classList.remove("on");
      bg.src = s.img; bg.classList.add("on");
    }
    keys.style.display = s.title ? "none" : "";
    await wait(s.img ? FADE_MS * 0.8 : 300);
    if (s.title) show(title);
    else renderPage(s.pages[page], s.faces);
    busy = false;
  }
  const nextScene = () => goScene(scene + 1);

  function advance() {
    if (busy || finished) return;
    const s = SCENES[scene];
    if (!s.title && page < s.pages.length - 1) { page++; renderPage(s.pages[page], s.faces); }
    else nextScene();
  }

  function back() {
    if (busy || finished) return;
    const s = SCENES[scene];
    if (!s.title && page > 0) { page--; renderPage(s.pages[page], s.faces); }
    else if (scene > Math.max(first, 1)) goScene(scene - 1, -1);   // previous scene's last page (not the title, not before `from`)
  }

  async function finish() {
    if (finished) return;
    finished = true;
    window.removeEventListener("keydown", onKey, true);
    root.classList.add("out");             // fade the whole overlay away, revealing the dark room
    await wait(1400);
    root.remove();
    done?.();
  }

  function onKey(e) {
    if (finished) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight" || e.key === "l") { e.preventDefault(); e.stopPropagation(); advance(); }
    else if (e.key === "ArrowLeft" || e.key === "Backspace" || e.key === "h") { e.preventDefault(); e.stopPropagation(); back(); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); }
    else e.stopPropagation();              // nothing else reaches the game while the cards are up
  }
  window.addEventListener("keydown", onKey, true);
  root.addEventListener("pointerdown", (e) => { if (!finished) { e.preventDefault(); advance(); } });   // tap = Enter (phones)

  goScene(first);
}
