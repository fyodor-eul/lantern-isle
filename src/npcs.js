// City people: queues, gates, commuters, passengers, officers.
// Room data in rooms.js says who is where; this file makes them move.
//
//   room.queues: [{ thing, side, size, spawnX, leaveX, gate, through }]   lines in front of things
//                  gate: a train gate number; the line only forms while that gate is boarding
//                  through: the served step INTO the gate (train gates along the back wall)
//                  otherwise they walk off to leaveX
//   room.queue:  one queue (same fields), shorthand
//   room.npcs:   [{ type, x, view, face } | { type: "officer", x, patrol: [a, b], check: true }]
//   room.walkers: n                                       commuters crossing between the doors
//   thing.gate:  true                                     a barrier: tap your card (I) to pass
//   room.luggage: true                                    travellers: most workers carry a bag (in hand while
//                                                         walking, set down by their feet while standing)

const TYPES = ["worker", "worker_woman", "worker_oldman", "worker_oldwoman", "officer"];
const WORKERS = TYPES.slice(0, 4);
const VIEWS = { east: "east", se: "south-east", sw: "south-west", back: "north-east", backl: "north-west" };
const FEET_SIDE = 77 / 96, FEET_34 = 75 / 96;       // feet rows in the 96 px frames (3/4 views sit a little into the floor)
const SPEED = 28, SPACING = 17, TINT = 0xa8a8a8;
const UMB_HAND = 34;                   // umbrella handle: px above the feet (96 px frames, heads ~62-70 px up)
const UMB_LIFT = { officer: 4 };      // the officer's cap is taller
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BAGS = ["suitcase", "holdall"];
const HAND = [50, 47];                               // the near hand (in his pocket) in the 96 px side frames

export function preloadNPCs(scene) {
  for (const t of TYPES) {
    for (const [v, file] of Object.entries(VIEWS)) scene.load.image(`npc_${t}_${v}`, `/sprites/cast/${t}/${file}.png`);
    scene.load.spritesheet(`npc_${t}_walk`, `/sprites/cast/${t}/walking_east.png`, { frameWidth: 96, frameHeight: 96 });
  }
  for (const b of BAGS) scene.load.image(b, `/items/${b}.png`);
}

export class People {
  // active(q): is this queue open right now (train gates: only while boarding)
  // hide(n): leave this standing npc out this visit (e.g. someone who has already done their part)
  constructor(scene, room, FLOOR, { active = () => true, hide = () => false } = {}) {
    this.s = scene; this.room = room; this.FLOOR = FLOOR; this.active = active; this.hide = hide;
    this.all = [];            // every person
    this.checked = new Set(); // officers who have already checked Elias this visit
    for (const t of TYPES) if (!scene.anims.exists(`npc_${t}_walk`))
      scene.anims.create({ key: `npc_${t}_walk`, frameRate: 6, repeat: -1,
                           frames: scene.anims.generateFrameNumbers(`npc_${t}_walk`, { start: 0, end: 5 }) });

    // tap gates: a white bar just past the card reader (hidden in painted rooms, which draw their own)
    this.gates = [];
    for (const [name, t] of Object.entries(room.things || {})) {
      if (!t.gate) continue;
      const bar = scene.add.rectangle(t.x + 12, FLOOR - 9, 2, 18, 0xd8dde2).setDepth(2.8).setVisible(!room.bg);
      this.gates.push({ name, x: t.x, line: t.x + 12, bar, open: 0, playerOpen: 0 });
    }

    // queues
    this.queues = (room.queues || (room.queue ? [room.queue] : [])).map((q) => ({
      ...q, x: room.things[q.thing].x, toward: q.side === "left" ? 1 : -1,
      members: [], coming: [], refill: 0, timer: 1200, open: false,
    }));
    for (const q of this.queues) {
      q.open = this.active(q);
      if (q.open) for (let i = 0; i < q.size; i++) {
        const p = this.person(pick(WORKERS), this.slotX(q, i)); p.face = q.toward; q.members.push(p);
      }
    }
    // standing people and officers
    for (const n of room.npcs || []) {
      if (this.hide(n)) continue;
      const p = this.person(n.type, n.x, n.view || "east");
      p.id = n.id;                                       // a named npc the story can move (byId)
      p.view = n.view || "east"; p.face = n.face ?? 1;
      p.spr.setFlipX(p.view === "east" && p.face < 0);
      if (n.patrol) { p.patrol = n.patrol; p.dir = 1; p.pause = 0; }
      if (n.check) p.check = true;
    }
    // commuters
    this.walkers = room.walkers || 0;
    this.walkTimer = 500;
    for (let i = 0; i < this.walkers; i++) this.commuter(30 + Math.random() * (room.width - 60));
  }

