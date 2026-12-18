// Offline: the built game keeps all its files on the phone (sw.js, written by the build). Nothing here runs under
// `npx vite`, only in the built game (npm run deploy).
//
// - On opening: if an update came in last time, switch to it now (one quick reload, behind the loading screen).
// - While playing: an update that finishes arriving shows a small note; it applies the next time the game opens.
// - ready(): the very first time, the loading screen waits for this before starting Mabel, so her 52 MB machine
//   comes in through the offline keeper and is kept, instead of being downloaded twice.
const ON = import.meta.env.PROD && "serviceWorker" in navigator && location.protocol !== "file:";
let reg = null;

const note = (text) => {
  const n = document.createElement("div");
  n.id = "updnote";
  n.textContent = text;
  document.body.appendChild(n);
  setTimeout(() => n.classList.add("gone"), 7000);
  setTimeout(() => n.remove(), 8000);
};

const registered = !ON ? Promise.resolve(null) : navigator.serviceWorker.register("sw.js").then((r) => {
  reg = r;
  const had = !!navigator.serviceWorker.controller;
  if (had && r.waiting) {                                    // last time's update: take it now
    const w = r.waiting;
    let done = false;
    // (only while the loading screen is up: never yank the game away mid-play; it'll switch on a later opening)
    const go = () => { if (!done && document.body.classList.contains("booting")) { done = true; location.reload(); } };
    navigator.serviceWorker.addEventListener("controllerchange", go, { once: true });
    w.addEventListener("statechange", () => { if (w.state === "activated") go(); });
    for (let i = 0; i < 5; i++) setTimeout(() => { if (!done && w.state === "installed") w.postMessage("skip"); }, i * 800);
  }
  r.addEventListener("updatefound", () => {
    const w = r.installing;
    w?.addEventListener("statechange", () => {
      if (w.state === "installed" && navigator.serviceWorker.controller) note("Update ready · it applies the next time you open the game");
    });
  });
  return r;
}).catch(() => null);

export function offlineReady(timeout = 20000) {
  if (!ON) return Promise.resolve();
  return registered.then((r) => {
    if (!r || navigator.serviceWorker.controller) return;
    return new Promise((done) => {
      navigator.serviceWorker.addEventListener("controllerchange", done, { once: true });
      setTimeout(done, timeout);                             // never hold the game up for long
    });
  });
}

export const firstTime = () => ON && !navigator.serviceWorker.controller;

// after loading: ask the keeper to fetch whatever isn't on the phone yet (so the next opening needs no internet)
export function fillOffline() {
  if (ON) registered.then(() => navigator.serviceWorker.controller?.postMessage("fill"));
}
if (ON) setTimeout(fillOffline, 45000);                       // also when there was no loading screen (?jump)
