import Phaser from "phaser";

// Side-view lighthouse room: dark, lit by the keeper's lantern, Mabel's screen and the moon.
const VIEW_W = 320, VIEW_H = 180;
const ROOM_W = 760;            // wider than the screen: the camera follows the keeper
// Layout, left to right: the console room (desk + Mabel) | stone partition with a door | the main room
const DOOR_X = 346;            // centre of the doorway in the partition
const FLOOR = 156;             // y of the floor line (where his feet are)
// Where his feet touch the floor in each 84x84 frame. The still poses are drawn at a
// three-quarter angle, so their feet aren't level: we put the higher foot on the floor
// line, and the nearer foot sits a little into the floor, which reads as depth.
const FEET = { stand: 71 / 84, back: 71 / 84, walk: 73 / 84, jump: 73 / 84 };
// Where his lantern hand is (x, y of the bottom of the hand) inside each 84x84 frame,
// measured from the sprites. The lantern hangs from this point, so it moves with his hand.
const HANDS = {
  walk: [[38, 53], [38, 53], [38, 53], [38, 53], [38, 53], [38, 53]],   // the lantern hand holds still
  stand: [37, 51],
  back: [49, 51],
};
const SPRITE_CX = 42;   // horizontal centre of the 84 px frame

// Extra height (px) added to each jump frame, on top of the lift already drawn in the frames
const JUMP_LIFT = [0, 0, 0, 2, 10, 12, 4, 0];

