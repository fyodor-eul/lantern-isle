// Quiet Hours build settings.
// - base "./": the built game works from any folder, e.g. fyodor-eul.github.io/quiet-hours/
// - offline: after a build, writes dist/sw.js with a list of every file and a short fingerprint of each,
//   so the phone keeps the whole game and, on an update, fetches only the files that changed.
// - Mabel's disk (build.img) and CD (alpine.iso) go up in 256 KB pieces, leaving out the empty ones (most of the
//   disk is empty). The offline keeper (sw.js) puts them back together when she reads them. The disk is kept on
//   the phone; the CD only comes down if she ever reads it (she runs from her disk).
import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const PIECE = 256 * 1024;
const split = (dist, name) => {
  const p = join(dist, name);
  if (!existsSync(p)) return null;
  const buf = readFileSync(p), parts = [];
  mkdirSync(join(dist, "disk"), { recursive: true });
  for (let i = 0; i * PIECE < buf.length; i++) {
    const piece = buf.subarray(i * PIECE, (i + 1) * PIECE);
    if (!piece.some((b) => b !== 0)) continue;               // all empty: not sent, the keeper fills in zeros
    writeFileSync(join(dist, "disk", `${name}.${i}`), piece);
    parts.push(i);
  }
  rmSync(p);
  return { size: buf.length, piece: PIECE, parts };
};

const offline = () => ({
  name: "quiet-hours-offline",
  apply: "build",
  closeBundle() {
    const dist = "dist", files = {};
    const disks = {};
    for (const name of ["build.img", "alpine.iso"]) { const d = split(dist, name); if (d) disks[name] = d; }
    const walk = (dir) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (f !== "sw.js" && !f.startsWith(".")) {
          files[relative(dist, p).split("\\").join("/")] = createHash("sha1").update(readFileSync(p)).digest("hex").slice(0, 12);
        }
      }
    };
    walk(dist);
    const version = createHash("sha1").update(JSON.stringify(files)).digest("hex").slice(0, 12);
    const sw = readFileSync("sw-template.js", "utf8")
      .replace("__VERSION__", version)
      .replace("__FILES__", JSON.stringify(files))
      .replace("__DISKS__", JSON.stringify(disks));
    writeFileSync(join(dist, "sw.js"), sw);
    console.log(`offline: ${Object.keys(files).length} files, version ${version}`);
    for (const [n, d] of Object.entries(disks)) console.log(`  ${n}: ${d.parts.length} of ${Math.ceil(d.size / PIECE)} pieces (${(d.parts.length * PIECE / 1048576).toFixed(0)} of ${(d.size / 1048576).toFixed(0)} MB)`);
  },
});

export default defineConfig({
  base: "./",
  plugins: [offline()],
  build: { chunkSizeWarningLimit: 4000 },
});