  person(type, x, view = "east") {
    const spr = this.s.add.sprite(Math.round(x), this.FLOOR + 1, `npc_${type}_${view}`)
      .setOrigin(0.5, view === "east" ? FEET_SIDE : FEET_34).setDepth(2.6).setTint(TINT);
    const shadow = this.s.add.ellipse(Math.round(x), this.FLOOR + 2, 28, 8, 0x000000, 0.45).setDepth(2);   // contact shadow at the feet
    const p = { spr, shadow, type, x, face: 1, view };
    if (this.room.umbrellas)                                     // rain: everyone under an open umbrella (handle at hand height)
      p.umb = this.s.add.image(Math.round(x), this.FLOOR + 1 - UMB_HAND - (UMB_LIFT[type] || 0), "umbrella_open")
        .setOrigin(22 / 41, 1).setDepth(2.65).setTint(TINT);
    if (this.room.luggage && type !== "officer" && Math.random() < 0.65)
      p.bag = this.s.add.image(0, 0, pick(BAGS)).setTint(TINT);
    this.all.push(p);
    return p;
  }

  slotX(q, i) { return q.x - q.toward * (10 + i * SPACING); }

  // walk p toward x; returns true once there
  walkTo(p, x, dt, speed = SPEED) {
    const dx = x - p.x;
    if (Math.abs(dx) <= 0.5) {
      p.x = x;
      if (p.spr.anims.isPlaying) p.spr.anims.stop();
      const view = p.view || "east";
      const key = `npc_${p.type}_${view}`;
      if (p.spr.texture.key !== key) p.spr.setTexture(key).setOrigin(0.5, view !== "east" ? FEET_34 : FEET_SIDE);
      p.spr.setFlipX(view === "east" ? p.face < 0 : false);
      return true;
    }
    p.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    if (p.spr.anims.currentAnim?.key !== `npc_${p.type}_walk` || !p.spr.anims.isPlaying)
      p.spr.play(`npc_${p.type}_walk`).setOrigin(0.5, FEET_SIDE);
    p.spr.setFlipX(dx < 0);
    return false;
  }

  // walk to x, fade out there, then gone
  leave(p, x) { p.leaving = x; p.view = "east"; }
  byId(id) { return this.all.find((p) => p.id === id && !p.gone && !p.fading); }
  // walk up to target (anything with .x, e.g. the player) and stop beside him, turned to face him; then onReach().
  // onReach() returning false means "not now" (he's in a dialogue): she waits there and tries again.
  seek(p, target, onReach, { gap = 22, speed = 24 } = {}) {
    p.seek = { target, onReach, gap, speed }; p.leaving = undefined; p.patrol = null;
  }
  remove(p) { p.spr.destroy(); p.bag?.destroy(); p.shadow?.destroy(); p.umb?.destroy(); this.all = this.all.filter((o) => o !== p); }
  // step into a gate in the back wall: turn away, a step up, fade
  through(p) {
    p.gone = true;
    p.spr.anims.stop(); p.spr.setTexture(`npc_${p.type}_back`).setOrigin(0.5, FEET_34).setFlipX(false);
    this.s.tweens.add({ targets: p.spr, y: p.spr.y - 5, alpha: 0, duration: 650, onComplete: () => this.remove(p) });
  }

  commuter(x) {
    const ex = Object.values(this.room.exits || {}).map((e) => e.x);
    if (!ex.length) return;
    const from = x ?? pick(ex);
    const others = ex.filter((e) => e !== from);
    const to = others.length ? pick(others) : (from < this.room.width / 2 ? this.room.width - 10 : 10);
    const p = this.person(pick(WORKERS), from);
    p.commuter = true; p.spr.setAlpha(x === undefined ? 0 : 1);
    if (x === undefined) this.s.tweens.add({ targets: p.spr, alpha: 1, duration: 400 });
    this.leave(p, to);
  }

  gateAt(name) { return this.gates.find((g) => g.name === name); }
  openGate(g, ms, player = false) {
    if (!g) return;
    g.open = Math.max(g.open, ms);
    if (player) g.playerOpen = ms;
    const t = this.room.things[g.name];
    const txt = this.s.add.text(g.x, this.FLOOR - 30, t.beep || "BEEP", { fontFamily: "monospace", fontSize: "7px", color: "#7cc88c" })
      .setOrigin(0.5, 1).setDepth(9);
    this.s.tweens.add({ targets: txt, y: txt.y - 8, alpha: 0, duration: 900, onComplete: () => txt.destroy() });
  }