export function startGame({ ui, onInteract, activity = { last: 0 } }) {
  class Lighthouse extends Phaser.Scene {
    constructor() { super("lighthouse"); }

    preload() {
      this.load.spritesheet("walk", "/sprites/keeper_walk.png", { frameWidth: 84, frameHeight: 84 });
      this.load.spritesheet("jump", "/sprites/keeper_jump.png", { frameWidth: 84, frameHeight: 84 });
      this.load.image("stand", "/sprites/keeper_south-east.png");
      this.load.image("back", "/sprites/keeper_north-east.png");
      this.load.image("lantern", "/sprites/lantern.png");
      for (const name of ["desk", "mabel", "corkboard", "shelf_binders", "fusebox", "clock", "partition", "door",
                          "tidechart", "islandmap", "barometer", "oilskin", "jarshelf", "calendar"]) {
        this.load.image(name, `/props/${name}.png`);
      }
    }

    create() {
      this.input.keyboard.disableGlobalCapture();
      this.makeGlowTexture();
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

      // The keeper
      this.anims.create({
        key: "walk", frameRate: 8, repeat: -1,
        frames: this.anims.generateFrameNumbers("walk", { start: 0, end: 5 }),
      });
      this.anims.create({
        key: "jump", frameRate: 14, repeat: 0,
        frames: this.anims.generateFrameNumbers("jump", { start: 0, end: 7 }),
      });
      this.player = this.add.sprite(420, FLOOR + 1, "stand").setOrigin(0.5, FEET.stand).setDepth(3).setTint(0xa8a8a8);   // a bit darker, to sit in the gloom
      this.facing = 1;

      // His lantern + its light
      this.lantern = this.add.image(0, 0, "lantern").setOrigin(0.5, 0);
      this.lanternLight = this.glow(0, 0, 0xffa24a, 0.57, 0.24);   // radius 0.57 = 30% of the old 1.9
      this.lanternCore = this.glow(0, 0, 0xffd28a, 0.15, 0.30).setDepth(4);   // small hot core over the lantern itself

      this.makeDust();

      // "[E]" prompt
      this.prompt = this.add.text(0, 0, "E", {
        fontFamily: "monospace", fontSize: "8px", color: "#0b0b0b", backgroundColor: "#c9a46a",
        padding: { x: 2, y: 0 },
      }).setOrigin(0.5).setVisible(false).setDepth(10);

      // Camera follows him through the room
      const cam = this.cameras.main;
      cam.setBounds(0, 0, ROOM_W, VIEW_H);
      cam.startFollow(this.player, true, 0.08, 0.08);
      cam.setRoundPixels(true);

      // Controls (false: don't block these keys in the terminal / text boxes)
      this.keys = this.input.keyboard.addKeys("LEFT,RIGHT,A,D,SHIFT", false);
      this.jumping = false;
      this.input.keyboard.on("keydown-SPACE", (event) => {
        if (ui.isOpen() || this.jumping) return;
        event.preventDefault();
        this.jumping = true;
        this.player.play("jump").setOrigin(0.5, FEET.jump);
        this.player.anims.timeScale = 1;
        this.player.once("animationcomplete-jump", () => { this.jumping = false; });
      });
      this.input.keyboard.on("keydown-E", (event) => {
        if (ui.isOpen() || this.jumping) return;
        const near = this.nearestThing();
        if (!near) return;
        event.preventDefault();
        this.using = near;
        onInteract(near);
      });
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
      img("islandmap", 600, 50);
      img("barometer", 648, 62);
      img("jarshelf", 592, 96);
      img("calendar", 660, 100);
      // spiral stairs going up, at the far end
      g.fillStyle(0x0b0c0f);
      for (let i = 0; i < 9; i++) g.fillRect(690 + i * 8, FLOOR - 8 - i * 12, 26, 3);
      g.fillStyle(0x09090b).fillRect(684, 30, 3, FLOOR - 30);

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
        const d = this.add.rectangle(Math.random() * ROOM_W, Math.random() * FLOOR, 1, 1, 0xd9c8a8)
          .setAlpha(0.08 + Math.random() * 0.15).setDepth(6);
        d.vx = (Math.random() - 0.5) * 3; d.vy = 1 + Math.random() * 3;
        this.dust.push(d);
      }
    }

    nearestThing() {
      let best = null, bestDist = 26;
      for (const [name, t] of Object.entries(this.things)) {
        const d = Math.abs(this.player.x - t.x);
        if (d < bestDist) { best = name; bestDist = d; }
      }
      return best;
    }

    update(time, delta) {
      const dt = delta / 1000, p = this.player;

      // dust drifting down through the light
      for (const d of this.dust) {
        d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.y > FLOOR) { d.y = 0; d.x = Math.random() * ROOM_W; }
      }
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
      const busy = performance.now() - activity.last < 150;
      this.diskLed.setAlpha(busy ? (Math.random() < 0.6 ? 1 : 0.3) : 0.15);

      let moving = 0, hurry = false;
      if (ui.isOpen()) {
        this.input.keyboard.resetKeys();
        this.prompt.setVisible(false);
        // at the desk he turns his back to us while using the terminal
        if (this.using === "desk") p.anims.stop(), p.setTexture("back").setFlipX(false).setOrigin(0.5, FEET.back);
      } else {
        this.using = null;
        const k = this.keys;
        moving = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
        hurry = k.SHIFT.isDown;                           // hold Shift to run (a faster walk)
        if (moving) {
          this.facing = moving;
          p.x = Phaser.Math.Clamp(p.x + moving * (hurry ? 80 : 42) * dt, 24, ROOM_W - 70);
          p.setFlipX(moving < 0);
        }
        if (this.jumping) {
          // the jump animation plays out; he can still drift left/right
        } else if (moving) {
          if (p.anims.currentAnim?.key !== "walk" || !p.anims.isPlaying) p.play("walk").setOrigin(0.5, FEET.walk);
          p.anims.timeScale = hurry ? 1.9 : 1;            // walk cycle plays faster so his feet keep up
        } else if (p.texture.key !== "stand") {
          p.anims.stop();
          p.setTexture("stand").setFlipX(this.facing < 0).setOrigin(0.5, FEET.stand);
        }
        const near = this.nearestThing();
        this.prompt.setVisible(!!near);
        if (near) this.prompt.setPosition(Math.round(p.x), FLOOR - 66);   // just above his head
      }

      // lantern hangs from his hand: find the hand in the current frame
      const atDesk = ui.isOpen() && this.using === "desk";
      const lift = this.jumping ? JUMP_LIFT[(p.anims.currentFrame?.index ?? 1) - 1] || 0 : 0;
      p.y = FLOOR + 1 - lift;
      let hand, feetRow;
      if (atDesk) { hand = HANDS.back; feetRow = FEET.back * 84; }
      else if (!this.jumping && p.anims.isPlaying && p.anims.currentAnim?.key === "walk") {
        hand = HANDS.walk[(p.anims.currentFrame?.index ?? 1) - 1]; feetRow = FEET.walk * 84;
      } else { hand = HANDS.stand; feetRow = FEET.stand * 84; }
      const dir = atDesk ? 1 : this.facing;
      const tx = p.x + (hand[0] - SPRITE_CX) * dir;
      const ty = p.y + hand[1] - feetRow - 1;               // ring overlaps the bottom of the hand: he grips it
      // a little lag, like a weight swinging on a handle
      const k = Math.min(1, dt * 20);
      this.lx = this.lx === undefined ? tx : this.lx + (tx - this.lx) * k;
      this.ly = this.ly === undefined ? ty : this.ly + (ty - this.ly) * k;
      const lx = Math.round(this.lx), ly = Math.round(this.ly);
      this.lantern.setPosition(lx, ly).setDepth(atDesk ? 2 : 4);
      const flicker = 0.24 + Math.sin(time / 70) * 0.015 + Math.sin(time / 23) * 0.01;
      this.lanternLight.setPosition(lx, ly + 5).setAlpha(flicker);   // all light strengths: see the glow(...) calls in create()
      this.lanternCore.setPosition(lx, ly + 5);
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
    scene: Lighthouse,
  });
}
