import Phaser from "phaser";
// Atmosphere, per room (rooms.js room.fx): mist drifting along the floor, fire in a stove, lamps that flicker.
// All of it is light and haze laid over the painted background; nothing here can be walked into or used.
//
//   fx: {
//     mist:  { y: [top, bottom], amount: 1, strength: 1, color,  wisps across the floor (y: the band they drift in)
//              wind: 1, gust: 1, roll: 1,                      how fast they drift, how much they surge, how much they churn
//              height: 1, oneWay: false }                      how tall each wisp is (lower: it hugs the ground); oneWay: none drift back
//     fires: [{ x, y, w, h, floor }]                              a fire seen through a stove's window: x, y its centre,
//                                                                  w x h its size; floor: y of the warm pool in front
//     lamps: [{ x, y, r, color }]                                  a lamp's halo that flickers (r: its size)
//   }
// Uses the soft "glow" texture game.js makes. Mist goes behind and (a little, fainter) in front of people.

const WARM = 0xffa24a, FLAME = [0xffd27a, 0xffa040, 0xff6a2a];

let dotMade = false;
function dot(scene) {
  if (dotMade && scene.textures.exists("fx_dot")) return;
  const t = scene.textures.createCanvas("fx_dot", 2, 2);
  const c = t.getContext(); c.fillStyle = "#fff"; c.fillRect(0, 0, 2, 2); t.refresh();
  dotMade = true;
}

// a smooth wobble from a few sines (no flashing): ~0..1
const wob = (t, s) => 0.5 + 0.22 * Math.sin(t * 1.7 + s) + 0.16 * Math.sin(t * 3.9 + s * 2.3) + 0.12 * Math.sin(t * 9.1 + s * 0.7);

