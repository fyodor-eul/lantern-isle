// Runs hidden test commands on serial port 1 (a root shell the player never sees).
// A test passes when its exit code is 0.
export function createChecker(emulator) {
  const pending = new Map(); // id -> resolve function
  let line = "";
  let counter = 0;

  emulator.add_listener("serial1-output-byte", (byte) => {
    const ch = String.fromCharCode(byte);
    if (ch !== "\n") { line += ch; return; }
    const m = line.match(/@@(c\d+):(\d+)@@/);   // digits only, so the echoed "$?" never matches
    line = "";
    if (!m) return;
    const done = pending.get(m[1]);
    if (done) { pending.delete(m[1]); done(m[2] === "0"); }
  });

  function run(cmd, timeoutMs = 5000) {
    const id = "c" + ++counter;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { pending.delete(id); resolve(false); }, timeoutMs);
      pending.set(id, (ok) => { clearTimeout(timer); resolve(ok); });
      const text = `( ${cmd} ) >/dev/null 2>&1; echo "@@${id}:$?@@"\n`;
      emulator.serial_send_bytes(1, new TextEncoder().encode(text));
    });
  }

  return { run };
}