  // --- Elias and the queues ------------------------------------------------------------------
  get playerQueue() { return this.queues.find((q) => q.members.some((m) => m.player)) || null; }
  get queued() { return !!this.playerQueue; }
  queueFor(name) { return this.queues.find((q) => q.thing === name); }
  onQueueSide(q, px) { return (px - q.x) * q.toward < 0; }
  // the thing is taken while someone is ahead of him
  blocked(name, px) {
    const q = this.queueFor(name);
    if (!q || !this.onQueueSide(q, px)) return false;
    if (this.gateAt(name)?.playerOpen > 0) return false;     // he's tapped through: it's his turn
    const i = q.members.findIndex((m) => m.player);
    return i === -1 ? q.members.length > 0 : i > 0;
  }
  // he walked toward a kiosk/gate and stopped somewhere along its line: he joins it, at the back
  maybeJoin(px, lastMove) {
    if (this.queued) return;
    let best = null;
    for (const q of this.queues) {
      if (!q.open || !this.onQueueSide(q, px) || lastMove !== q.toward || !q.members.length) continue;
      const d = Math.abs(px - q.x);
      if (d <= 10 + q.members.length * SPACING + 24 && (!best || d < Math.abs(px - best.x))) best = q;
    }
    if (best) { best.members.push({ player: true }); best.timer = Math.max(best.timer, 1500); }
  }
  leaveQueue() { for (const q of this.queues) q.members = q.members.filter((m) => !m.player); }
  served(name) {
    const q = this.queueFor(name);
    if (!q || q.members[0]?.player !== true) return;
    q.members.shift(); q.timer = 1400;
  }
  queueTarget() {
    const q = this.playerQueue; if (!q) return null;
    return { x: this.slotX(q, q.members.findIndex((m) => m.player)), toward: q.toward };
  }

  // closed tap gates stop Elias
  clampGates(oldX, x) {
    for (const g of this.gates) {
      if (g.playerOpen > 0) continue;
      if (oldX <= g.line - 6 && x > g.line - 6) x = g.line - 6;
      if (oldX >= g.line + 6 && x < g.line + 6) x = g.line + 6;
    }
    return x;
  }

  // an officer looking his way (for sneaking past): facing him and close enough to see
  watching(px) {
    return this.all.some((p) => p.type === "officer" && !p.gone && Math.abs(px - p.x) < 170 &&
      Math.sign(px - p.x) === (p.patrol && !(p.pause > 0) ? p.dir : p.face));
  }

  // an officer close enough to check Elias
  checker(px) { return this.all.find((p) => p.check && !this.checked.has(p) && Math.abs(p.x - px) < 30); }
  faceTo(p, x) {
    p.face = x < p.x ? -1 : 1; p.patrolStop = true;
    p.spr.anims.stop(); p.spr.setTexture(`npc_${p.type}_east`).setOrigin(0.5, FEET_SIDE).setFlipX(p.face < 0);
  }
  release(p) { this.checked.add(p); p.patrolStop = false; }

  updateQueue(q, dt, ms) {
    const open = this.active(q);
    if (!open) {
      if (q.open) {                                             // the gate shuts: everyone drifts away
        for (const m of [...q.members, ...q.coming]) if (!m.player) this.leave(m, q.spawnX);
        q.members = []; q.coming = [];
      }
      q.open = false; return;
    }
    if (!q.open) { q.open = true; q.refill = 300; }

    q.members.forEach((m, i) => {
      if (m.player) return;
      m.face = q.toward;
      m.arrived = this.walkTo(m, this.slotX(q, i), dt);
    });
    const front = q.members[0];
    if (front && !front.player && front.arrived) {
      q.timer -= ms;
      if (q.timer <= 0) {
        q.members.shift();
        if (q.through) this.through(front);
        else { this.openGate(this.gateAt(q.thing), 1600); this.leave(front, q.leaveX); }
        q.timer = q.through ? 2200 + Math.random() * 1600 : 3000 + Math.random() * 2000;
      }
    }
    // newcomers walk to the back of the line and only join once they get there (no overtaking Elias)
    q.coming = q.coming.filter((m) => {
      m.face = q.toward;
      if (!this.walkTo(m, this.slotX(q, q.members.length), dt, 36)) return true;
      m.arrived = true; q.members.push(m); return false;
    });
    const npcs = q.members.filter((m) => !m.player).length + q.coming.length;
    if (npcs < q.size) {
      q.refill -= ms;
      if (q.refill <= 0) {
        const p = this.person(pick(WORKERS), q.spawnX);
        p.spr.setAlpha(0); this.s.tweens.add({ targets: p.spr, alpha: 1, duration: 400 });
        q.coming.push(p);
        q.refill = 1200 + Math.random() * 2000;
      }
    }
  }

