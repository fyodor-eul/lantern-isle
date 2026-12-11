import Phaser from "phaser";
import { CITY_ROOMS, drawPlaceholder } from "./rooms.js";
import { preloadNPCs, People } from "./npcs.js";
import { city, panelOpen, ITEMS, SLOTS } from "./city.js";
import { sfx } from "./audio.js";
import { HEADS } from "./heads.js";
import { addAtmosphere, addPuddles } from "./fx.js";

// Side-view lighthouse room: dark, lit by the keeper's lantern, Mabel's screen and the moon.
const VIEW_H = 180;
let VIEW_W = 320, VIEW_HV = 180;   // what the camera shows: the world is 180 tall; on laptops the view takes the shape of its space
// the view's size: as wide as the game area's shape asks, but never wider than the room (no empty space past its walls).
// A narrow room fills the width instead by showing a little less ceiling (down to 140 of the 180 px). Phones: 320 x 180.
function viewSize(roomW) {
  const a = document.getElementById("game")?.getBoundingClientRect();
  if (!a || !a.height || matchMedia("(pointer: coarse)").matches) return [320, 180];
  const ratio = a.width / a.height;
  const w = Math.max(320, Math.min(Math.round((VIEW_H * ratio) / 2) * 2, roomW, 560));
  const h = Math.max(140, Math.min(VIEW_H, Math.round(w / ratio)));
  return [w, h];
}
const ROOM_BRIGHT = 0.8;       // the lighthouse with the lantern lit: 1.8x as bright (raise or lower this one number)
const MOBILE = matchMedia("(pointer: coarse)").matches;   // phone: touch controls (touch.js)
const ROOM_W = 760;            // the lighthouse is wider than the screen: the camera follows the keeper
// Layout, left to right: the console room (desk + Mabel) | stone partition with a door | the main room
const DOOR_X = 346;            // centre of the doorway in the partition
const FLOOR = 156;             // y of the floor line (where his feet are)
// the lighthouse's stairs: a straight flight along the back wall, rising to the right, from the ground floor's
// right end (foot) to the floor above (top). He walks them himself (stairStep).
const STAIR = { foot: { x: 560, level: 0 }, top: { x: 690, level: 1 } };
// The lane: he can also walk up the screen (into the room, away from us) and down it (towards us).
// room.lane: [up, down] in px from the floor line, set to each room's painted floor. Nothing changes but where he
// stands and who is drawn in front of whom; using things and exits still go by left/right only.
const LANE = [6, 3], LANE_SPEED = 22;
// Where his feet touch the floor in each 84x84 frame. The still poses are drawn at a
// three-quarter angle, so their feet aren't level: we put the higher foot on the floor
// line, and the nearer foot sits a little into the floor, which reads as depth.
const FEET = { stand: 71 / 84, back: 71 / 84, walk: 73 / 84, jump: 73 / 84 };
// his sheets in the coveralls (key, file in sprites/ovr/, spritesheet?)
const OVR_SHEETS = [["walk", "keeper_walk", 1], ["jump", "keeper_jump", 1], ["stand", "keeper_south-east"], ["stand_city", "keeper_south-east_pockets"],
  ["stand_hold", "keeper_south-east_hold"], ["cig_light", "keeper_light", 1], ["cig_stub", "keeper_stub", 1], ["cig_light_umb", "keeper_light_umb", 1],
  ["cig_stub_umb", "keeper_stub_umb", 1], ["walk_hold", "keeper_walk_hold", 1], ["walk_city", "keeper_walk_pockets", 1],
  ["stand_city_umb", "keeper_south-east_pockets_umb"], ["stand_hold_umb", "keeper_south-east_hold_umb"], ["stand_umb", "keeper_south-east_umb"],
  ["walk_city_umb", "keeper_walk_pockets_umb", 1], ["walk_hold_umb", "keeper_walk_hold_umb", 1], ["walk_umb", "keeper_walk_umb", 1],
  ["back", "keeper_north-east"]];
// Where his lantern hand is (x, y of the bottom of the hand) inside each 84x84 frame,
// measured from the sprites. The lantern hangs from this point, so it moves with his hand.
const HANDS = {
  walk: [[38, 48], [38, 48], [38, 48], [38, 48], [38, 48], [38, 48]],   // the lantern hand holds still
  stand: [37, 46],
  back: [49, 46],
  hold: [47, 41],          // elbow bent 90°, forearm level, hand in front of him (coffee, phone, open umbrella...)
  far: [53, 37], farWalk: [51, 37],   // his far hand, forward, holding the umbrella while the near hand is busy
};
const SPRITE_CX = 42;   // horizontal centre of the 84 px frame

// Items he can hold (hotbar). Grip: where the hand holds the little sprite (fraction of its size).
const HELD_ITEMS = ["phone", "ticket", "coffee", "americano", "latte", "espresso", "sandwich", "newspaper", "cigarettes", "umbrella", "note", "keys", "notebook", "fieldnotes", "torch", "cig", "cig_lit"];
// where his mouth is (the cigarette sits here when it's not in his hand), per pose
const MOUTH = { stand: [45, 20], walk: [49, 23] };
const STEP_FRAMES = [1, 4];
const STUB_T = 1.45;          // seconds: dropping a cigarette, stepping on it, grinding it out, stepping back   // walk-cycle frames (1-based) where a foot lands: a footstep plays
const GRIP = { phone: [0.5, 0.6], ticket: [0.5, 0.5], coffee: [0.5, 0.5], newspaper: [0.4, 0.6],
               cigarettes: [0.5, 0.5], umbrella: [0.33, 0.07], cig: [0.25, 0.5], cig_lit: [0.25, 0.5], umbrella_open: [22 / 41, 1],
               note: [0.5, 0.5], keys: [0.4, 0.2], notebook: [0.5, 0.5], fieldnotes: [0.5, 0.5], torch: [0.3, 0.5],
               americano: [0.5, 0.5], latte: [0.5, 0.5], espresso: [0.5, 0.5], sandwich: [0.5, 0.5] };
// a closed umbrella or a cigarette hangs from a straight arm; everything else is held up in front of him
const ARM_DOWN = new Set(["umbrella", "cigarettes"]);

// Extra height (px) added to each jump frame, on top of the lift already drawn in the frames
const JUMP_LIFT = [0, 0, 0, 2, 10, 12, 4, 0];

