import { V86 } from "v86";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";

// localhost:5173/?build  -> fresh boot, for rebuilding the snapshot
// localhost:5173/        -> load the snapshot (normal play)
export function startLinux() {
  const BUILD = new URLSearchParams(location.search).has("build");

  const term = new Terminal({ convertEol: true, cursorBlink: true, rows: 20, cols: 90 });
  term.open(document.getElementById("terminal"));
  term.write(BUILD ? "BUILD MODE: booting fresh...\r\n" : "Loading Mabel...\r\n");

  const emulator = new V86({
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
    autostart: true,
  });

  term.onData((data) => emulator.serial0_send(data));
  emulator.add_listener("serial0-output-byte", (byte) => term.write(Uint8Array.of(byte)));

  if (!BUILD) {
    emulator.add_listener("emulator-ready", () => {
      setTimeout(() => emulator.serial0_send("\n"), 1000);
    });
  }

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
  return { emulator, term, BUILD };
}