export function addAtmosphere(scene, room) {
  const fx = room.fx;
  if (!fx) return;
  const W = room.width || 420;
  const add = Phaser.BlendModes.ADD;
  const live = [];                                   // things to animate each frame: (t) => void

  // --- mist: big faint soft blobs drifting sideways, fading in and out --------------------------------------
  if (fx.mist) {
    const m = fx.mist, [top, bot] = m.y || [118, 178], n = Math.round(24 * (m.amount ?? 1) * W / 420);
    const tall = m.height ?? 1, wind = m.wind ?? 1, gust = Math.min(0.95, 0.25 * (m.gust ?? 1)), roll = m.roll ?? 1;
    for (let i = 0; i < n; i++) {
      const front = i % 4 === 0;                     // one in four drifts in front of people's legs (fainter)
      const p = {
        img: scene.add.image(0, 0, "glow").setTint(m.color ?? 0xaab6be).setDepth(front ? 4.6 : 1.7),
        x: Math.random() * (W + 160) - 80, y: top + Math.random() * (bot - top),
        v: (12 + Math.random() * 16) * wind * (m.oneWay || Math.random() < 0.75 ? 1 : -1),   // px/s, mostly one way (oneWay: all)
        sx: 1.6 + Math.random() * 1.6, sy: (0.3 + Math.random() * 0.25) * tall, seed: Math.random() * 100,
        a: (front ? 0.11 : 0.2) * (m.strength ?? 1),
      };
      live.push((t, dt) => {
        p.x += p.v * dt * (1 - gust + gust * 2 * Math.max(0, Math.sin(t * 0.7 + p.seed)));   // gusts: surges, then lulls
        if (p.x > W + 120) p.x = -120; else if (p.x < -120) p.x = W + 120;
        const r = Math.sin(t * 0.9 * Math.sqrt(roll) + p.seed);                 // it rolls as it goes: swells, thins, tilts
        p.img.setPosition(Math.round(p.x), Math.round(p.y + Math.sin(t * 0.6 * Math.sqrt(roll) + p.seed) * 4 * roll * tall))
          .setScale(p.sx * (1 + Math.min(0.6, 0.25 * roll) * r), p.sy * (1 - Math.min(0.5, 0.2 * roll) * r))
          .setRotation(0.12 * roll * Math.sin(t * 0.5 * Math.sqrt(roll) + p.seed * 1.3))
          .setAlpha(p.a * (0.45 + 0.55 * Math.sin(t * 0.6 + p.seed) ** 2));
      });
    }
  }

  // --- fire in a stove: little flames licking up behind the grille, the window glowing, a warm pool on the floor
  for (const f of fx.fires || []) {
    dot(scene);
    const seed = Math.random() * 10;
    const inner = scene.add.image(f.x, f.y, "glow").setTint(WARM).setBlendMode(add).setDepth(0.6)
      .setScale(f.w / 70, f.h / 60);
    const halo = scene.add.image(f.x, f.y, "glow").setTint(WARM).setBlendMode(add).setDepth(0.6)
      .setScale(f.w / 30, f.h / 30);
    const pool = f.floor ? scene.add.image(f.x, f.floor, "glow").setTint(WARM).setBlendMode(add).setDepth(0.6)
      .setScale(f.w / 24, 0.22) : null;
    // the flames: specks rising from the bottom of the window, warm to dark, gone before the top
    const flames = [];
    for (let i = 0; i < Math.max(6, Math.round(f.w * 0.9)); i++) {
      const fl = scene.add.image(0, 0, "fx_dot").setBlendMode(add).setDepth(0.65).setScale(0.5);
      flames.push({ img: fl, life: Math.random(), x: 0, speed: 0 });
    }
    const respawn = (fl) => {
      fl.x = f.x - f.w / 2 + 1 + Math.random() * (f.w - 2);
      fl.life = 0; fl.speed = 0.9 + Math.random() * 1.1; fl.drift = (Math.random() - 0.5) * 3;
    };
    flames.forEach(respawn); flames.forEach((fl) => (fl.life = Math.random()));
    live.push((t, dt) => {
      const k = wob(t, seed);
      inner.setAlpha(0.32 + 0.28 * k);
      halo.setAlpha(0.06 + 0.06 * k);
      pool?.setAlpha(0.07 + 0.07 * k);
      for (const fl of flames) {
        fl.life += dt * fl.speed;
        if (fl.life >= 1) respawn(fl);
        const y = f.y + f.h / 2 - fl.life * f.h * (0.6 + 0.4 * k);
        fl.img.setPosition(Math.round(fl.x + fl.drift * fl.life), Math.round(y))
          .setTint(FLAME[Math.min(2, Math.floor(fl.life * 3))]).setAlpha(0.75 * (1 - fl.life));
      }
    });
  }

  // --- lamps: their halo breathes a little, now and then a short dip. pulse: { period, amount }: glows up and down -------------------------------------------
  for (const l of fx.lamps || []) {
    const seed = Math.random() * 10, r = l.r ?? 40;
    const halo = scene.add.image(l.x, l.y, "glow").setTint(l.color ?? 0xffc98a).setBlendMode(add).setDepth(0.6).setScale(r / 64);
    const core = scene.add.image(l.x, l.y, "glow").setTint(l.color ?? 0xffc98a).setBlendMode(add).setDepth(0.6).setScale(r / 260);
    let dip = 0;
    live.push((t, dt) => {
      if (dip <= 0 && Math.random() < dt * 0.15) dip = 0.12 + Math.random() * 0.15;   // a gutter, every few seconds
      dip -= dt;
      const k = wob(t * 0.6, seed) * (dip > 0 ? 0.55 : 1);
      if (l.pulse) {                                      // a slow swell and fade, brighter then dimmer, every few seconds
        const b = (0.5 + 0.5 * Math.sin(t * 2 * Math.PI / (l.pulse.period ?? 3.2) + seed)) * (0.85 + 0.15 * k) * (dip > 0 ? 0.7 : 1);
        const amt = l.pulse.amount ?? 1;
        halo.setAlpha(0.05 + 0.2 * amt * b).setScale((r / 64) * (0.88 + 0.24 * amt * b));
        core.setAlpha(0.2 + 0.45 * amt * b).setScale((r / 260) * (0.9 + 0.2 * amt * b));
        return;
      }
      halo.setAlpha(0.06 + 0.07 * k);
      core.setAlpha(0.25 + 0.25 * k);
    });
  }

  let t = 0;
  const step = (_time, delta) => { const dt = Math.min(0.1, delta / 1000); t += dt; for (const f of live) f(t, dt); };
  scene.events.on("update", step);
  scene.events.once("shutdown", () => scene.events.off("update", step));
  step(0, 0);
}