  update(time, dt) {
    const ms = dt * 1000;
    for (const g of this.gates) {
      g.open = Math.max(0, g.open - ms); g.playerOpen = Math.max(0, g.playerOpen - ms);
      g.bar.setAlpha(g.open > 0 || g.playerOpen > 0 ? 0.1 : 1);
    }
    for (const q of this.queues) this.updateQueue(q, dt, ms);

    // people leaving (served, commuters, a shut gate): walk to the door, fade, gone
    for (const p of this.all) {
      const sk = p.seek;
      if (!sk || p.gone || p.fading) continue;
      const side = p.x >= sk.target.x ? 1 : -1;                // she stops on whichever side she came from
      p.view = "east"; p.face = -side;                          // turned towards him when she stops
      if (this.walkTo(p, sk.target.x + side * sk.gap, dt, sk.speed) && Math.abs(p.x - sk.target.x) <= sk.gap + 4)
        if (sk.onReach() !== false) p.seek = null;
    }
    for (const p of [...this.all]) {
      if (p.leaving === undefined || p.fading || p.gone) continue;
      if (this.walkTo(p, p.leaving, dt, p.speed ?? (p.commuter ? 34 : SPEED))) {   // p.speed: someone slower (or quicker)
        p.fading = true;
        this.s.tweens.add({ targets: p.spr, alpha: 0, duration: 350, onComplete: () => this.remove(p) });
      }
    }
    if (this.walkers) {
      const n = this.all.filter((p) => p.commuter).length;
      if (n < this.walkers && (this.walkTimer -= ms) <= 0) { this.commuter(); this.walkTimer = 2500 + Math.random() * 4000; }
    }

    // officers on patrol
    for (const p of this.all) {
      if (!p.patrol || p.patrolStop) continue;
      if (p.pause > 0) { p.pause -= ms; continue; }
      const target = p.patrol[p.dir > 0 ? 1 : 0];
      if (this.walkTo(p, target, dt, 16)) { p.dir = -p.dir; p.pause = 1800 + Math.random() * 1500; p.face = p.dir; this.walkTo(p, target, 0); }
    }

    for (const p of this.all) if (!p.gone) p.spr.x = Math.round(p.x);
    for (const p of this.all) if (p.shadow) { p.shadow.x = Math.round(p.x); p.shadow.setAlpha(0.45 * p.spr.alpha); }   // follow, and fade in/out with the sprite
    for (const p of this.all) if (p.umb) {                       // the umbrella goes where they go (a little forward, in the near hand)
      p.umb.setPosition(p.spr.x + (p.spr.flipX ? -2 : 2), p.spr.y - UMB_HAND - (UMB_LIFT[p.type] || 0)).setAlpha(p.spr.alpha);
    }
    for (const p of this.all) if (p.bag) this.placeBag(p);
  }

  // walking or side-on: the bag hangs from the hand by his pocket; standing in a 3/4 view: it's on the floor by his feet
  placeBag(p) {
    const s = p.spr, b = p.bag;
    b.setAlpha(s.alpha).setVisible(s.visible);
    if (p.gone) { b.setAlpha(0); return; }
    const walking = s.anims.isPlaying;
    if (walking || s.texture.key.endsWith("_east")) {
      const dir = s.flipX ? -1 : 1;
      const bob = walking && (s.anims.currentFrame?.index ?? 0) % 2 ? 1 : 0;
      b.setOrigin(0.5, 0).setDepth(s.depth + 0.01).setFlipX(s.flipX)
        .setPosition(Math.round(s.x + (HAND[0] - 48) * dir), Math.round(this.FLOOR + 1 - (77 - HAND[1]) + bob));
    } else {
      b.setOrigin(0.5, 1).setDepth(s.depth - 0.01).setFlipX(false)
        .setPosition(Math.round(s.x + (p.type.includes("woman") ? -8 : 8)), this.FLOOR + 1);
    }
  }
}
