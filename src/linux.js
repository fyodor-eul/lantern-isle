import { V86 } from "v86";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";

// localhost:5173/?build  -> fresh boot, for rebuilding the snapshot
// localhost:5173/?build&net         -> the same, with a network card (through v86's public relay) for apk add
// localhost:5173/?build&net=URL     -> through another relay: wss://... , wisp://... , or "fetch"
// localhost:5173/        -> load the snapshot (normal play)
export function startLinux() {
  const params = new URLSearchParams(location.search);
  const BUILD = params.has("build");
  const NET = BUILD && params.has("net") ? (params.get("net") || "wss://relay.widgetry.org/") : null;

  const term = new Terminal({ convertEol: true, cursorBlink: true, rows: 20, cols: 90,
    theme: { background: "#000000", foreground: "#e6e6e6", cursor: "#e6e6e6" } });
  term.open(document.getElementById("terminal"));

  // Mabel's machine starts only when she's first needed (a terminal opened: Elias "boots her up"), not with the
  // page: starting her is heavy, and the game stuttered while she did. Until then this stand-in takes the listeners
  // and quietly drops anything sent to her; boot() creates the real machine and hands it everything.
  const listeners = [];
  let real = null;
  const activity = { last: 0 };   // when Mabel last sent anything (for the disk LED)
  const emulator = {
    get booted() { return !!real; },
    add_listener(name, fn) { listeners.push([name, fn]); real?.add_listener(name, fn); },
    remove_listener(name, fn) {
      const k = listeners.findIndex(([n, f]) => n === name && f === fn);
      if (k >= 0) listeners.splice(k, 1);
      real?.remove_listener(name, fn);
    },
    serial0_send(data) { real?.serial0_send(data); },
    serial_send_bytes(port, bytes) { real?.serial_send_bytes(port, bytes); },
    is_running() { return !!real?.is_running(); },
    run() { return real ? real.run() : Promise.resolve(); },
    stop() { return real ? real.stop() : Promise.resolve(); },
    save_state() { return real.save_state(); },
    boot() {
      if (real) return;
      term.write(BUILD ? "BUILD MODE: booting fresh...\r\n" : "Waking Mabel...\r\n");
      real = new V86({
        wasm_path: "/v86/v86.wasm",
        memory_size: 128 * 1024 * 1024,
        vga_memory_size: 8 * 1024 * 1024,
        bios: { url: "/v86/seabios.bin" },
        vga_bios: { url: "/v86/vgabios.bin" },
        cdrom: { url: "/alpine.iso", async: true },
        hda: { url: "/build.img", async: true },
        boot_order: 0x213,
        uart1: true,
        disable_keyboard: true,   // the game and xterm.js handle the keyboard
        disable_mouse: true,      // don't grab the mouse or block right-click
        ...(BUILD ? {} : { initial_state: { url: "/state.bin.zst" } }),
        // the same network card in every mode (a snapshot only restores into the hardware it was saved with):
        // virtio, connected to a relay only in ?build&net
        net_device: { type: "virtio", ...(NET ? { relay_url: NET } : {}) },
        autostart: true,
      });
      for (const [name, fn] of listeners) real.add_listener(name, fn);
      window.v86 = real;
    },
  };

  term.onData((data) => emulator.serial0_send(data));
  emulator.add_listener("serial0-output-byte", (byte) => { term.write(Uint8Array.of(byte)); activity.last = performance.now(); });
  emulator.add_listener("serial1-output-byte", () => { activity.last = performance.now(); });

  if (!BUILD) {
    emulator.add_listener("emulator-ready", () => {
      setTimeout(() => emulator.serial0_send("\n"), 1000);
    });
  }
  if (BUILD) emulator.boot();                               // building the image: straight away

  if (BUILD) {
    window.saveState = async () => {
      const state = await emulator.save_state();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([state]));
      a.download = "state.bin";
      a.click();
    };
  }

  window.emulator = emulator;
  return { emulator, term, BUILD, activity };
}