// --- Wet ground: rain landing on the street, and ripples where people walk ------------------------------
// Rooms with rain: drops hit the ground in front of the camera (a short splash, then a ring spreading flat across
// the wet stones), and anyone walking leaves a ring at each step. All drawn on one layer just above the floor art,
// under the people and their shadows. Call puddles.update(dt, walkers) each frame; walkers = [{ id, x, y }].
export function addPuddles(scene, { floor, bottom = 180, depth = 1.65, rate = 34, color = 0xdbe6ee, dark = 0x141a21 } = {}) {
  const g = scene.add.graphics().setDepth(depth);
  const rings = [];                  // { x, y, age, life, w, a, splash }
  const last = new Map();            // walker id -> { x, t } (when he last left a ring)
  let owed = 0;
  const ring = (x, y, w, life, a, splash) => rings.push({ x, y, age: 0, life, w, a, splash });
  return {
    update(dt, walkers = []) {
      const cam = scene.cameras.main, x0 = cam.scrollX, vw = cam.width / cam.zoom;
      // rain: so many drops a second on the visible ground, nearer the camera a little bigger
      owed += rate * dt;
      while (owed >= 1) {
        owed -= 1;
        const y = floor - 8 + Math.random() * (bottom - floor + 6), near = (y - floor + 8) / (bottom - floor + 6);
        ring(x0 + Math.random() * vw, y, 3 + near * 4, 0.45 + Math.random() * 0.25, 0.32 + near * 0.18, true);
      }
      // steps: a wider, softer ring under each foot, about every 0.3 s while someone is moving
      const now = scene.time.now;
      for (const w of walkers) {
        const l = last.get(w.id);
        if (!l) { last.set(w.id, { x: w.x, t: now }); continue; }
        if (Math.abs(w.x - l.x) >= 6 && now - l.t > 280) {
          const side = (last.get(w.id).n = ((l.n || 0) + 1) % 2) ? 3 : -3;      // left foot, right foot
          ring(w.x + side, w.y, 19, 1.0, 0.5, false);     // wider than his shadow, so it shows past it
          ring(w.x + side, w.y + 1, 11, 0.7, 0.35, false);
          l.x = w.x; l.t = now;
        }
      }
      g.clear();
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.age += dt;
        const t = r.age / r.life;
        if (t >= 1) { rings.splice(i, 1); continue; }
        if (r.splash && t < 0.18) {                                   // the drop bouncing up off the stone
          g.fillStyle(color, r.a * 1.6); g.fillRect(Math.round(r.x), Math.round(r.y - 2 - t * 6), 1, 1);
          g.fillRect(Math.round(r.x) - 1, Math.round(r.y - 1), 1, 1); g.fillRect(Math.round(r.x) + 1, Math.round(r.y - 1), 1, 1);
        }
        const w = 1 + r.w * Math.sqrt(t), h = Math.max(1, w * 0.3);   // flat rings: we see the ground at an angle
        const fade = (1 - t) * (1 - t), cx = Math.round(r.x) + 0.5, cy = Math.round(r.y) + 0.5;
        g.lineStyle(1, dark, r.a * 0.7 * fade);                       // the trough: shows on pale wet stone
        g.strokeEllipse(cx, cy + 1, w * 2, h * 2);
        g.lineStyle(1, color, Math.min(1, r.a * 1.5) * fade);         // the crest, catching the light
        g.strokeEllipse(cx, cy, w * 2, h * 2);
      }
    },
    destroy() { g.destroy(); },
  };
}
