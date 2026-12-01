// Build mode only: puts the practice simulator (vm/) into the VM and runs vm/setup.sh there.
// In the browser console of  localhost:5173/?build&net  :   await installSim()
// The files go through the hidden root shell (serial port 1) as one gzipped, base64 shell archive; setup.sh's output
// appears in the terminal. Then save the snapshot: saveState().
const FILES = import.meta.glob(["../vm/sim/**/*", "../vm/setup.sh"], { query: "?raw", import: "default" });

const isExec = (p) => /(^|\/)(bin|sbin)\/[^/]+$/.test(p) || p.endsWith(".sh") || p.endsWith("/post") || p.endsWith("/usr/sbin/httpd");

async function shellArchive() {
  const END = "__LANTERN_EOF__";
  let out = "#!/bin/sh\n# the Lantern Isle practice simulator (written by simkit.js)\nset -e\n";
  for (const [key, load] of Object.entries(FILES)) {
    const path = key.replace(/^\.\.\/vm\//, "");
    let text = await load();
    if (text.includes(END)) throw new Error(`${path} contains ${END}`);
    if (!text.endsWith("\n")) text += "\n";
    out += `mkdir -p "$(dirname '${path}')"\ncat > '${path}' <<'${END}'\n${text}${END}\n`;
    if (isExec(path)) out += `chmod 755 '${path}'\n`;
  }
  return out;
}

async function gzipBase64(text) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function setupSimkit(checker) {
  window.installSim = async ({ packages = true, firewalld = false, password = "" } = {}) => {
    const shar = await shellArchive();
    const b64 = await gzipBase64(shar);
    const chunks = b64.match(/.{1,150}/g);
    console.log(`simulator: ${Object.keys(FILES).length} files, ${shar.length} bytes, ${chunks.length} pieces`);
    const run = async (cmd) => { if (!(await checker.run(cmd, 15000))) throw new Error(`failed: ${cmd.slice(0, 80)}`); };
    if (!(await checker.run("true", 5000))) {
      console.log("simulator: no answer from the hidden root shell (serial port 2). In the terminal, as root:\n" +
        "  sed -i '/^ttyS1:/d' /etc/inittab; echo 'ttyS1::respawn:/bin/sh' >> /etc/inittab; kill -HUP 1; pkill -f 'getty.*ttyS1'\n" +
        "then run installSim() again.");
      return "waiting for the hidden root shell";
    }
    await run("rm -rf /opt/lantern-sim /tmp/sim.b64; mkdir -p /opt/lantern-sim; : > /tmp/sim.b64");
    for (let i = 0; i < chunks.length; i++) {
      await run(`printf '%s' ${chunks[i]} >> /tmp/sim.b64`);
      if (i % 20 === 0) console.log(`simulator: ${i + 1}/${chunks.length}`);
    }
    await run("base64 -d /tmp/sim.b64 | gunzip > /tmp/sim.shar && cd /opt/lantern-sim && sh /tmp/sim.shar && rm -f /tmp/sim.b64 /tmp/sim.shar");
    await run("[ -x /opt/lantern-sim/sim/bin/systemctl ] && [ -f /opt/lantern-sim/setup.sh ]");
    console.log("simulator: copied to /opt/lantern-sim. Running setup.sh (its output is in the terminal)...");
    const opts = (packages ? "" : " --no-packages");
    const env = `${firewalld ? "FIREWALLD=1 " : ""}${password ? `PLAYER_PW='${password.replace(/'/g, "")}' ` : ""}`;
    await run(`(cd /opt/lantern-sim && ${env}sh setup.sh${opts} 2>&1 | tee /var/log/lantern-setup.log > /dev/ttyS0) &`);
    return "setup.sh is running: watch the terminal. When it says Done: saveState()";
  };
}
