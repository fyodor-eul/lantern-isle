import Phaser from "phaser";

// The lighthouse room. Placeholder shapes for now; real sprites replace them later.
export function startGame({ ui, onInteract }) {
  class Lighthouse extends Phaser.Scene {
    constructor() { super("lighthouse"); }

    create() {
      // Don't swallow keys globally: the terminal and dialogue need them
      this.input.keyboard.disableGlobalCapture();

      // Room
      this.add.rectangle(160, 90, 320, 180, 0x2b2433);          // back wall
      this.add.rectangle(160, 104, 288, 136, 0x6b4f3a);         // wooden floor
      this.add.rectangle(230, 10, 28, 12, 0x9ec9e8);            // window

      // Solid things the player bumps into
      this.solids = this.physics.add.staticGroup();
      const solid = (x, y, w, h, color) => {
        const r = this.add.rectangle(x, y, w, h, color);
        this.solids.add(r);
        return r;
      };
      solid(160, 30, 320, 20, 0x2b2433);    // top wall
      solid(160, 176, 320, 8, 0x2b2433);    // bottom wall
      solid(8, 90, 16, 180, 0x2b2433);      // left wall
      solid(312, 90, 16, 180, 0x2b2433);    // right wall

      // Interactable objects: name -> shape
      this.things = {
        desk:  solid(70, 56, 52, 20, 0x8a6a4a),
        mabel: solid(280, 62, 22, 40, 0x3a3f4a),
        table: solid(160, 122, 36, 18, 0x8a6a4a),
      };
      this.add.rectangle(70, 50, 16, 10, 0x1a1a1a);             // monitor on the desk
      this.add.rectangle(70, 50, 12, 6, 0x3fbf7f);              // green screen
      this.add.rectangle(160, 119, 10, 7, 0xf2e6c9);            // Ines's note on the table

      // Mabel's blinking LEDs
      for (let i = 0; i < 3; i++) {
        const led = this.add.rectangle(276 + i * 4, 50, 2, 2, 0x3fbf7f);
        this.tweens.add({ targets: led, alpha: 0.2, duration: 300 + i * 170, yoyo: true, repeat: -1 });
      }

      // Player
      this.player = this.add.rectangle(160, 150, 10, 14, 0xf2c94c);
      this.physics.add.existing(this.player);
      this.player.body.setCollideWorldBounds(true);
      this.physics.add.collider(this.player, this.solids);

      // "[E]" prompt that follows whatever is nearby
      this.prompt = this.add.text(0, 0, "E", {
        fontFamily: "monospace", fontSize: "8px", color: "#000", backgroundColor: "#f2c94c",
        padding: { x: 2, y: 0 },
      }).setOrigin(0.5).setVisible(false);

      // Controls
      this.keys = this.input.keyboard.addKeys("UP,DOWN,LEFT,RIGHT,W,A,S,D", false); // false: don't block these keys in text boxes
      this.input.keyboard.on("keydown-E", (event) => {
        if (ui.isOpen()) return;
        event.preventDefault();   // don't let this "e" get typed into the panel we open
        const near = this.nearestThing();
        if (near) onInteract(near.name);
      });
    }

    nearestThing() {
      let best = null, bestDist = 30;
      for (const [name, shape] of Object.entries(this.things)) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, shape.x, shape.y)
          - Math.max(shape.width, shape.height) / 2;
        if (d < bestDist) { best = { name, shape }; bestDist = d; }
      }
      return best;
    }

    update() {
      const body = this.player.body;

      // Freeze the player while a panel is open, and forget keys typed into it
      if (ui.isOpen()) {
        body.setVelocity(0, 0);
        this.input.keyboard.resetKeys();
        this.prompt.setVisible(false);
        return;
      }

      const k = this.keys, speed = 70;
      const vx = (k.LEFT.isDown || k.A.isDown ? -1 : 0) + (k.RIGHT.isDown || k.D.isDown ? 1 : 0);
      const vy = (k.UP.isDown || k.W.isDown ? -1 : 0) + (k.DOWN.isDown || k.S.isDown ? 1 : 0);
      body.setVelocity(vx * speed, vy * speed);
      if (vx && vy) body.velocity.scale(Math.SQRT1_2);

      const near = this.nearestThing();
      this.prompt.setVisible(!!near);
      if (near) this.prompt.setPosition(near.shape.x, near.shape.y - near.shape.height / 2 - 6);
    }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: 320,
    height: 180,
    pixelArt: true,
    backgroundColor: "#0b0b0b",
    physics: { default: "arcade" },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: Lighthouse,
  });
}
