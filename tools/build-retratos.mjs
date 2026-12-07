// Genera assets/retratos/*.svg (estilo foto de expediente) y actualiza los compendios.
// Uso: npm run retratos
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { GENERICOS, BESTIARIO, TROPAS_SUD, iconoVehiculo, iconoVehiculoCdB, retratoPM, retratoCdB } from "./retratos.config.mjs";
const require = createRequire(import.meta.url);
const icons = require("@iconify-json/game-icons/icons.json").icons;
const autores = JSON.parse(fs.readFileSync(new URL("./game-icons-autores.json", import.meta.url)));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "assets/retratos");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const TINTA = "#26231d", ROJO = "#8b1e1e", PAPEL = "#ece0c0", PAPEL2 = "#e2d3ab";
const usados = new Set();
const cuerpo = (id, color) => {
  if (!icons[id]) throw new Error("Icono inexistente: " + id);
  usados.add(id);
  return icons[id].body.replaceAll("currentColor", color).replace(/<path d="M0 0h512v512H0z"\/>/, "");
};
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function retrato([principal, insignia]) {
  const ins = insignia ? `
  <g transform="translate(176 176)">
    <circle cx="40" cy="40" r="38" fill="${PAPEL}" stroke="${ROJO}" stroke-width="4"/>
    <circle cx="40" cy="40" r="32" fill="none" stroke="${ROJO}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <g transform="translate(18 18) scale(0.0859375)">${cuerpo(insignia, ROJO)}</g>
  </g>` : "";
  const esc = insignia ? 0.34 : 0.38, off = insignia ? 34 : 31;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs><radialGradient id="p" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${PAPEL}"/><stop offset="1" stop-color="${PAPEL2}"/></radialGradient></defs>
  <rect x="4" y="4" width="248" height="248" rx="10" fill="url(#p)" stroke="${TINTA}" stroke-width="6"/>
  <rect x="16" y="16" width="224" height="224" rx="5" fill="none" stroke="${TINTA}" stroke-width="2" stroke-dasharray="6 5" opacity="0.45"/>
  <g transform="translate(${off} ${off - 6}) scale(${esc})" opacity="0.95">${cuerpo(principal, TINTA)}</g>${ins}
</svg>
`;
}

const escribir = (nombre, def) => { fs.writeFileSync(path.join(out, nombre + ".svg"), retrato(def)); return `systems/cdb-engine/assets/retratos/${nombre}.svg`; };

for (const [k, def] of Object.entries(GENERICOS)) escribir(k, def);

// Actualiza las imágenes de actores (y su token) en los compendios
function actualizar(pack, fn) {
  const dir = path.join(root, "src/packs", pack);
  let n = 0;
  for (const f of fs.readdirSync(dir)) {
    const file = path.join(dir, f);
    const d = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!d.type || d._key?.startsWith("!folders")) continue;
    const img = fn(d);
    if (!img) continue;
    d.img = img;
    if (d.prototypeToken?.texture) d.prototypeToken.texture.src = img;
    fs.writeFileSync(file, JSON.stringify(d, null, 1));
    n++;
  }
  console.log(pack + ":", n, "retratos");
}

actualizar("wk-bestiario", d => {
  const def = BESTIARIO[d.name];
  if (!def) { console.warn("Sin retrato:", d.name); return null; }
  return escribir("pnj-" + slug(d.name), def);
});
actualizar("sud-bestiario", d => {
  const def = TROPAS_SUD[d.name] ?? TROPAS_SUD[d.name[0].toLowerCase() + d.name.slice(1)] ?? Object.entries(TROPAS_SUD).find(([k]) => k.toLowerCase() === d.name.toLowerCase())?.[1];
  if (!def) { console.warn("Sin retrato:", d.name); return null; }
  return escribir("sud-" + slug(d.name), def);
});
actualizar("cdb-bestiario", d => escribir("cdb-" + slug(d.name), retratoCdB(d.name)));
actualizar("pm-bestiario", d => escribir("pm-" + slug(d.name), retratoPM(d.name)));
const vehiculos = new Set();
const retratoVehiculo = d => {
  const id = iconoVehiculo(d.system.tipo, d.system.nt, d.name, d.system);
  if (!vehiculos.has(id)) { escribir("vehiculo-" + id, [id]); vehiculos.add(id); }
  return `systems/cdb-engine/assets/retratos/vehiculo-${id}.svg`;
};
actualizar("wk-vehiculos", retratoVehiculo);
actualizar("cdb-vehiculos", d => {
  const id = iconoVehiculoCdB(d.system.tipo, d.system.nt, d.name, d.system);
  if (!vehiculos.has(id)) { escribir("vehiculo-" + id, [id]); vehiculos.add(id); }
  return `systems/cdb-engine/assets/retratos/vehiculo-${id}.svg`;
});
actualizar("sud-vehiculos", retratoVehiculo);

// Créditos (CC BY 3.0 exige atribución)
const lineas = [...usados].sort().map(id => `- \`${id}\` — ${autores[id] ?? "game-icons.net"}`);
fs.writeFileSync(path.join(out, "CREDITOS.md"), `# Créditos de los retratos

Los retratos combinan iconos de [game-icons.net](https://game-icons.net) con un marco de expediente propio.
Iconos bajo licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); se han recoloreado y compuesto.

${lineas.join("\n")}
`);
console.log("iconos usados:", usados.size, "· archivos:", fs.readdirSync(out).length);
