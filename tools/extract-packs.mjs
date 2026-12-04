// Vuelca los compendios LevelDB de packs/ a JSON en src/packs (tras editarlos en Foundry)
import { extractPack } from "@foundryvtt/foundryvtt-cli";
import fs from "fs";
import path from "path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "packs"), dst = path.join(root, "src/packs");
for (const name of fs.readdirSync(src).sort()) {
  fs.rmSync(path.join(dst, name), { recursive: true, force: true });
  await extractPack(path.join(src, name), path.join(dst, name), { log: false, clean: true });
  console.log("extraído", name);
}