// dark: start with the lantern unlit (first play); onLit runs once it's lit.
// paused(): true while something else (the prologue) owns the keyboard.
// room: where to start ("lighthouse" or a city room). onRoomChange(room) is called after every door.
export function startGame({ ui, onInteract, activity = { last: 0 }, dark = false, onLit = null, paused = () => false,
                            room = "lighthouse", onRoomChange = null, onCheck = null, onGate = null, onArrive = null,
                            onUse = null, onTrigger = null, canExit = null, onCaught = null, onWatch = null, onEnter = null, onStep = null }) {
  const busy = () => ui.isOpen() || paused() || panelOpen() || !!currentRoom?.scanning || document.body.classList.contains("booting");   // booting: the loading screen is up

  // 1-9: hold that slot (again: put it away)   F: use what he's holding.
  // A plain window listener, registered once for the whole game: Phaser's key queue could deliver a press twice.
  let currentRoom = null;
  window.addEventListener("keydown", (event) => {
    const r = currentRoom;
    if (!r || !r.hotbar || busy() || r.leaving || event.repeat) return;
    const n = "123456789".indexOf(event.key);
    if (n >= 0) { event.preventDefault(); city.select(n); r.refreshHotbar(); r.showHeldName(); return; }
    if (event.key === "f" || event.key === "F") {
      const id = city.held();
      if (id === "lantern" && r.dark) { event.preventDefault(); r.lightLantern(); return; }   // using the lantern in the dark lights it
      if (id) { event.preventDefault(); onUse?.(id); r.refreshHotbar(); }
    }
  });
  const ROOMS = {
    // two floors, one above the other, and the camera follows him up and down the stairs:
    //   level 0, the ground floor (the console room | partition | the main room): the lower half of the world
    //   level 1, the keeper's quarters above it (Tobias's cot, the porthole, the hatch to the lamp): the upper half
    lighthouse: { title: "Lighthouse", width: ROOM_W, spawn: 420, lantern: true,
      height: 2 * VIEW_H, levels: [{ floor: FLOOR + VIEW_H }, { floor: FLOOR }],
      stair: STAIR,
      figures: [{ id: "tobias", tex: "fig_tobias", x: 238, level: 0, face: -1, tint: 0x8e8e8e }] },   // watching over his shoulder
    ...CITY_ROOMS,
  };
  let firstRoom = ROOMS[room] ? room : "lighthouse";
  class Room extends Phaser.Scene {
    constructor() { super("room"); }

    get base() { return this.baseOf(this.level); }
    baseOf(level = 0) { return (this.levels?.[level]?.floor ?? FLOOR) - FLOOR; }
    // data from a door: { room, x, facing }
    init(data) {
      this.roomKey = data?.room || firstRoom;
      this.room = ROOMS[this.roomKey];
      this.roomW = this.room.width;
      this.spawnX = data?.x ?? this.room.spawn;
      for (const e of Object.values(this.room.exits || {}))          // never start on top of a door
        if (Math.abs(this.spawnX - e.x) < 34) this.spawnX = e.x + (e.x < this.roomW / 2 ? 40 : -40);
      this.spawnFacing = data?.facing ?? 1;
      this.leaving = false;
      // floors: one (most rooms) or several stacked (the lighthouse). level: which one he's on; base: how far that
      // floor's line is below the usual FLOOR (0 on a one-floor room), so FLOOR + this.base is where his feet are
      this.levels = this.room.levels || [{ floor: FLOOR }];
      this.roomH = this.room.height || VIEW_H;
      this.level = Math.min(data?.level ?? 0, this.levels.length - 1);
      this.onStair = null;                                 // on the stairs: { t } from the foot (0) to the top (1)
    }

    preload() {
      this.load.spritesheet("walk", "/sprites/keeper_walk.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("jump", "/sprites/keeper_jump.png", { frameWidth: 84, frameHeight: 84 });
      this.load.image("stand", "/sprites/keeper_south-east.png");                // island: lantern hand out, other hand in pocket
      this.load.image("stand_city", "/sprites/keeper_south-east_pockets.png");  // city: both hands in his pockets
      this.load.image("stand_hold", "/sprites/keeper_south-east_hold.png");     // elbow bent, holding something up
      this.load.spritesheet("cig_light", "/sprites/keeper_light.png", { frameWidth: 84, frameHeight: 84 });   // forearm up / hands cupped at his mouth
      this.load.spritesheet("cig_stub", "/sprites/keeper_stub.png", { frameWidth: 84, frameHeight: 84 });     // dropping it / foot on it
      this.load.spritesheet("cig_light_umb", "/sprites/keeper_light_umb.png", { frameWidth: 84, frameHeight: 84 });   // the same, umbrella up
      this.load.spritesheet("cig_stub_umb", "/sprites/keeper_stub_umb.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("walk_hold", "/sprites/keeper_walk_hold.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("walk_city", "/sprites/keeper_walk_pockets.png", { frameWidth: 84, frameHeight: 84 });
      // the same three poses + his far arm forward, holding the umbrella up (both hands busy)
      this.load.image("stand_city_umb", "/sprites/keeper_south-east_pockets_umb.png");
      this.load.image("stand_hold_umb", "/sprites/keeper_south-east_hold_umb.png");
      this.load.image("stand_umb", "/sprites/keeper_south-east_umb.png");
      this.load.spritesheet("walk_city_umb", "/sprites/keeper_walk_pockets_umb.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("walk_hold_umb", "/sprites/keeper_walk_hold_umb.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("walk_umb", "/sprites/keeper_walk_umb.png", { frameWidth: 84, frameHeight: 84 });
      this.load.image("back", "/sprites/keeper_north-east.png");
      if (!this.textures.exists("fig_tobias")) this.load.image("fig_tobias", "/sprites/cast/tobias/south-west.png");
      // the same sheets in the relay-floor coveralls (sprites/ovr/): <key>__ovr, used while he wears them (dress())
      for (const [k, f, sheet] of OVR_SHEETS) {
        if (this.textures.exists(`${k}__ovr`)) continue;
        if (sheet) this.load.spritesheet(`${k}__ovr`, `/sprites/ovr/${f}.png`, { frameWidth: 84, frameHeight: 84 });
        else this.load.image(`${k}__ovr`, `/sprites/ovr/${f}.png`);
      }
      this.load.image("lantern", "/sprites/lantern.png");
      preloadNPCs(this);
      for (const id of Object.keys(ITEMS)) this.load.image(`icon_${id}`, `/items/${id}.png`);   // hotbar icons
      for (const id of HELD_ITEMS) this.load.image(`held_${id}`, `/items/held_${id}.png`);       // in his hand
      this.load.image("umbrella_open", "/items/umbrella_open.png");
      for (const v of ["side", "34", "back"]) this.load.image(`cap_${v}`, `/items/cap_${v}.png`);   // the sailor's cap, worn
      this.load.image("umbrella_front", "/items/umbrella_front.png");
      this.load.image("suitcase", "/items/suitcase.png");               // his one bag, while he's travelling   // held up by his far hand, in front of him
      this.load.image("fig_ines", "/sprites/cast/ines/west.png");          // drawn as a silhouette
      for (const [key, r] of Object.entries(CITY_ROOMS)) if (r.bg) {
        const art = r.bg === true ? key : r.bg;           // bg: "gatehall" -> rooms can share a painting
        if (!this.textures.exists(`room_${art}`)) this.load.image(`room_${art}`, `/rooms/${art}.png`);
        if (r.dayArt && !this.textures.exists(`room_${r.dayArt}`)) this.load.image(`room_${r.dayArt}`, `/rooms/${r.dayArt}.png`);
      }
      for (const name of ["desk", "mabel", "corkboard", "shelf_binders", "fusebox", "clock", "partition", "door",
                          "tidechart", "islandmap", "barometer", "oilskin", "jarshelf", "calendar"]) {
        this.load.image(name, `/props/${name}.png`);
      }
    }

    create() {
      this.fitView();
      this.input.keyboard.disableGlobalCapture();
      if (!this.textures.exists("glow")) this.makeGlowTexture();
      if (!this.textures.exists("speakmark")) {                        // a small down-pointing mark: who's talking
        const t = this.textures.createCanvas("speakmark", 5, 3), c = t.getContext();
        c.fillStyle = "#d9c08a"; c.fillRect(0, 0, 5, 1); c.fillRect(1, 1, 3, 1); c.fillRect(2, 2, 1, 1); t.refresh();
      }
      this.isLighthouse = this.roomKey === "lighthouse";

      if (this.isLighthouse) {
        const firstObj = this.children.list.length;
        this.drawRoom();
        // Interactable things: name -> x position along the floor
        this.things = {
          desk:  { x: 184 },
          mabel: { x: 290 },
          table: { x: 470 },
        };
        // Lights (additive glows)
        this.glow(558, 76, 0x7fa6c8, 1.5, 0.07);               // moonlight through the window
        this.monitorGlow = this.glow(183, 104, 0xc8d4e0, 0.7, 0.12);   // the main screen
        this.glow(141, 109, 0x3fbf7f, 0.45, 0.07);             // the graph screen
        this.glow(290, 110, 0x3fbf7f, 0.7, 0.07);              // Mabel's LEDs
        this.glow(470, 134, 0xf2e6c9, 0.25, 0.06);             // the note, faintly
        // all of that was drawn at one floor's height: it's the ground floor, one storey down
        for (const o of this.children.list.slice(firstObj)) o.y += this.baseOf(0);
        this.drawQuarters();                                   // the floor above
        this.things.cot = { x: 150, level: 1 };
        this.things.porthole = { x: 330, level: 1 };
        this.things.hatch = { x: 52, level: 1 };
      } else {
        this.bgImg = this.room.bg ? this.add.image(0, 0, `room_${this.room.bg === true ? this.roomKey : this.room.bg}`).setOrigin(0, 0).setDepth(0) : null;
        if (!this.room.bg) drawPlaceholder(this, this.room, FLOOR, VIEW_H);
        addAtmosphere(this, this.room);                  // mist, fire, lamp flicker (room.fx)
        this.things = { ...(this.room.things || {}) };
      }
      // doors to other rooms are things too, marked with exit
      for (const [name, e] of Object.entries(this.room.exits || {})) this.things[name] = { ...e, exit: true };

      // The keeper
      if (!this.anims.exists("walk")) this.anims.create({
        key: "walk", frameRate: 8, repeat: -1,
        frames: this.anims.generateFrameNumbers("walk", { start: 0, end: 5 }),
      });
      if (!this.anims.exists("walk_city")) this.anims.create({
        key: "walk_city", frameRate: 8, repeat: -1,
        frames: this.anims.generateFrameNumbers("walk_city", { start: 0, end: 5 }),
      });
      for (const k of ["walk_city_umb", "walk_hold_umb", "walk_umb"]) if (!this.anims.exists(k))
        this.anims.create({ key: k, frameRate: 8, repeat: -1, frames: this.anims.generateFrameNumbers(k, { start: 0, end: 5 }) });
      if (!this.anims.exists("walk_hold")) this.anims.create({
        key: "walk_hold", frameRate: 8, repeat: -1,
        frames: this.anims.generateFrameNumbers("walk_hold", { start: 0, end: 5 }),
      });
      if (!this.anims.exists("jump")) this.anims.create({
        key: "jump", frameRate: 14, repeat: 0,
        frames: this.anims.generateFrameNumbers("jump", { start: 0, end: 7 }),
      });
      for (const k of ["walk", "walk_city", "walk_hold", "walk_city_umb", "walk_hold_umb", "walk_umb", "jump"])   // in the coveralls
        if (!this.anims.exists(`${k}__ovr`) && this.textures.exists(`${k}__ovr`))
          this.anims.create({ key: `${k}__ovr`, frameRate: k === "jump" ? 14 : 8, repeat: k === "jump" ? 0 : -1,
            frames: this.anims.generateFrameNumbers(`${k}__ovr`, { start: 0, end: k === "jump" ? 7 : 5 }) });
      this.standKey = this.dress(this.room.lantern ? "stand" : "stand_city");   // hands in his pockets unless he's holding the lantern
      this.walkKey = this.dress(this.room.lantern ? "walk" : "walk_city");
      this.player = this.add.sprite(this.spawnX, FLOOR + 1 + this.base, this.standKey).setOrigin(0.5, FEET.stand).setDepth(3).setTint(0xa8a8a8);   // a bit darker, to sit in the gloom
      this.facing = this.spawnFacing;
      this.player.setFlipX(this.facing < 0);
      this.playerShadow = this.add.ellipse(this.spawnX, FLOOR + 2 + this.base, 28, 8, 0x000000, 0.42).setDepth(2);   // a soft contact shadow at his feet
      // footsteps: a foot lands on frames 1 and 4 of every 6-frame walk cycle (adjust STEP_FRAMES if they drift)
      this.player.on("animationupdate", (anim, frame) => {
        if (anim.key.startsWith("walk") && STEP_FRAMES.includes(frame.index) && !this.jumping) onStep?.(this.roomKey);
      });

      // City people: queues, gates, commuters, officers
      this.people = this.isLighthouse ? null
        : new People(this, this.room, FLOOR, { active: (q) => (q.gate ? !!city.boarding(q.gate) : true),
                                               hide: (n) => !!(n.unless && city.flags[n.unless]) });   // npc.unless: gone once that flag is set
      if (this.room.journey) this.makeJourneyHud();
      onEnter?.(this.roomKey, this);                       // every way into a room (door, scripted move, reload)
      this.makeWeather();
      // people drawn by hand (Ines in the alley): a dark shape, she can step out of the dark and fade back into it
      this.figures = {};
      for (const f of this.room.figures || []) {
        const img = this.add.image(f.x, FLOOR + 1 + this.baseOf(f.level || 0), f.tex).setOrigin(0.5, 77 / 96).setDepth(2.7).setFlipX(f.face > 0);
        // a silhouette: one flat colour, but a soft dark blue-grey instead of black, and a little see-through, so the
        // wet wall and the lit window show faintly through her: a shadow in the rain, not a hole cut in the picture
        img.full = f.silhouette ? 0.82 : 1;
        if (f.silhouette) img.setTint(0x1c2128).setTintMode(Phaser.TintModes.FILL);
        else if (f.tint) img.setTint(f.tint);              // in the gloom, like Elias (the lighthouse's lantern light brightens the view)
        img.setAlpha(f.hidden ? 0 : img.full);
        this.figures[f.id] = img;
      }
      this.fired = new Set();                              // triggers already fired this visit
      if (this.room.ride)                                   // the train: a while, then the coast
        this.time.delayedCall(this.room.ride, () => onArrive?.(this.roomKey));
      if (this.room.sway)                                   // train / bus: the floor moves now and then
        this.time.addEvent({ delay: 2600, loop: true, callback: () => this.cameras.main.shake(500, 0.004) });

      // His lantern + its light
      this.lantern = this.add.image(0, 0, "lantern").setOrigin(0.5, 0);
      this.lanternLight = this.glow(0, 0, 0xffa24a, 0.57, 0.24);   // radius 0.57 = 30% of the old 1.9
      this.lanternCore = this.glow(0, 0, 0xffd28a, 0.15, 0.30).setDepth(4);   // small hot core over the lantern itself

      this.hasLantern = !!this.room.lantern;               // only on the island
      // hotbar + whatever is in his hand (not on the island: there the hand holds the lantern)
      this.heldImg = this.add.image(0, 0, "held_phone").setVisible(false).setDepth(4).setTint(0xb8b8b8);
      this.mouthImg = this.add.image(0, 0, "held_cig_lit").setVisible(false).setDepth(4).setTint(0xc8c8c8);
      // lighting up: a lighter flame at the tip, a hot core, a warm glow on his face (only while lighting)
      this.flame = this.add.rectangle(0, 0, 1, 3, 0xff9d3a).setOrigin(0.5, 1).setDepth(4.2).setVisible(false);
      this.flameCore = this.add.rectangle(0, 0, 1, 1, 0xfff1b8).setOrigin(0.5, 1).setDepth(4.3).setVisible(false);
      this.flameGlow = this.glow(0, 0, 0xff8f3a, 0.16, 0).setDepth(4.1);
      this.cigAct = null; this.cigT = 0; this.stompY = 0;   // cigAct: "light" | "stub" while one plays (he stands still)
      // the umbrella in his other hand (when it's up and this hand holds something else): behind his body
      this.umbImg = this.add.image(0, 0, "umbrella_front").setVisible(false).setDepth(2.5);
      this.capImg = this.add.image(0, 0, "cap_side").setVisible(false).setDepth(3.05);   // on his head, over his hair
      this.caseImg = this.add.image(0, 0, "suitcase").setOrigin(0.5, 0).setVisible(false).setDepth(2.9).setTint(0xb0b0b0);
      // the torch beam: a cone of cold light, drawn over the dark (additive)
      this.beam = this.add.graphics().setDepth(6.5).setBlendMode(Phaser.BlendModes.ADD);
      this.smoke = 0; this.steam = 0; this.scanning = false;
      this.makeHotbar();                                   // everywhere: one bag for the whole game
      this.showLantern(city.held() === "lantern");        // an ordinary item: only when it's in his hand

      this.makeDust();

      // Darkness until the lantern is lit (first night in the lighthouse only).
      const startDark = dark && this.isLighthouse;
      this.light = { v: startDark ? 0 : 1 };
      this.dark = startDark;
      this.darkness = this.add.rectangle(this.roomW / 2, this.roomH / 2, this.roomW, this.roomH, 0x000000)
        .setDepth(1.5).setAlpha(startDark ? 0.93 : 0);
      // once the lantern is lit the whole room is brighter, in its own colours (a brightness filter on the view)
      this.cameras.main.filters?.internal.clear();
      this.roomBright = this.isLighthouse ? this.cameras.main.filters.internal.addColorMatrix() : null;
      if (this.isLighthouse)
        this.add.rectangle(558, 75 + this.baseOf(0), 28, 42, 0x1a2633).setDepth(1.6).setAlpha(startDark ? 0.5 : 0).setName("window");   // the grey window

      // the prompt over his head: a key cap [I] and what it does ("I  Ticket counter" -> cap "I" + label)
      this.prompt = this.add.text(0, 0, this.dark ? "I  light the lantern" : "I", {
        fontFamily: "monospace", fontSize: "8px", color: "#e3e8ec", backgroundColor: "#0b0d10",
        padding: { x: 3, y: 1 },
      }).setOrigin(0, 0.5).setVisible(false).setDepth(10);
      this.promptKey = this.add.text(0, 0, "I", { fontFamily: "monospace", fontSize: "8px", fontStyle: "bold", color: "#0b0b0b",
        backgroundColor: "#d9c08a", padding: { x: 3, y: 1 } }).setOrigin(1, 0.5).setVisible(false).setDepth(10);
      // signs over the things he can use, so a new player can see where to go: they fade in as he comes closer
      this.signs = {};
      for (const [name, t] of Object.entries(this.things)) {
        if (!t.label || t.hidden) continue;
        this.signs[name] = this.add.text(Math.round(t.x), FLOOR - 86 + this.baseOf(t.level || 0), `▾ ${t.label}`, { fontFamily: "monospace", fontSize: "7px",
          color: "#d9c08a", backgroundColor: "#0b0d10cc", padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setDepth(9).setAlpha(0);
      }

      // Camera follows him through the room
      const cam = this.cameras.main;
      cam.setBounds(0, 0, this.roomW, this.roomH);
      cam.startFollow(this.player, true, 0.08, this.roomH > VIEW_H ? 0 : 0.08);   // a tall room: up and down by hand (followFloor)
      if (this.roomH > VIEW_H) cam.scrollY = this.floorScroll();
      cam.setRoundPixels(true);
      cam.fadeIn(300, 0, 0, 0);

      // Controls (false: don't block these keys in the terminal / text boxes)
      this.keys = this.input.keyboard.addKeys("LEFT,RIGHT,A,D,H,L,UP,DOWN,W,S,K,J,SHIFT", false);   // arrows, WASD, vim hjkl
      this.lane = this.room.lane || LANE;
      this.lift = 0;                                     // px up from the floor line (negative: nearer us)
      this.jumping = false;
      this.input.keyboard.on("keydown-SPACE", (event) => {
        if (busy() || this.jumping) return;
        event.preventDefault();
        this.jumping = true;
        const jk = this.dress("jump");
        this.player.play(jk).setOrigin(0.5, FEET.jump);
        this.player.anims.timeScale = 1;
        this.player.once(`animationcomplete-${jk}`, () => { this.jumping = false; });
      });
      // 1-9 and F are handled by one window listener (see hotbarKeys below), so each press counts once.
      // wheel: next / previous slot
      currentRoom = this;
      this.input.on("wheel", (ptr, objs, dx, dy) => {
        if (!this.hotbar || busy()) return;
        const i = city.sel < 0 ? (dy > 0 ? 0 : SLOTS - 1) : (city.sel + (dy > 0 ? 1 : -1) + SLOTS) % SLOTS;
        city.sel = -1; city.select(i); this.refreshHotbar(); this.showHeldName();
      });
      this.input.keyboard.on("keydown-I", (event) => {          // I: interact
        if (busy() || this.jumping) return;
        if (this.dark) {
          event.preventDefault();
          if (city.held() !== "lantern") { this.toast(MOBILE ? "He needs the lantern in his hand. Tap it on the bar." : "He needs the lantern in his hand. Press its number (1–9)."); return; }
          this.lightLantern(); return;
        }
        const near = this.nearestThing();
        if (!near) {                                         // nothing in reach: say where the nearest thing is, instead of nothing at all
          if (this.queueNear) { this.toast("Someone's ahead of him. Join the line."); return; }
          let best = null;
          for (const t of Object.values(this.things)) if (t.label && !t.hidden && (t.level || 0) === this.level && (!best || Math.abs(t.x - this.player.x) < Math.abs(best.x - this.player.x))) best = t;
          if (best) this.toast(`Nothing here. ${best.x < this.player.x ? "←" : "→"} ${best.label}`);
          return;
        }
        event.preventDefault();
        if (this.things[near].exit) { this.tryExit(this.things[near]); return; }
        if (this.things[near].platform) {                   // a train gate: the officer checks the ticket
          const front = !this.people.blocked(near, this.player.x);
          onGate?.(this.things[near].platform, front, (r) => {
            if (r === "pass") this.passGate(near);
            else if (r === "out") { this.people.leaveQueue(); this.lastMove = 0; }
          });
          return;
        }
        if (this.things[near].gate) {                       // tap the card: the bar lifts for a few seconds
          this.people.openGate(this.people.gateAt(near), 3000, true);
          this.people.served(near);
          this.lastMove = 0;
          return;
        }
        this.using = near;
        onInteract(near, this.roomKey);
      });
    }

    // Through a door: fade out, load the next room, arrive at exit.at facing into the room
    // a door he chose: an officer may be watching (sneak), or the story may say not yet (gate)
    tryExit(exit) {
      if (exit.sneak && this.people?.watching(this.player.x)) {
        onCaught?.(exit, () => {                           // sent back a few steps
          this.player.x += this.player.x < this.roomW / 2 ? 24 : -24;
        });
        return;
      }
      if (exit.gate && canExit && !canExit(exit, this.roomKey)) return;
      this.goTo(exit);
    }

    goTo(exit) {
      if (this.leaving || !ROOMS[exit.to]) return;
      this.leaving = true;
      const cam = this.cameras.main;
      cam.fadeOut(300, 0, 0, 0);
      cam.once("camerafadeoutcomplete", () => {
        let at = exit.at ?? ROOMS[exit.to].spawn;
        // arrive a few steps away from any door, walking into the room
        const target = ROOMS[exit.to], mid = target.width / 2;
        for (const e of Object.values(target.exits || {}))
          if (Math.abs(at - e.x) < 34) at = e.x + (e.x < mid ? 40 : -40);
        onRoomChange?.(exit.to);
        this.scene.restart({ room: exit.to, x: at, facing: at > ROOMS[exit.to].width / 2 ? -1 : 1 });
      });
    }

    // the journey HUD: objective (top left), clock and credit (top right), departures on the screens
    makeJourneyHud() {
      const st = { fontFamily: "monospace", fontSize: "8px", color: "#c8d0d6" };
      // the objective wraps to a second line before it can run into the clock on the right
      this.hudObj = this.add.text(5, 4, "", { ...st, color: "#d9c08a", lineSpacing: 1, wordWrap: { width: VIEW_W - 108, useAdvancedWrap: true } })
        .setScrollFactor(0).setDepth(20);
      this.hudClock = this.add.text(VIEW_W - 10, 4, "", { ...st, padding: { right: 2 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(20);
      const sc = this.room.screen;
      this.screenText = null;                              // the scene object is reused between rooms
      if (sc) {
        if (sc.painted) this.add.rectangle(sc.painted.x, sc.painted.y, sc.painted.w, sc.painted.h, sc.painted.color)   // hide the painted fake rows
          .setOrigin(0, 0).setDepth(1);
        if (!sc.light && !sc.painted) this.add.rectangle(sc.x - 3, sc.y - 3, sc.w + 6, sc.rows * 8 + 15, 0x0b0d10)
          .setOrigin(0, 0).setStrokeStyle(1, 0x3a4148).setDepth(1);
        this.screenText = this.add.text(sc.x, sc.y, "", {
          fontFamily: "monospace", fontSize: "7px", lineSpacing: 1, color: sc.light ? "#1d2a30" : "#e3b15c",
        }).setDepth(1.2);
      }
      // a looping wall screen (the canteen propaganda loop): one line at a time, cycled on a timer.
      // Supersample: render at SSx the display size and scale down, so it stays crisp under the camera zoom.
      const ws = this.room.wallscreen;
      if (ws) {
        const SS = 4, px = parseInt(ws.size || "8", 10);
        const label = this.add.text(ws.x, ws.y, ws.lines[0], {
          fontFamily: "monospace", fontSize: `${px * SS}px`, color: ws.color || "#223038",
          align: "center", lineSpacing: SS, fontStyle: "bold",
        }).setOrigin(0.5).setDepth(1.2).setScale(1 / SS);
        if (ws.shadow) {                                     // offsets are display px; scale up for the supersampled canvas
          const sh = ws.shadow;
          label.setShadow((sh.x ?? 1) * SS, (sh.y ?? 1) * SS, sh.color || "rgba(0,0,0,0.5)", (sh.blur || 0) * SS, false, true);
        }
        let i = 0;
        this.time.addEvent({ delay: ws.period || 2200, loop: true,
          callback: () => { i = (i + 1) % ws.lines.length; label.setText(ws.lines[i]); } });
      }
      this.hudTimer = 0;
      this.updateJourneyHud();
    }
    updateJourneyHud() {
      this.hudObj.setText(city.objective(this.roomKey));
      this.hudClock.setText(`${city.clock()}   \u20a1${city.money}`);
      if (this.screenText) {
        const sc = this.room.screen;
        const rows = city.board(sc.rows).map((tr) => {
          const st = city.status(tr);
          if (sc.compact)            // a small painted board: time, place, gate, * while boarding
            return `${city.fmt(tr.t)} ${tr.dest.toUpperCase().slice(0, 9).padEnd(9)} ${tr.gate}${st === "BOARDING" ? "*" : st === "DEPARTED" ? "-" : " "}`;
          return `${city.fmt(tr.t)} ${tr.dest.toUpperCase().slice(0, 12).padEnd(12)} G${tr.gate} ${st === "BOARDING" ? "BOARD" : st === "DEPARTED" ? "GONE" : ""}`;
        });
        this.screenText.setText((sc.compact || sc.noTitle ? rows : ["DEPARTURES", ...rows]).join("\n"));
      }
    }

    // --- weather: rain, night, a lit window ------------------------------------------------
    makeWeather() {
      const r = this.room;
      this.rain = [];
      if (r.light) this.glow(r.light.x, r.light.y, 0x9fb3c2, r.light.w / 110, 0.38).setDepth(1.5);   // soft pool of window light
      const dark = r.dim ?? (r.night ? 0.26 : 0);
      this.nightRect = dark ? this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x05070a, dark).setOrigin(0, 0).setScrollFactor(0).setDepth(6) : null;
      this.refreshArt();
      this.puddles = null;
      if (!r.rain) return;
      this.puddles = addPuddles(this, { floor: FLOOR, bottom: VIEW_H });   // drops landing, rings where people step
      for (let i = 0; i < 90; i++) {
        const d = this.add.rectangle(Math.random() * VIEW_W, Math.random() * VIEW_H, 1, 4 + Math.random() * 3, 0xa8b8c6,
          0.18 + Math.random() * 0.22).setOrigin(0, 0).setScrollFactor(0).setDepth(7).setAngle(12);
        d.v = 170 + Math.random() * 90;
        this.rain.push(d);
      }
    }
    FLOOR_Y(p) { return Math.round(FLOOR + 1 - (p.lift || 0)); }
    updateWeather(dt) {
      for (const d of this.rain) {
        d.y += d.v * dt; d.x -= d.v * 0.2 * dt;
        if (d.y > VIEW_H) { d.y = -8; d.x = Math.random() * (VIEW_W + 30); }
      }
      if (this.puddles) {
        const walkers = [{ id: "elias", x: this.player.x, y: this.feetY ?? FLOOR + 1 }];
        for (const p of this.people?.all || []) if (p.spr?.visible !== false && p.spr?.alpha > 0.3)
          walkers.push({ id: p, x: p.x, y: this.FLOOR_Y(p) });
        this.puddles.update(dt, walkers);
      }
      // out in the rain without the umbrella up: he gets wet
      if (this.room.rain && !(city.umbrellaOpen && city.has("umbrella"))) city.wet += dt;
    }
    // Ines steps out of the dark (a little toward him), or melts back into it
    showFigure(id, done) {
      const f = this.figures[id]; if (!f) return done?.();
      const dir = f.flipX ? 1 : -1;
      this.tweens.add({ targets: f, alpha: f.full ?? 1, x: f.x + 6 * dir, duration: 900, onComplete: () => done?.() });
    }
    hideFigure(id, done) {
      const f = this.figures[id]; if (!f) return done?.();
      f.setFlipX(!f.flipX);                               // she turns away
      const dir = f.flipX ? 1 : -1;
      this.tweens.add({ targets: f, alpha: 0, x: f.x + 26 * dir, duration: 1600, onComplete: () => done?.() });
    }
    // morning: a room with dayArt swaps to its daylight painting once he has slept, and the night shade lifts
    refreshArt() {
      const day = !!this.room.dayArt && !!city.flags.slept;
      if (day && this.bgImg) this.bgImg.setTexture(`room_${this.room.dayArt}`);
      this.nightRect?.setVisible(!day);
    }

    // Room 3's window at night: the sea, the dark island, and once, a light on the far cliff.
    // Drawn over everything; returns a function that takes it away.
    windowView({ blink = false } = {}) {
      const objs = [], W = VIEW_W, H = 180;
      const g = this.add.graphics().setScrollFactor(0).setDepth(900); objs.push(g);
      g.fillStyle(0x0a0d11).fillRect(0, 0, W, H);                       // sky
      g.fillStyle(0x0e1217).fillRect(0, 70, W, 40);
      g.fillStyle(0x06080b).fillRect(0, 112, W, H - 112);               // sea
      g.fillStyle(0x161c23).fillRect(0, 112, W, 1);                     // horizon
      g.fillStyle(0x030405).fillPoints([{ x: 120, y: 113 }, { x: 140, y: 104 }, { x: 170, y: 100 }, { x: 205, y: 101 },
        { x: 240, y: 96 }, { x: 262, y: 90 }, { x: 274, y: 89 }, { x: 282, y: 96 }, { x: 300, y: 113 }], true);   // the island
      g.fillRect(168, 80, 5, 21); g.fillRect(166, 76, 9, 4); g.fillRect(169, 73, 3, 3);   // the lighthouse, dark
      g.fillRect(266, 86, 7, 4); g.fillRect(270, 83, 1, 3);             // the weather station and its mast
      g.lineStyle(1, 0x1b2129, 0.7);                                    // rain on the glass
      for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = (i * 37) % 150; g.lineBetween(x, y, x - 1, y + 6 + (i % 4) * 2); }
      g.fillStyle(0x15110d);                                            // the frame and the cross bars
      g.fillRect(0, 0, W, 12).fillRect(0, H - 12, W, 12).fillRect(0, 0, 14, H).fillRect(W - 14, 0, 14, H);
      g.fillRect(W / 2 - 2, 0, 4, H).fillRect(0, 58, W, 3);
      const dot = this.add.rectangle(269, 87, 2, 1, 0xdfe8ff).setScrollFactor(0).setDepth(901).setAlpha(0);
      const halo = this.add.image(269, 87, "glow").setTint(0xbfd2ff).setScale(0.22).setScrollFactor(0)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(901).setAlpha(0);
      objs.push(dot, halo);
      g.setAlpha(0); this.tweens.add({ targets: g, alpha: 1, duration: 500 });
      if (blink) this.tweens.add({ targets: [dot, halo], alpha: { from: 0, to: 1 }, delay: 1500, duration: 120,
                                   hold: 500, yoyo: true });
      return () => this.tweens.add({ targets: objs, alpha: 0, duration: 500, onComplete: () => objs.forEach((o) => o.destroy()) });
    }

    // "Card." He holds his card up, a red line sweeps it from the scanner, the scanner blinks green (or red).
    // About a second; Elias can't move meanwhile. off: the officer (from People), ok: green or red.
    scanCard(off, ok, then) {
      const face = off.face || 1, p = this.player;
      const sx = Math.round(off.spr.x + 13 * face), sy = Math.round(off.spr.y - 38);      // the scanner, in his hand
      const tx = Math.round(p.x + 6 * this.facing), ty = Math.round(p.y - 30);             // the card, held up
      this.scanning = true;
      const card = this.add.rectangle(tx, ty, 3, 2, 0xc8d0d6).setDepth(4.2);
      const g = this.add.graphics().setDepth(5);
      const sweep = { t: 0 };
      this.tweens.add({ targets: sweep, t: 1, duration: 450, delay: 150, ease: "Sine.easeInOut",
        onUpdate: () => {
          const y = ty - 2 + 4 * sweep.t;
          g.clear().lineStyle(1, 0xff3b30, 0.55).lineBetween(sx, sy, tx, y);
          g.fillStyle(0xff6b60, 0.9).fillRect(tx - 1, y, 3, 1);
        },
        onComplete: () => {
          g.clear();
          const light = this.add.rectangle(sx, sy - 1, 2, 2, ok ? 0x52ff7a : 0xff3b30).setDepth(5);
          const halo = this.glow(sx, sy - 1, ok ? 0x52ff7a : 0xff3b30, 0.12, 0.6).setDepth(5);
          this.tweens.add({ targets: [light, halo], alpha: 0.15, duration: 140, yoyo: true, repeat: 1,
            onComplete: () => {
              [light, halo, card, g].forEach((o) => o.destroy());
              this.scanning = false;
              then?.();
            } });
        } });
    }

    // turn Elias to face x
    faceTo(x) {
      this.facing = x < this.player.x ? -1 : 1;
      this.player.anims.stop();
      this.player.setTexture(this.standKey).setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
    }

    // --- the view's width (laptops): fills the game area, so there are no black bars at the sides --------
    fitView() {
      const [w, h] = viewSize(this.roomW);
      if (w === VIEW_W && h === VIEW_HV && this.scale.width === w && this.scale.height === h) return false;
      VIEW_W = w; VIEW_HV = h;
      this.scale.setGameSize(w, h);
      this.cameras.main.setSize(w, h);
      return true;
    }
    // the game area changed size while in a room: widen / narrow the view and move the HUD with it
    relayout() {
      if (!this.sys?.isActive() || !this.fitView()) return;
      this.nightRect?.setSize(VIEW_W, VIEW_H);
      this.hudClock?.setX(VIEW_W - 10);
      this.hudObj?.setWordWrapWidth(VIEW_W - 108);
      if (this.hotbar) {
        const S = 13, G = 2, x0 = Math.round(VIEW_W / 2 - (SLOTS * S + (SLOTS - 1) * G) / 2), y0 = VIEW_HV - S - 3;
        this.hotbar.forEach((h, i) => {
          const x = x0 + i * (S + G);
          h.box.setPosition(x, y0); h.icon.setPosition(x + S / 2, y0 + S / 2); h.cnt.setPosition(x + S - 1, y0 + S); this.hotbarNums[i].setPosition(x + 1, y0);
        });
        this.hotLabel.setPosition(VIEW_W / 2, y0 - 2); this.toastText.setX(VIEW_W / 2);
      }
    }

    // --- hotbar ---------------------------------------------------------------------------
    makeHotbar() {
      const S = 13, G = 2, x0 = Math.round(VIEW_W / 2 - (SLOTS * S + (SLOTS - 1) * G) / 2), y0 = VIEW_HV - S - 3;
      this.hotbar = []; this.hotbarNums = [];
      for (let i = 0; i < SLOTS; i++) {
        const x = x0 + i * (S + G);
        const box = this.add.rectangle(x, y0, S, S, 0x0b0d10, 0.72).setOrigin(0, 0).setStrokeStyle(1, 0x3a4148);
        const icon = this.add.image(x + S / 2, y0 + S / 2, "icon_phone").setVisible(false);
        const num = this.add.text(x + 1, y0, String(i + 1), { fontFamily: "monospace", fontSize: "5px", color: "#5d6870" });
        const cnt = this.add.text(x + S - 1, y0 + S, "", { fontFamily: "monospace", fontSize: "6px", color: "#c8d0d6" }).setOrigin(1, 1);
        for (const o of [box, icon, num, cnt]) o.setScrollFactor(0).setDepth(20);
        this.hotbar.push({ box, icon, cnt }); this.hotbarNums.push(num);
      }
      // the name of what he's holding, just above the bar (shown on selecting, then fades: like Minecraft)
      this.hotLabel = this.add.text(VIEW_W / 2, y0 - 2, "", { fontFamily: "monospace", fontSize: "7px", color: "#d9c08a",
        backgroundColor: "#0b0d10", padding: { x: 3, y: 1 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(20).setAlpha(0);
      // a short note that doesn't stop the game (phone, sips...)
      this.toastText = this.add.text(VIEW_W / 2, 16, "", { fontFamily: "monospace", fontSize: "7px", color: "#c8d0d6",
        backgroundColor: "#0b0d10", padding: { x: 4, y: 2 }, align: "center", wordWrap: { width: 230 } })
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(21).setAlpha(0);
      this.refreshHotbar();
    }
    refreshHotbar() {
      if (!this.hotbar) return;
      this.hotbar.forEach((s, i) => {
        const id = city.slots[i], sel = i === city.sel;
        s.box.setStrokeStyle(1, sel ? 0xd9c08a : 0x3a4148).setFillStyle(0x0b0d10, sel ? 0.9 : 0.72);
        s.icon.setVisible(!!id && city.has(id));
        if (id && city.has(id)) s.icon.setTexture(`icon_${id}`);
        const n = id ? city.inv[id] : 0;
        s.cnt.setText(n > 1 ? String(n) : "");
      });
    }
    showHeldName() {
      if (!this.hotLabel) return;
      const id = city.held();
      this.tweens.killTweensOf(this.hotLabel);
      if (!id) return this.hotLabel.setAlpha(0);
      const name = id === "ticket" ? `Ticket: ${city.ticket}` : ITEMS[id].name;
      const n = city.inv[id];
      this.hotLabel.setText(n > 1 ? `${name}  ×${n}` : name).setAlpha(1);
      this.tweens.add({ targets: this.hotLabel, alpha: 0, delay: 1800, duration: 500 });
    }
    toast(text, ms = 3500) {
      if (!this.toastText) return;
      this.tweens.killTweensOf(this.toastText);
      this.toastText.setText(text).setAlpha(1);
      this.tweens.add({ targets: this.toastText, alpha: 0, delay: ms, duration: 600 });
    }

    // through the gate, onto the platform: he steps into the gate and is gone
    passGate(name) {
      this.leaving = true;
      this.people.served(name);
      const p = this.player;
      p.anims.stop(); p.setTexture(this.dress("back")).setFlipX(false).setOrigin(0.5, FEET.stand);
      this.tweens.add({ targets: p, y: p.y - 5, alpha: 0, duration: 700, onComplete: () => {
        this.leaving = false; this.goTo({ to: "express", at: ROOMS.express.spawn });
      } });
    }

    placeHeld(hx, hy, back, dt, mouth) {
      const held = city.held();
      const lit = city.lit > 0;
      this.lastHand = [hx, hy]; this.lastMouth = mouth;   // where a dropped cigarette starts from (stubCig)
      let key = held && held !== "lantern" && `held_${held}`, grip = GRIP[held];
      if (held === "cigarettes") {
        if (city.cig === "mouth") key = null;
        else { key = lit ? "held_cig_lit" : "held_cig"; grip = GRIP.cig; }
      }
      if (held === "umbrella" && city.umbrellaOpen) { key = "umbrella_open"; grip = GRIP.umbrella_open; }
      if (this.cigAct === "stub" && held !== "umbrella") key = null;   // dropping / grinding it out: that hand is empty a moment
      if (key && (!grip || !this.textures.exists(key))) key = null;   // no art for this item: draw nothing, never crash the frame
      const f = this.facing < 0;
      if (key) this.heldImg.setTexture(key).setVisible(true).setFlipX(f).setOrigin(f ? 1 - grip[0] : grip[0], grip[1])
        .setPosition(hx, hy).setDepth(back ? 2 : 4);
      else this.heldImg.setVisible(false);

      // the torch: a cold white cone from the lens, the way he's facing
      this.beam.clear();
      if (held === "torch" && city.torchOn && !back) {
        const lx = hx + 4 * this.facing, ly = hy, L = 110, f2 = this.facing;
        const cone = (len, half, a) => {
          this.beam.fillStyle(0xdfe9ff, a);
          this.beam.fillTriangle(lx, ly - 1, lx + len * f2, ly - half - 4, lx + len * f2, ly + half + 2);
        };
        for (let k = 0; k < 7; k++) cone(L * (1 - 0.09 * k), 26 * (1 - 0.13 * k), 0.032);   // soft: many faint layers
        this.beam.fillStyle(0xf4f8ff, 0.5).fillRect(lx - 1, ly - 1, 2, 2);   // the lens
      }

      // between his lips: filter at the mouth, the glowing tip out in front
      const inMouth = lit && city.cig === "mouth" && !back && this.cigAct !== "stub";
      const catching = this.cigAct === "light" && this.cigT > 0.3;   // the flame's still on it: the tip hasn't caught yet
      this.mouthImg.setVisible(inMouth);
      if (inMouth) this.mouthImg.setTexture(catching ? "held_cig" : "held_cig_lit")
        .setFlipX(f).setOrigin(f ? 1 : 0, 0.5).setPosition(mouth[0], mouth[1]);

      // lighting up: the lighter's flame at the tip, flickering, and its warm light on his face
      const flaming = this.cigAct === "light" && this.cigT > 0.25 && inMouth;
      this.flame.setVisible(flaming); this.flameCore.setVisible(flaming);
      if (flaming) {
        const fx = mouth[0] + 5 * this.facing + (Math.random() < 0.3 ? this.facing : 0), fy = mouth[1] + 2;
        this.flame.setPosition(fx, fy).setSize(1, 2 + Math.floor(Math.random() * 3));
        this.flameCore.setPosition(fx, fy);
        this.flameGlow.setPosition(fx, fy - 2).setAlpha(0.4 + Math.random() * 0.2);
      } else this.flameGlow.setAlpha(0);

      // a thin thread of smoke from the lit end
      let tip = null;
      if (inMouth && !catching) tip = [mouth[0] + 4 * this.facing, mouth[1]];
      else if (lit && key === "held_cig_lit") tip = [hx + 3 * this.facing, hy];
      if (tip && (this.smoke -= dt) <= 0) {
        this.smoke = 0.28;
        const puff = this.add.rectangle(tip[0], tip[1] - 1, 2, 1, 0xd4d9dd, 0.85).setDepth(4);
        this.tweens.add({ targets: puff, y: tip[1] - 16 - Math.random() * 8, x: tip[0] + (Math.random() * 6 - 3), alpha: 0,
                          scaleX: 1.5, scaleY: 2, duration: 1600, onComplete: () => puff.destroy() });
      }

      // coffee: faint wisps of steam curling up from the lid
      if (["coffee", "americano", "latte", "espresso"].includes(held) && key && !back && (this.steam -= dt) <= 0) {
        this.steam = 0.16 + Math.random() * 0.08;
        const cup = this.heldImg.getBounds();
        const x = cup.centerX + (Math.random() * 3 - 1.5), y = cup.top;
        const wisp = this.add.rectangle(x, y, 2, 2, 0xf2f6f8, 0.6).setDepth(4.1);
        const drift = (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.5);
        this.tweens.add({ targets: wisp, y: y - 12 - Math.random() * 8, alpha: 0, scaleX: 1.6, scaleY: 2.2, duration: 1700 + Math.random() * 500,
                          onComplete: () => wisp.destroy() });
        this.tweens.add({ targets: wisp, x: x + drift, duration: 900, yoyo: true, ease: "Sine.easeInOut" });   // a little curl
      }
    }

    showLantern(on) {
      this.lantern.setVisible(on); this.lanternLight.setVisible(on); this.lanternCore.setVisible(on);
    }

    lightLantern() {
      this.dark = false;
      this.prompt.setVisible(false).setText("I");
      const win = this.children.getByName("window");
      this.tweens.add({ targets: this.light, v: 1, duration: 1400, ease: "Sine.easeOut" });
      this.tweens.add({ targets: [this.darkness, win], alpha: 0, duration: 1800, ease: "Sine.easeOut",
        onComplete: () => onLit?.() });
    }

    // A soft round light texture, tinted per light
    makeGlowTexture() {
      const size = 128, tex = this.textures.createCanvas("glow", size, size);
      const ctx = tex.getContext();
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.35, "rgba(255,255,255,0.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      tex.refresh();
    }

    // --- cigarettes: lighting one, and putting one out ---------------------------------------------
    // he stops, cups a lighter to the cigarette at his lips: a flame flickers, the tip catches, then a long first draw
    lightCig() {
      if (this.cigAct) return;
      this.cigAct = "light"; this.cigT = 1.1;
      sfx("lighter", 0.7);
    }
    // the first draw: a bigger cloud than the usual thread of smoke, drifting forward and up
    exhale() {
      const m = this.lastMouth; if (!m) return;
      for (let i = 0; i < 7; i++) this.time.delayedCall(i * 70, () => {
        const puff = this.add.rectangle(m[0] + 3 * this.facing, m[1] + 1, 2, 2, 0xd4d9dd, 0.7).setDepth(4);
        this.tweens.add({ targets: puff, x: m[0] + (10 + Math.random() * 12) * this.facing, y: m[1] - 8 - Math.random() * 10,
                          scaleX: 3, scaleY: 2.5, alpha: 0, duration: 1500 + Math.random() * 500, onComplete: () => puff.destroy() });
      });
    }
    // which gesture frame he's in right now: [texture, frame] or null.
    //   (with the umbrella up: the same frames with his other hand on the handle)
    //   lighting (1.1 s): forearm up, hands cupped at his mouth (while the flame's on it), forearm down again
    //   stubbing (STUB_T s): arm out as he drops it, then he lifts his foot and brings it down on it, grinds, lifts off
    cigPose() {
      if (!this.cigAct) return null;
      const umb = this.umbFar ? "_umb" : "";              // umbrella up in his other hand: the frames with that hand gripping it
      if (this.cigAct === "light") {
        const t = 1.1 - this.cigT;
        return ["cig_light" + umb, t < 0.15 || this.cigT < 0.15 ? 0 : 1];
      }
      const t = STUB_T - this.cigT;                      // drop, lift, press, grind (heel back and forth), lift off
      const f = t < 0.45 ? 0 : t < 0.62 ? 1 : t < 0.78 ? 2 : t < 1.26 ? 3 + (Math.floor((t - 0.78) / 0.08) % 2) : 5;
      return ["cig_stub" + umb, f];
    }
    // what he's wearing: the coveralls (Body slot) swap every sheet for its navy version, if there is one
    dress(key) {
      return city.worn?.body === "coveralls" && this.textures.exists(`${key}__ovr`) ? `${key}__ovr` : key;
    }
    // who is talking (the dialogue is in the panel under the picture): a small mark over their head that bobs.
    // name: the speaker's name as the dialogue shows it, or null. Elias, a hand-drawn figure (Ines), a person in the
    // room (by id, by type, or standing at a thing with that label), or a thing; nobody we can find: no mark.
    markSpeaker(name) {
      this.speaker = name ? String(name).toLowerCase() : null;
      if (!this.speakMark) this.speakMark = this.add.image(0, 0, "speakmark").setOrigin(0.5, 1).setDepth(10).setVisible(false);
    }
    speakerAt() {
      const n = this.speaker;
      if (!n) return null;
      if (n === "elias") return { x: this.player.x, y: (this.feetY ?? FLOOR + 1 + this.base) - 70 };
      const fig = this.figures?.[n];
      if (fig && fig.alpha > 0.2) return { x: fig.x, y: fig.y - fig.displayHeight * fig.originY - 2 };   // the top of her frame
      const key = n.replace(/\s+/g, "");
      const thing = Object.entries(this.things || {}).find(([k, t]) => !t.exit && (k.toLowerCase() === key || (t.label || "").toLowerCase() === n));
      const ppl = (this.people?.all || []).filter((p) => !p.gone && p.spr.visible && p.spr.alpha > 0.2);
      const head = (p) => ({ x: p.spr.x, y: p.spr.y - 70 });
      let p = ppl.find((q) => q.id && q.id.toLowerCase() === key);
      if (!p && thing) p = ppl.filter((q) => Math.abs(q.x - thing[1].x) < 16).sort((a, b) => Math.abs(a.x - thing[1].x) - Math.abs(b.x - thing[1].x))[0];
      if (!p) p = ppl.filter((q) => q.type === key || q.type.startsWith(key)).sort((a, b) => Math.abs(a.x - this.player.x) - Math.abs(b.x - this.player.x))[0];
      if (p) return head(p);
      if (thing) return { x: thing[1].x, y: FLOOR - 72 + this.baseOf(thing[1].level || 0) };
      return null;
    }
    placeSpeaker(time) {
      if (!this.speakMark) return;
      const at = this.speakerAt();
      this.speakMark.setVisible(!!at);
      if (at) this.speakMark.setPosition(Math.round(at.x), Math.round(at.y + Math.sin(time / 220) * 1.2));
    }
    // the keeper's cap, when he has it on: sat on the top of his head in whatever frame he's in (heads.js),
    // side-on when walking, 3/4 standing, from behind at a desk
    placeCap(p) {
      const on = city.worn?.head === "cap" && city.has("cap");
      this.capImg.setVisible(on && p.visible);
      if (!on) return;
      const base = p.texture.key.replace(/__ovr$/, "").replace(/_umb$/, ""), head = HEADS[base];
      if (!head) { this.capImg.setVisible(false); return; }
      const f = head[Math.min(head.length - 1, typeof p.frame.name === "number" ? p.frame.name : 0)] || head[0];
      const view = /^(walk|jump)/.test(base) ? "side" : base === "back" ? "back" : "34";
      const dir = p.flipX ? -1 : 1, w = { side: 13, 34: 14, back: 14 }[view], cx = { side: 6.5, 34: 7, back: 7 }[view];   // crown centre (side: a touch back, over his hair)
      this.capImg.setTexture(`cap_${view}`).setFlipX(dir < 0).setOrigin((dir > 0 ? cx : w - cx) / w, 1)
        .setPosition(Math.round(p.x + (f[0] - SPRITE_CX) * dir), Math.round(p.y + f[1] + (view === "side" ? 5 : 6) - p.originY * 84))
        .setAlpha(p.alpha);
    }
    // drop it and grind it out: the butt falls in front of his feet, a dip as he leans on it, sparks, a last wisp;
    // the dead butt lies on the floor a while. from: "mouth" | "hand" (where it fell from)
    stubCig(from = "hand") {
      const start = (from === "mouth" ? this.lastMouth : this.lastHand);
      if (!start || this.cigAct === "stub") return;
      this.cigAct = "stub"; this.cigT = STUB_T;
      // it lands under his front shoe, and that foot comes straight down on it; drawn behind him, so the shoe covers it
      const dir = this.facing, fx = Math.round(this.player.x + 7 * dir), fy = Math.round(FLOOR + this.base - this.lift);
      const butt = this.add.rectangle(start[0], start[1], 3, 1, 0xd8d4cc).setDepth(2.95);
      const ember = this.add.rectangle(start[0] + 2 * dir, start[1], 1, 1, 0xff7a2a).setDepth(2.96);
      this.tweens.add({ targets: butt, x: fx, y: fy, duration: 280, ease: "Quad.easeIn" });
      this.tweens.add({ targets: ember, x: fx + 2 * dir, y: fy, duration: 280, ease: "Quad.easeIn" });
      this.time.delayedCall(300, () => {                 // it lands: the ember glows on the wet floor a moment
        this.tweens.add({ targets: ember, alpha: 0.5, duration: 120, yoyo: true, repeat: 1 });
      });
      this.time.delayedCall(640, () => {                 // his foot comes down on it (the press frame): weight on it, grind, out
        sfx("scuff", 0.8);
        this.tweens.add({ targets: this, stompY: 1, duration: 110, yoyo: true });
        for (let i = 0; i < 4; i++) {
          const sp = this.add.rectangle(fx + 2 * dir, fy - 1, 1, 1, 0xffa040).setDepth(3.4);
          this.tweens.add({ targets: sp, x: sp.x + (Math.random() * 10 - 5), y: fy - 2 - Math.random() * 5, alpha: 0,
                            duration: 250 + Math.random() * 200, onComplete: () => sp.destroy() });
        }
        ember.setFillStyle(0x3a3836);                     // dead
        for (let i = 0; i < 3; i++) this.time.delayedCall(i * 120, () => {
          const w = this.add.rectangle(fx, fy - 1, 2, 1, 0xd4d9dd, 0.6).setDepth(3.4);
          this.tweens.add({ targets: w, y: fy - 12 - Math.random() * 6, x: fx + (Math.random() * 6 - 3), scaleY: 2, alpha: 0,
                            duration: 1200, onComplete: () => w.destroy() });
        });
      });
      this.time.delayedCall(6000, () => {               // the butt lies there a while, then it's just part of the floor
        this.tweens.add({ targets: [butt, ember], alpha: 0, duration: 1500, onComplete: () => { butt.destroy(); ember.destroy(); } });
      });
    }

    glow(x, y, color, scale, alpha) {
      return this.add.image(x, y, "glow").setTint(color).setScale(scale).setAlpha(alpha)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(1);   // behind the keeper
    }

    drawRoom() {
      const g = this.add.graphics();
      // back wall: dark stone blocks
      g.fillStyle(0x040507).fillRect(0, 0, ROOM_W, FLOOR);
      let seed = 7;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let row = 0; row * 10 < FLOOR; row++) {
        const off = row % 2 ? 0 : 9;
        for (let x = -off; x < ROOM_W; x += 18) {
          const shade = 0x07 + Math.floor(rand() * 3);
          g.fillStyle((shade << 16) | ((shade + 2) << 8) | (shade + 6));
          g.fillRect(x + 1, row * 10 + 1, 16, 8);
        }
      }
      // ceiling beam
      g.fillStyle(0x040507).fillRect(0, 0, ROOM_W, 14);
      // floor: dark planks
      g.fillStyle(0x070605).fillRect(0, FLOOR, ROOM_W, VIEW_H - FLOOR);
      g.fillStyle(0x0c0a08);
      for (let x = 0; x < ROOM_W; x += 24) g.fillRect(x, FLOOR + 2, 22, 2);
      g.fillStyle(0x110e0b).fillRect(0, FLOOR, ROOM_W, 1);

      // ---------- console room (left) ----------
      const img = (key, x, y) => this.add.image(x, y, key).setOrigin(0, 0).setTint(0x6a6a6a);   // props sit in the dark
      img("shelf_binders", 16, 64);
      img("fusebox", 24, 96);
      g.fillStyle(0x16171a).fillRect(30, 14, 2, 82).fillRect(35, 14, 2, 82);      // conduit pipes up to the ceiling
      img("corkboard", 64, 54);
      img("clock", 150, 42);
      img("desk", 118, 82);
      img("mabel", 270, 80);
      // cable bundle: from Mabel's top, up to the ceiling, across, and down into the monitors
      g.lineStyle(1, 0x0b0b0d);
      for (const [mx, dx, sag] of [[284, 176, 6], [287, 182, 9], [291, 188, 4], [294, 196, 11]]) {
        const c = new Phaser.Curves.Spline([mx, 80, mx - 2, 30, mx - 10, 18, (mx + dx) / 2, 18 + sag, dx + 4, 22, dx, 60, dx - 2, 89]);
        c.draw(g, 40);
      }

      // ---------- partition with a door ----------
      img("partition", 330, 14);
      this.door = img("door", 334, 92);      // hinge on the left edge
      this.doorOpen = false;

      // ---------- main room (right) ----------
      img("oilskin", 376, 90);
      img("tidechart", 404, 56);
      // window with bars and the night outside
      g.fillStyle(0x0f1218).fillRect(540, 50, 36, 50);
      g.fillStyle(0x0f1a26).fillRect(544, 54, 28, 42);
      g.fillStyle(0x2a3646).fillRect(560, 60, 3, 3);
      g.fillStyle(0x0f1218).fillRect(557, 54, 2, 42).fillRect(544, 74, 28, 2);
      g.fillStyle(0x7fa6c8, 0.025).fillTriangle(544, 96, 572, 96, 596, FLOOR).fillTriangle(544, 96, 596, FLOOR, 514, FLOOR);
      // the small table with Ines's note
      g.fillStyle(0x0f0c09).fillRect(454, 136, 32, 4).fillRect(468, 140, 4, FLOOR - 140);
      g.fillRect(460, FLOOR - 2, 20, 2);
      g.fillStyle(0xd8ccb2).fillRect(464, 133, 9, 3);
      img("islandmap", 498, 40);

      // ---------- things that glow on their own (drawn above the lights) ----------
      const scr = this.add.graphics().setDepth(2);
      // main screen: white text on black
      scr.fillStyle(0x020203).fillRect(168, 93, 30, 23);
      scr.fillStyle(0xd8d8d8);
      for (let i = 0; i < 6; i++) scr.fillRect(170, 95 + i * 3, 4 + ((i * 7) % 18), 1);
      scr.fillStyle(0xbfbfbf).fillRect(170, 113, 2, 1);
      // tower power LED
      scr.fillStyle(0x4fdc7c).fillRect(213, 151, 1, 1);
      this.diskLed = this.add.rectangle(215.5, 151.5, 1, 1, 0xe0a040).setAlpha(0.15).setDepth(2);
      // the graph screen (redrawn as it scrolls) and the dead screen's static
      this.graph = this.add.graphics().setDepth(2);
      this.graphData = Array.from({ length: 18 }, () => 6 + Math.random() * 4);
      this.staticDots = this.add.graphics().setDepth(2);
      // modem and Mabel LEDs
      this.leds = [];
      const led = (x, y, color, speed) => {
        const l = this.add.rectangle(x + 0.5, y + 0.5, 1, 1, color).setDepth(2);
        this.tweens.add({ targets: l, alpha: 0.15, duration: speed, yoyo: true, repeat: -1, delay: Math.random() * 400 });
        this.leds.push(l);
      };
      led(121, 119, 0x4fdc7c, 300); led(123, 119, 0xe0a040, 170); led(125, 119, 0x4fdc7c, 520);
      let uy = 84;
      for (const h of [6, 6, 10, 6, 14, 6, 6, 10]) {
        led(277, uy + 2, 0x3fbf7f, 250 + Math.random() * 500);
        led(279, uy + 2, Math.random() < 0.2 ? 0xd9a441 : 0x3fbf7f, 250 + Math.random() * 500);
        uy += h + 2;
      }
    }

    makeDust() {
      this.dust = [];
      for (let i = 0; i < 40; i++) {
        const d = this.add.rectangle(Math.random() * this.roomW, Math.random() * (this.roomH - VIEW_H + FLOOR), 1, 1, 0xd9c8a8)
          .setAlpha(0.08 + Math.random() * 0.15).setDepth(6);
        d.vx = (Math.random() - 0.5) * 3; d.vy = 1 + Math.random() * 3;
        this.dust.push(d);
      }
    }

    // back view (north-east), mirrored when the thing is to his left
    faceThing(name) {
      const p = this.player, t = this.things[name];
      const left = t && t.x < p.x - 2;
      if (p.texture.key !== this.dress("back") || p.anims.isPlaying || p.flipX !== left) {
        p.anims.stop();
        p.setTexture(this.dress("back")).setFlipX(left).setOrigin(0.5, FEET.back);
      }
    }

    // a tall room: where the view should be, top edge, for his feet where they are now (on a floor or on the stairs).
    // On a floor that's exactly that floor's storey (and its bottom part when the view is shorter than a storey).
    floorScroll() {
      const feet = this.onStair ? this.stairFeet() : FLOOR + 1 + this.base - (this.lift || 0);
      return Phaser.Math.Clamp(Math.round(feet - (FLOOR + 1) + (VIEW_H - VIEW_HV)), 0, this.roomH - VIEW_HV);
    }
    // the stairs, walked: right (or up) climbs, left (or down) goes down. From the ground floor he simply walks on
    // to the right at its end; from the floor above he steps down onto them at the stairhead (down key).
    // Returns true while he's on them (the usual floor walking is skipped).
    stairFeet() {
      const st = this.room.stair, a = FLOOR + 1 + this.baseOf(st.foot.level), b = FLOOR + 1 + this.baseOf(st.top.level);
      return a + (b - a) * this.onStair.t;
    }
    stairStep(moving, deep, hurry, dt) {
      const st = this.room.stair, p = this.player;
      if (!st || this.jumping) return false;
      if (!this.onStair) {
        if (this.level === st.foot.level && moving > 0 && p.x >= st.foot.x - 1) this.onStair = { t: 0 };
        else if (this.level === st.top.level && deep < 0 && Math.abs(p.x - st.top.x) < 16) this.onStair = { t: 1 };
        else return false;
        this.lift = 0;
      }
      const run = st.top.x - st.foot.x;
      const dir = moving || (deep > 0 ? 1 : deep < 0 ? -1 : 0);
      if (dir) {
        this.onStair.t = Phaser.Math.Clamp(this.onStair.t + dir * (hurry ? 70 : 38) * dt / Math.abs(run), 0, 1);
        this.facing = dir * Math.sign(run);
        p.setFlipX(this.facing < 0);
        if (p.anims.currentAnim?.key !== this.walkKey || !p.anims.isPlaying) p.play(this.walkKey).setOrigin(0.5, FEET.walk);
        p.anims.timeScale = hurry ? 1.6 : 0.85;           // a step at a time
      } else if (p.anims.isPlaying) {
        p.anims.stop(); p.setTexture(this.standKey).setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
      }
      p.x = st.foot.x + run * this.onStair.t;
      if (this.onStair.t >= 1 && dir > 0) { this.level = st.top.level; this.onStair = null; p.x = st.top.x; }
      else if (this.onStair.t <= 0 && dir < 0) { this.level = st.foot.level; this.onStair = null; p.x = st.foot.x - 1; }
      return true;
    }

    // the lighthouse's upper floor (placeholder art until the painted tower): the keeper's quarters.
    // Tobias's cot, a porthole over the sea, a ladder to the hatch (the lamp room), the stairwell at the far end.
    drawQuarters() {
      const g = this.add.graphics();
      g.fillStyle(0x040507).fillRect(0, 0, ROOM_W, FLOOR);
      let seed = 11;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let row = 0; row * 10 < FLOOR; row++) {
        const off = row % 2 ? 0 : 9;
        for (let x = -off; x < ROOM_W; x += 18) {
          const shade = 0x06 + Math.floor(rand() * 3);
          g.fillStyle((shade << 16) | ((shade + 2) << 8) | (shade + 6));
          g.fillRect(x + 1, row * 10 + 1, 16, 8);
        }
      }
      g.fillStyle(0x040507).fillRect(0, 0, ROOM_W, 14);                       // ceiling beam
      g.fillStyle(0x070605).fillRect(0, FLOOR, ROOM_W, VIEW_H - FLOOR);        // floorboards (the ground floor's ceiling)
      g.fillStyle(0x0c0a08);
      for (let x = 0; x < ROOM_W; x += 24) g.fillRect(x, FLOOR + 2, 22, 2);
      g.fillStyle(0x110e0b).fillRect(0, FLOOR, ROOM_W, 1);
      // the ladder up to the hatch (the lamp room)
      g.fillStyle(0x0d0b09).fillRect(42, 14, 3, FLOOR - 14).fillRect(60, 14, 3, FLOOR - 14);
      for (let y = 24; y < FLOOR; y += 12) g.fillRect(42, y, 21, 2);
      g.fillStyle(0x020203).fillRect(36, 8, 34, 6);                           // the hatch, shut
      // Tobias's cot: iron frame, grey blanket folded with regulation corners, a pillow
      g.fillStyle(0x0e0f12).fillRect(104, FLOOR - 22, 96, 3).fillRect(106, FLOOR - 22, 3, 22).fillRect(195, FLOOR - 22, 3, 22);
      g.fillRect(104, FLOOR - 36, 3, 36).fillRect(197, FLOOR - 30, 3, 30);
      g.fillStyle(0x24272d).fillRect(110, FLOOR - 28, 86, 6);
      g.fillStyle(0x2f333a).fillRect(110, FLOOR - 29, 86, 1);
      g.fillStyle(0x4a4d52).fillRect(112, FLOOR - 32, 18, 5);
      // a regulations booklet on the blanket, and his bag under the cot
      g.fillStyle(0x6b5f48).fillRect(164, FLOOR - 30, 7, 2);
      g.fillStyle(0x15130f).fillRect(150, FLOOR - 14, 22, 12);
      // the porthole: the sea at night, the far cliff
      g.fillStyle(0x0f1218).fillCircle(330, 68, 19);
      g.fillStyle(0x0d1824).fillCircle(330, 68, 15);
      g.fillStyle(0x16222f).fillRect(316, 72, 28, 8);
      g.fillStyle(0x0a0f15).fillTriangle(320, 72, 336, 60, 344, 72);
      g.fillStyle(0x0f1218).fillRect(329, 53, 2, 30).fillRect(315, 67, 30, 2);
      // a washstand and a small mirror
      g.fillStyle(0x0e0c0a).fillRect(420, FLOOR - 34, 30, 3).fillRect(424, FLOOR - 31, 3, 31).fillRect(443, FLOOR - 31, 3, 31);
      g.fillStyle(0x2a2f36).fillRect(428, FLOOR - 38, 14, 4);
      g.fillStyle(0x171a1f).fillRect(426, FLOOR - 70, 18, 22);
      // Ines's old chair, a coat on a peg
      g.fillStyle(0x0d0b09).fillRect(480, FLOOR - 26, 22, 3).fillRect(481, FLOOR - 26, 3, 26).fillRect(499, FLOOR - 46, 3, 46);
      g.fillStyle(0x1a1c21).fillRect(540, 70, 12, 34);
      g.fillStyle(0x0d0b09).fillRect(544, 66, 4, 4);
      this.drawStairs();
      // light: the porthole's moonlight, a candle stub on the washstand
      this.glow(330, 68, 0x7fa6c8, 1.0, 0.06);
      this.glow(436, FLOOR - 40, 0xffb060, 0.35, 0.10);
    }

    // the lighthouse's stairs, in the world (both floors): treads and risers up the back wall, a stringer under them,
    // a handrail on posts; the stairwell cut through the floor above, with a railing round it
    drawStairs() {
      const { foot, top } = STAIR;
      const fy = FLOOR + 1 + this.baseOf(foot.level), ty = FLOOR + 1 + this.baseOf(top.level);
      const n = 15, run = (top.x - foot.x) / n, rise = (fy - ty) / n;
      const g = this.add.graphics().setDepth(1.2);
      // the stairwell: the floor above cut open over the flight, its dark underside
      g.fillStyle(0x020203).fillRect(foot.x + 30, ty, top.x - foot.x - 24, VIEW_H - FLOOR + 14);
      // under the flight: the stringer, a dark band following the slope
      g.fillStyle(0x0a0907);
      g.fillPoints([{ x: foot.x - 6, y: fy + 1 }, { x: top.x - 4, y: ty }, { x: top.x + 4, y: ty + 16 }, { x: foot.x + 4, y: fy + 1 }], true);
      // the treads, each lit on its front edge
      for (let i = 0; i < n; i++) {
        const x = Math.round(foot.x - 4 + i * run), y = Math.round(fy - (i + 1) * rise);
        g.fillStyle(0x0f0c0a).fillRect(x, y, Math.ceil(run) + 6, Math.ceil(rise));      // riser
        g.fillStyle(0x2a2219).fillRect(x, y, Math.ceil(run) + 6, 2);                       // tread
        g.fillStyle(0x3a3024).fillRect(x, y, Math.ceil(run) + 6, 1);
      }
      // the handrail: a line at waist height up the slope, on posts every third step
      g.fillStyle(0x15120e);
      for (let i = 0; i <= n; i += 3) {
        const x = Math.round(foot.x + i * run), y = Math.round(fy - i * rise);
        g.fillRect(x, y - 34, 2, 34);
      }
      g.lineStyle(2, 0x1c1812, 1).lineBetween(foot.x, fy - 34, top.x, ty - 34);
      // the railing round the stairwell, upstairs (behind him: he walks in front of it)
      g.fillStyle(0x15120e).fillRect(foot.x + 30, ty - 28, top.x - foot.x - 36, 2);
      for (let x = foot.x + 30; x < top.x - 6; x += 12) g.fillRect(x, ty - 28, 2, 28);
    }

    nearestThing() {
      if (this.dark || this.onStair) return null;
      let best = null, bestDist = 26;
      this.queueNear = false;
      for (const [name, t] of Object.entries(this.things)) {
        if ((t.level || 0) !== this.level) continue;        // the floor above / below: out of reach
        const d = Math.abs(this.player.x - t.x);
        if (d >= Math.max(bestDist, t.reach || 0) || d >= (t.reach || 26)) continue;   // t.reach: people can be talked to from a step away
        if (this.people?.blocked(name, this.player.x)) { this.queueNear = true; continue; }   // someone's ahead of him
        best = name; bestDist = d;
      }
      return best;
    }

    update(time, delta) {
      const dt = delta / 1000, p = this.player;

      // dust drifting down through the light
      for (const d of this.dust) {
        d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.y > this.roomH - VIEW_H + FLOOR) { d.y = 0; d.x = Math.random() * this.roomW; }
      }
      if (this.isLighthouse) this.updateLighthouse(time);
      if (this.room.journey) {                             // the clock runs while he's free to move
        if (!busy()) city.tick(dt);
        if ((this.hudTimer -= dt) <= 0) { this.hudTimer = 0.25; this.updateJourneyHud(); }
      }
      this.people?.update(time, dt);
      // an officer facing him, close enough to see: he notices anything out of place (torch lit in the light, a cigarette)
      if (onWatch && this.people && !busy() && !this.jumping && !this.leaving && this.people.watching(this.player.x)) onWatch(this.roomKey, this.dark);
      if ((this.barTimer = (this.barTimer ?? 0) - dt) <= 0) { this.barTimer = 0.25; this.refreshHotbar(); }
      this.updateWeather(dt);
      if (this.roomH > VIEW_H) {                           // a tall room: the view rises and falls with him
        const cam = this.cameras.main, want = this.floorScroll();
        cam.scrollY += (want - cam.scrollY) * Math.min(1, dt * 6);
        if (Math.abs(want - cam.scrollY) < 0.5) cam.scrollY = want;
      }
      if (this.leaving) return;
      if (!busy()) for (const t of this.room.triggers || [])  // walked past a point: something happens (once a visit)
        if (!this.fired.has(t.id) && Math.abs(this.player.x - t.x) < 8) { this.fired.add(t.id); onTrigger?.(t.id, this); }                            // stepping through a door or gate: hands off
      this.updateCommon(time, dt, p);
    }

    updateLighthouse(time) {
      this.figures?.tobias?.setAlpha(this.dark ? 0.25 : 1);   // a shape by the door until the lantern is lit
      // the graph screen scrolls; the dead screen hisses with static
      if (!this.nextGraph || time > this.nextGraph) {
        this.nextGraph = time + 160;
        this.graphData.shift();
        this.graphData.push(Phaser.Math.Clamp(this.graphData.at(-1) + (Math.random() - 0.5) * 5, 2, 12));
        const gr = this.graph.clear();
        gr.fillStyle(0x020403).fillRect(132, 103, 18, 13);
        gr.fillStyle(0x3fbf7f);
        this.graphData.forEach((v, i) => gr.fillRect(132 + i, 115 - Math.round(v), 1, 1));
        const st = this.staticDots.clear();
        st.fillStyle(0x5a5f66, 0.5);
        for (let i = 0; i < 10; i++) st.fillRect(216 + Math.floor(Math.random() * 18), 99 + Math.floor(Math.random() * 17), 1, 1);
      }
      // the door swings open when he comes close, and closes behind him
      const near = Math.abs(this.player.x - DOOR_X) < 30;
      if (near !== this.doorOpen) {
        this.doorOpen = near;
        this.tweens.killTweensOf(this.door);
        this.tweens.add({ targets: this.door, scaleX: near ? 0.15 : 1, duration: 260, ease: "Sine.easeInOut" });
      }

      // the old monitor flickers a little
      this.monitorGlow.setAlpha(0.11 + Math.sin(time / 90) * 0.01 + (Math.random() < 0.02 ? 0.03 : 0));
      // the tower's disk LED flickers while Linux is busy
      const diskBusy = performance.now() - activity.last < 150;
      this.diskLed.setAlpha(diskBusy ? (Math.random() < 0.6 ? 1 : 0.3) : 0.15);
    }

    updateCommon(time, dt, p) {
      if (this.hotbar) {                                   // holding something: one hand out of his pocket
        if (city.lit > 0) {
          city.lit = Math.max(0, city.lit - dt);
          if (city.lit === 0) {                             // burnt down: he drops the butt and grinds it out; the next one is in his hand
            const from = city.cig; city.cig = "hand"; this.refreshHotbar();
            this.stubCig(from); this.toast("Down to the filter. He drops it and grinds it out.");
          }
        }
        if (this.cigAct && (this.cigT -= dt) <= 0) {      // lighting / stubbing finished
          const was = this.cigAct; this.cigAct = null;
          if (was === "light") this.exhale();
        }
        let held = city.held();
        if (held === "cigarettes" && city.cig === "mouth") held = null;       // it's in his mouth: hands back in his pockets
        if (held === "cap") held = null;                   // worn, or folded in his coat: nothing in his hands
        this.carrying = !!this.room.journey && !this.room.noBag && !(city.chapter === "saltgate" && city.flags.room && !city.flags.slept);
        const down = held && (ARM_DOWN.has(held) || held === "lantern") && !(held === "umbrella" && city.umbrellaOpen);
        const bagHand = !held && this.carrying;            // nothing else in his hand: the bag hangs from it
        this.standKey = bagHand ? "stand" : !held ? "stand_city" : down ? "stand" : "stand_hold";
        this.walkKey = bagHand ? "walk" : !held ? "walk_city" : down ? "walk" : "walk_hold";
        this.bagNear = bagHand;
        // umbrella up and not the thing in his near hand: his far arm comes forward and holds it
        this.umbFar = city.umbrellaOpen && city.has("umbrella") && city.held() !== "umbrella" && held !== "lantern";
        // travelling with something in his near hand: the bag is in his far hand, which can't hold the umbrella up too
        if (this.umbFar && this.carrying) {
          city.umbrellaOpen = false; this.umbFar = false;
          this.toast("Two hands, three things. He folds the umbrella.");
        }
        if (this.umbFar) { this.standKey += "_umb"; this.walkKey += "_umb"; }
        this.standKey = this.dress(this.standKey); this.walkKey = this.dress(this.walkKey);   // in the coveralls?
      }
      let moving = 0, hurry = false;
      if (busy()) {
        this.input.keyboard.resetKeys();
        this.prompt.setVisible(false);
        // a dialogue / panel opened while he was walking (a trigger, a check): he stops, not walking on the spot
        if (!this.using && !this.jumping && p.anims.isPlaying && /^walk/.test(p.anims.currentAnim?.key || "")) {
          p.anims.stop(); p.setTexture(this.standKey).setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
        }
        // while using something he keeps his back to us, facing it
        if (this.using) this.faceThing(this.using);
      } else {
        if (this.using) { this.people?.served(this.using); this.lastMove = 0; }   // done at the kiosk: out of the queue
        this.using = null;
        const k = this.keys;
        moving = (k.RIGHT.isDown || k.D.isDown || k.L.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown || k.H.isDown ? 1 : 0);   // arrows, A/D, or vim h/l
        let deep = (k.UP.isDown || k.W.isDown || k.K.isDown ? 1 : 0) - (k.DOWN.isDown || k.S.isDown || k.J.isDown ? 1 : 0);   // up/down the lane
        hurry = k.SHIFT.isDown;                           // hold Shift to run (a faster walk)
        let stopAt = null;
        const pp = this.people;
        if (pp?.queued) {
          // in the queue: no pushing in. Walking away leaves the queue; otherwise he shuffles up with it
          const q = pp.queueTarget();
          if (moving === -q.toward) pp.leaveQueue();
          else {
            moving = Math.abs(q.x - p.x) > 0.5 ? Math.sign(q.x - p.x) : 0;
            hurry = false; stopAt = q.x;
            deep = Math.abs(this.lift) > 0.5 ? -Math.sign(this.lift) : 0;   // in a line: he steps into it
            if (!moving) this.facing = q.toward;
          }
        }
        if (this.cigAct) moving = deep = 0;               // lighting up / stubbing one out: he stands still for it
        if (this.jumping) deep = 0;
        const stairs = this.stairStep(moving, deep, hurry, dt);
        if (stairs) moving = deep = 0;
        if (deep) {
          const nl = Phaser.Math.Clamp(this.lift + deep * LANE_SPEED * (hurry ? 1.6 : 1) * dt, -this.lane[1], this.lane[0]);
          if (nl === this.lift) deep = 0; else this.lift = nl;           // at the edge of the floor: he stops there
        }
        if (moving) {
          this.facing = moving;
          const oldX = p.x;
          let nx = p.x + moving * (hurry ? 80 : 42) * dt;
          if (stopAt !== null) nx = moving > 0 ? Math.min(nx, stopAt) : Math.max(nx, stopAt);
          if (pp) nx = pp.clampGates(oldX, nx);
          const st = this.room.stair;
          p.x = Phaser.Math.Clamp(nx, 16, st && this.level === st.foot.level ? st.foot.x : this.roomW - (this.isLighthouse ? 70 : 16));
          p.setFlipX(moving < 0);
          this.lastMove = moving;
        } else if (!deep) pp?.maybeJoin(p.x, this.lastMove);   // walked up to the line and stopped: he's in it

        // an officer steps in: "Card."
        const off = pp && !this.jumping && pp.checker(p.x);
        if (off && onCheck) {
          pp.faceTo(off, p.x);
          this.facing = off.x < p.x ? -1 : 1;
          p.anims.stop(); p.setTexture(this.standKey).setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
          pp.checked.add(off);
          this.scanCard(off, true, () => onCheck(() => pp.release(off), this.roomKey));
          return;
        }
        if (this.jumping) {
          // the jump animation plays out; he can still drift left/right
        } else if (stairs) {
          // on the stairs: stairStep has the walk
        } else if (moving || deep) {                      // (up/down the lane: his side-on walk, for now)
          if (p.anims.currentAnim?.key !== this.walkKey || !p.anims.isPlaying) p.play(this.walkKey).setOrigin(0.5, FEET.walk);
          p.anims.timeScale = hurry ? 1.9 : 1;            // walk cycle plays faster so his feet keep up
        }
        const near = this.nearestThing();
        if (!moving && !deep && !this.jumping && !stairs) {
          const pose = this.cigPose();
          // lighting up / stubbing one out: his own gesture frames (not with the umbrella up: those poses carry it)
          if (pose) {
            p.anims.stop();
            const pk = this.dress(pose[0]);
            if (p.texture.key !== pk || p.frame.name !== pose[1]) p.setTexture(pk, pose[1]).setOrigin(0.5, FEET.stand);
            p.setFlipX(this.facing < 0);
          }
          // standing next to something he can use (I): he turns to face it, back to us
          else if (near) this.faceThing(near);
          else if (p.texture.key !== this.standKey || p.anims.isPlaying) {
            p.anims.stop();
            p.setTexture(this.standKey).setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
          }
        }
        const queueHint = !near && this.queueNear && !pp?.queued;   // the kiosk/gate is taken: join the line
        for (const [name, sg] of Object.entries(this.signs)) {     // signs: brighter as he comes closer, gone when he's there
          const d = Math.abs(p.x - this.things[name].x);
          sg.setAlpha(this.dark || name === near ? 0 : Math.max(0, Math.min(0.9, 1.15 - d / 170)));
        }
        this.prompt.setVisible(!!near || this.dark || queueHint);
        if (near && !this.dark) this.prompt.setText(this.things[near].exit || this.room.journey ? `I  ${this.things[near].label}` : "I");
        if (queueHint) this.prompt.setText("Queue");
        const sh = this.room.stair && !this.onStair && !this.dark && this.level === this.room.stair.top.level && Math.abs(p.x - this.room.stair.top.x) < 16;
        if (sh && !near) { this.prompt.setVisible(true).setText(MOBILE ? "\u25bc Downstairs" : "\u2193 Downstairs"); }
        if (near || this.dark || queueHint || sh) this.prompt.setPosition(Math.round(p.x), Math.round(FLOOR + this.base - 71 - this.lift));   // just above his head
      }
      // split the prompt into a key cap and its label: "I  Ticket counter" -> [I] Ticket counter (centred over his head)
      if (this.prompt.visible) {
        const t = this.prompt.text;
        let keyed = false;
        if (/^I(\s|$)/.test(t)) { this.prompt.setText(t.replace(/^I\s*/, "") || "use"); this.promptLast = this.prompt.text; keyed = true; }
        else if (t === this.promptLast) keyed = true;
        const cx = this.prompt.x, kw = keyed ? this.promptKey.width + 2 : 0, left = Math.round(cx - (kw + this.prompt.width) / 2);
        this.promptKey.setVisible(keyed).setPosition(left + this.promptKey.width, this.prompt.y);
        this.prompt.setX(left + kw);
      } else this.promptKey.setVisible(false);

      // lantern hangs from his hand: find the hand in the current frame
      const atDesk = p.texture.key.startsWith("back");      // back to us: the lantern hangs in front of him, out of sight
      const lift = this.jumping ? JUMP_LIFT[(p.anims.currentFrame?.index ?? 1) - 1] || 0 : 0;
      const feet = this.onStair ? this.stairFeet() : FLOOR + 1 + this.base - this.lift;   // on the stairs: their slope under him
      p.y = Math.round(feet) - lift + (this.stompY || 0);   // stompY: he leans onto one foot, grinding out a cigarette
      this.feetY = Math.round(feet);                       // People draws whoever is nearer us in front of him
      if (this.playerShadow) {                              // the shadow stays on the floor (doesn't rise with a jump) and shrinks a touch mid-air
        this.playerShadow.x = Math.round(p.x); this.playerShadow.y = Math.round(feet + 1);
        this.playerShadow.setScale(Math.max(0.6, 1 - lift / 40), 1).setVisible(!this.dark);
      }
      let hand, feetRow;
      if (atDesk) { hand = HANDS.back; feetRow = FEET.back * 84; }
      else if (!this.jumping && p.anims.isPlaying && p.anims.currentAnim?.key === this.walkKey) {
        hand = this.walkKey.startsWith("walk_hold") ? HANDS.hold : HANDS.walk[(p.anims.currentFrame?.index ?? 1) - 1]; feetRow = FEET.walk * 84;
      } else { hand = this.standKey.startsWith("stand_hold") ? HANDS.hold : HANDS.stand; feetRow = FEET.stand * 84; }
      const dir = atDesk ? (p.flipX ? -1 : 1) : this.facing;
      let tx = p.x + (hand[0] - SPRITE_CX) * dir;
      let ty = p.y + hand[1] - feetRow - 1;                 // ring overlaps the bottom of the hand: he grips it
      // the lantern is an ordinary item: it hangs from his near hand only while it's the one he holds
      const lanternOut = city.held() === "lantern";
      this.showLantern(lanternOut);
      const nearHand = [tx, ty];
      // a little lag, like a weight swinging on a handle
      const k = Math.min(1, dt * 20);
      this.lx = this.lx === undefined ? tx : this.lx + (tx - this.lx) * k;
      this.ly = this.ly === undefined ? ty : this.ly + (ty - this.ly) * k;
      const lx = Math.round(this.lx), ly = Math.round(this.ly);
      const lv = this.light.v;
      this.lantern.setPosition(lx, ly).setDepth(atDesk ? 2 : 4).setAlpha(0.35 + 0.65 * lv);
      if (this.hotbar) {
        const walking = !this.jumping && p.anims.isPlaying && p.anims.currentAnim?.key === this.walkKey;
        // umbrella up, near hand busy: his far hand holds it up in front of him (the _umb frames draw that arm)
        const other = !!this.umbFar && !atDesk && !lanternOut;
        this.umbImg.setVisible(other);
        if (other) {
          const far = walking ? HANDS.farWalk : HANDS.far;
          this.umbImg.setFlipX(this.facing < 0).setOrigin(this.facing < 0 ? 1 - 26 / 41 : 26 / 41, 1)
            .setPosition(Math.round(p.x + (far[0] - SPRITE_CX) * this.facing), Math.round(p.y + far[1] - feetRow + 1));
        }
        // the bag: in his near hand if it's free (in front of him), otherwise in his far hand (behind him)
        const bag = !!this.carrying;
        this.caseImg.setVisible(bag);
        if (bag && atDesk) {                       // back to the camera (at a window, a desk): the bag hangs by his right side
          this.caseImg.setDepth(4).setFlipX(false).setPosition(Math.round(p.x + (HANDS.back[0] - SPRITE_CX)), Math.round(p.y + HANDS.back[1] - feetRow));
        } else if (bag) {
          const bob = walking && ((p.anims.currentFrame?.index ?? 1) % 2) ? 1 : 0;
          if (this.bagNear) this.caseImg.setDepth(4).setPosition(Math.round(nearHand[0]), Math.round(nearHand[1]) - 1 + bob);
          else this.caseImg.setDepth(2.9).setPosition(Math.round(p.x + (44 - SPRITE_CX) * this.facing), Math.round(p.y + 46 - feetRow + bob));
          this.caseImg.setFlipX(this.facing < 0);
        }
        const m = walking ? MOUTH.walk : MOUTH.stand;
        const bowed = this.cigPose() ? 1 : 0;              // in the gesture frames his head is bowed a pixel
        const mouth = [Math.round(p.x + (m[0] - SPRITE_CX) * this.facing), Math.round(p.y + m[1] + bowed - feetRow)];
        this.placeHeld(Math.round(nearHand[0]), Math.round(nearHand[1]), atDesk, dt, mouth);
      }
      this.placeCap(p);
      this.placeSpeaker(time);
      this.roomBright?.colorMatrix.brightness(1 + ROOM_BRIGHT * lv);
      const flicker = 0.24 + Math.sin(time / 70) * 0.015 + Math.sin(time / 23) * 0.01;
      this.lanternLight.setPosition(lx, ly + 5).setAlpha(flicker * lv);   // all light strengths: see the glow(...) calls in create()
      this.lanternCore.setPosition(lx, ly + 5).setAlpha(0.30 * lv);
      // the keeper is a dark shape until the light comes up. The lit room is brightened as a whole (roomBright), so
      // his tint is divided by the same amount: he ends up as dark as in every other room, not glowing in the gloom
      const bright = 1 + (this.roomBright ? ROOM_BRIGHT * lv : 0);
      const t = Math.round((0x40 + (0xa0 - 0x40) * lv) / bright);
      p.setTint((t << 16) | (t << 8) | t);
      const tob = this.figures?.tobias;                                     // Tobias, the same
      if (tob) { const u = Math.round((0x40 + (0x96 - 0x40) * lv) / bright); tob.setTint((u << 16) | (u << 8) | u); }
      this.capImg.setTint((t << 16) | (t << 8) | t);
    }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: VIEW_W,
    height: VIEW_H,
    pixelArt: true,
    backgroundColor: "#07080b",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: Room,
  });
}
