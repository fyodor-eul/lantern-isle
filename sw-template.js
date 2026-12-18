// Quiet Hours, offline. The build (vite.config.js) fills in VERSION and FILES and writes this out as dist/sw.js.
//
// - Every file of the game is kept on the phone, in a cache named after this version.
// - An update fetches only files whose fingerprint changed; the rest (like Mabel's 52 MB machine) are copied
//   over from the old cache. The new version waits, and the game switches to it the next time it's opened.
// - The very first time, nothing is fetched twice: this takes over the page at once, the game waits for it before
//   starting Mabel, so her machine comes in through here and is kept on the way; the rest follows after loading.
const VERSION = "__VERSION__";
const FILES = __FILES__;                       // { "sprites/x.png": "fingerprint", ... }
const DISKS = __DISKS__;                       // { "build.img": { size, piece, parts: [non-empty piece numbers] } }
// the CD's pieces come down only if she reads them (she runs from her disk)
const lazy = (f) => f.startsWith("disk/alpine.iso.");
const CACHE = "qh-" + VERSION;
const REVS = "__revs__";                       // in each cache: the fingerprints it holds

const url = (f) => new URL(f, self.registration.scope).href;
const inflight = new Map();                    // one download per file, however many ask for it

// fetch a file and keep it. Resolves with the response as soon as it starts arriving (so the game's loading bar
// moves); .kept resolves once it's stored.
const fetchInto = (cache, f) => {
  if (inflight.has(f)) return inflight.get(f);
  const p = fetch(url(f), { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    p.kept = cache.put(url(f), r.clone());
    p.kept.finally(() => inflight.delete(f));
    return r;
  });
  p.catch(() => inflight.delete(f));
  inflight.set(f, p);
  return p;
};

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // what the older versions already hold, by fingerprint
  const old = [];
  for (const name of await caches.keys()) {
    if (!name.startsWith("qh-") || name === CACHE) continue;
    const c = await caches.open(name), r = await c.match(REVS);
    if (r) old.push({ c, revs: await r.json() });
  }
  if (!old.length) {
    // the very first time: take over the page at once; files are kept as the game asks for them, and the rest
    // come in once it has loaded ("fill", below)
    await cache.put(REVS, new Response("{}"));
    return self.skipWaiting();
  }
  // an update: copy what hasn't changed, fetch what has. The game keeps running the old version meanwhile.
  await Promise.all(Object.entries(FILES).map(async ([f, rev]) => {
    const from = old.find((o) => o.revs[f] === rev);
    const kept = from && (await from.c.match(url(f)));
    if (kept) return cache.put(url(f), kept);
    if (lazy(f)) return;
    const p = fetchInto(cache, f);
    await p;
    return p.kept;
  }));
  const revs = {};
  for (const f of Object.keys(FILES)) if (await cache.match(url(f))) revs[f] = FILES[f];
  await cache.put(REVS, new Response(JSON.stringify(revs)));
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith("qh-") && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

// the game, when it opens, asks a waiting update to take over (then reloads once)
// "fill": the game has loaded; fetch whatever isn't kept yet, so next time it all works with no internet
self.addEventListener("message", (e) => {
  if (e.data === "skip") self.skipWaiting();
  if (e.data === "fill") e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const f of Object.keys(FILES)) {
      if (await cache.match(url(f))) { await markKept(cache, f); continue; }
      if (lazy(f)) continue;
      try { const p = fetchInto(cache, f); await p; await p.kept; await markKept(cache, f); } catch {}
    }
  })());
});

// a byte range out of a kept file (audio and video players ask like this). A blob slice reads only that part.
const ranged = async (req, res) => {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m) return res;
  const blob = await res.blob(), size = blob.size;
  const start = m[1] ? +m[1] : size - +m[2], end = Math.min(size - 1, m[1] && m[2] ? +m[2] : size - 1);
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "application/octet-stream",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
};

// Mabel's disk or CD, read a range at a time: put together from its pieces (kept, or fetched and kept), with
// zeros for the empty pieces that were never sent
const diskRange = async (req, name) => {
  const d = DISKS[name], cache = await caches.open(CACHE);
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  const start = m && m[1] ? +m[1] : 0, end = Math.min(d.size - 1, m && m[2] ? +m[2] : d.size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${d.size}` } });
  const out = new Uint8Array(end - start + 1), have = new Set(d.parts);
  for (let i = Math.floor(start / d.piece); i * d.piece <= end; i++) {
    if (!have.has(i)) continue;
    const f = `disk/${name}.${i}`;
    let r = await cache.match(url(f));
    if (!r) { const p = fetchInto(cache, f); r = (await p).clone(); p.kept?.then(() => markKept(cache, f)); }
    const piece = new Uint8Array(await r.arrayBuffer()), at = i * d.piece;
    const from = Math.max(start, at), to = Math.min(end, at + piece.length - 1);
    if (to >= from) out.set(piece.subarray(from - at, to - at + 1), from - start);
  }
  return new Response(out, { status: 206, headers: { "Content-Type": "application/octet-stream",
    "Content-Range": `bytes ${start}-${end}/${d.size}`, "Content-Length": String(out.length) } });
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  let f = req.url.slice(self.registration.scope.length).split(/[?#]/)[0];
  if (req.mode === "navigate" || f === "") f = "index.html";
  if (f in DISKS) return e.respondWith(diskRange(req, f));
  if (!(f in FILES)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(url(f));
    if (hit) return req.headers.has("range") ? ranged(req, hit) : hit;
    const p = fetchInto(cache, f);                  // not kept yet: fetch it, keep it, and pass it on
    const r = await p;
    p.kept?.then(() => markKept(cache, f));
    return r.clone();
  })());
});

// write down that a file is kept (one write at a time)
let writing = Promise.resolve();
const markKept = (cache, f) => (writing = writing.then(async () => {
  const r = await cache.match(REVS), revs = r ? await r.json() : {};
  if (revs[f] === FILES[f]) return;
  revs[f] = FILES[f];
  await cache.put(REVS, new Response(JSON.stringify(revs)));
}).catch(() => {}));
