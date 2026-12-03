// Sound: room ambience (looping background per room) and one-shot effects.
// Web Audio, so loops repeat without a gap. Browsers keep sound off until the player presses a key or
// taps: the first one (the title card's "Press Enter") unlocks it. Files live in public/audio/<name>.ogg
// (an .mp3 of the same name is the fallback for browsers that can't play Ogg). Muted state is saved.
const MUTE_KEY = "quiet-hours-muted";
const FADE = 1.2;                         // seconds, crossfade between rooms
// Mix: every file is levelled to about the same loudness, so these are the only knobs (0 = silent, 1 = full).
export const VOL = {
  ambience: 0.45,                         // room backgrounds (hum, canteen, rain)
  steps: 0.2,                             // footsteps
  thunder: 0.45,                          // the odd thunder roll over the rain
};

let ctx = null, master = null;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch { /* private mode */ }
const buffers = new Map();                 // name -> Promise<AudioBuffer|null>
let current = { name: null, src: null, gain: null };
let wanted = null;                         // the ambience asked for before sound was unlocked

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ctx.destination);
  return ctx;
}

// the first key or tap: start the audio context, then play whatever room we're in
function unlock() {
  if (!ensure()) return;
  const go = () => { if (wanted !== current.name) ambience(wanted); };
  if (ctx.state === "running") go();
  else ctx.resume().then(go).catch(() => {});            // resume is async: start the room once it's running
}
for (const ev of ["keydown", "pointerdown", "touchstart"]) window.addEventListener(ev, unlock, { capture: true, passive: true });

function load(name) {
  if (!buffers.has(name)) {
    const tryFile = async (ext) => {
      const res = await fetch(`/audio/${name}.${ext}`);
      if (!res.ok) throw new Error(res.status);
      return await ctx.decodeAudioData(await res.arrayBuffer());
    };
    buffers.set(name, tryFile("ogg").catch(() => tryFile("mp3")).catch(() => null));   // missing file: silence
  }
  return buffers.get(name);
}

// the room's background loop; null = silence. Same name again: keeps playing, no restart.
export async function ambience(name) {
  wanted = name || null;
  if (!ctx || ctx.state !== "running") return;          // not unlocked yet: plays on the first key
  if (wanted === current.name) return;
  const old = current;
  current = { name: wanted, src: null, gain: null };
  const now = ctx.currentTime;
  if (old.gain) {                                        // fade the old room out
    old.gain.gain.cancelScheduledValues(now);
    old.gain.gain.setValueAtTime(old.gain.gain.value, now);
    old.gain.gain.linearRampToValueAtTime(0, now + FADE);
    old.src.stop(now + FADE + 0.05);
  }
  if (!wanted) return;
  const buf = await load(wanted);
  if (!buf || current.name !== wanted) return;           // missing, or the room changed while loading
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = buf; src.loop = true;
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(VOL.ambience, ctx.currentTime + FADE);
  src.connect(gain).connect(master);
  src.start();
  current.src = src; current.gain = gain;
}

// a one-shot effect (footstep, card beep, torch click...); quietly does nothing if the file is missing.
// rate: playback speed (1 = as recorded; a little either way changes the pitch, so repeats don't sound copied)
export async function sfx(name, volume = 1, rate = 1) {
  if (!ctx || ctx.state !== "running" || muted) return;
  const buf = await load(name);
  if (!buf) return;
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = buf; src.playbackRate.value = rate; gain.gain.value = volume;
  src.connect(gain).connect(master);
  src.start();
}

// footsteps: one of the step recordings, never the same one twice running, a touch of variation
const STEPS = ["step1", "step2", "step3", "step4"];
let lastStep = -1;
export function footstep(volume = VOL.steps) {
  let i; do { i = Math.floor(Math.random() * STEPS.length); } while (i === lastStep);
  lastStep = i;
  sfx(STEPS[i], volume * (0.85 + Math.random() * 0.3), 0.95 + Math.random() * 0.1);
}

// a sound now and then (thunder over the rain): every min-max seconds, until scatter(null)
let scatterTimer = null, scattering = null;
export function scatter(name, min = 25, max = 70, volume = 1) {
  if (name === scattering) return;                       // same room type again: keep the timer running
  clearTimeout(scatterTimer); scatterTimer = null; scattering = name || null;
  if (!name) return;
  const next = () => { scatterTimer = setTimeout(() => { sfx(name, volume * (0.6 + Math.random() * 0.4)); next(); }, (min + Math.random() * (max - min)) * 1000); };
  next();
}

export function setMuted(m) {
  muted = m;
  try { localStorage.setItem(MUTE_KEY, m ? "1" : "0"); } catch { /* private mode */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
}
export const isMuted = () => muted;
