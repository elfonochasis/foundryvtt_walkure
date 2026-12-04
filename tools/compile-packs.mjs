// Compila los compendios (JSON en src/packs) a LevelDB en packs/
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import fs from "fs";
import path from "path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "src/packs"), dst = path.join(root, "packs");
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
for (const name of fs.readdirSync(src).sort()) {
  await compilePack(path.join(src, name), path.join(dst, name), { log: false, recursive: false });
  console.log("compilado", name);
}
