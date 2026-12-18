// Quiet Hours build settings.
// - base "./": the built game works from any folder, e.g. fyodor-eul.github.io/quiet-hours/
// - offline: after a build, writes dist/sw.js with a list of every file and a short fingerprint of each,
//   so the phone keeps the whole game and, on an update, fetches only the files that changed.
import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const offline = () => ({
  name: "quiet-hours-offline",
  apply: "build",
  closeBundle() {
    const dist = "dist", files = {};
    // only for building Mabel on the laptop (?build): too big for GitHub, and not needed to play
    for (const f of ["build.img", "alpine.iso"]) rmSync(join(dist, f), { force: true });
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
      .replace("__FILES__", JSON.stringify(files));
    writeFileSync(join(dist, "sw.js"), sw);
    console.log(`offline: ${Object.keys(files).length} files, version ${version}`);
  },
});

export default defineConfig({
  base: "./",
  plugins: [offline()],
  build: { chunkSizeWarningLimit: 4000 },
});
