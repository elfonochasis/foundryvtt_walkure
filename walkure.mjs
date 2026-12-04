/**
 * Walküre — Sistema para Foundry Virtual Tabletop (v13–v14)
 * Juego de rol de Pedro Gil, Cristóbal Sánchez y Pablo J. Conill (CdB Engine).
 * Sistema no oficial creado para jugar con el manual básico.
 */
import { WALKURE } from "./module/config.mjs";
import * as models from "./module/data/models.mjs";
import { WalkureActor } from "./module/documents/actor.mjs";
import { WalkureItem } from "./module/documents/item.mjs";
import { WalkureCombat, registrarHooksCombate } from "./module/documents/combat.mjs";
import { PersonajeSheet, VehiculoSheet } from "./module/sheets/actor-sheet.mjs";
import { WalkureItemSheet } from "./module/sheets/item-sheet.mjs";
import { registrarChat, tiradaReaccion, tiradaHabilidad, tiradaEnfrentada } from "./module/dice/rolls.mjs";
import { loadTpls, signed, esGMPrincipal } from "./module/helpers/utils.mjs";

Hooks.once("init", () => {
  console.log("Walküre | Iniciando el sistema");
  CONFIG.WALKURE = WALKURE;
  game.walkure = { config: WALKURE, tiradaReaccion, tiradaHabilidad, tiradaEnfrentada, macroObjeto, concederPD };

  CONFIG.Actor.documentClass = WalkureActor;
  CONFIG.Item.documentClass = WalkureItem;
  CONFIG.Combat.documentClass = WalkureCombat;

  CONFIG.Actor.dataModels = {
    personaje: models.PersonajeData,
    pnj: models.PersonajeData,
    vehiculo: models.VehiculoData
  };
  CONFIG.Item.dataModels = {
    habilidad: models.HabilidadData,
    talento: models.TalentoData,
    don: models.DonData,
    limitacion: models.LimitacionData,
    aspecto: models.AspectoData,
    plantilla: models.PlantillaData,
    arma: models.ArmaData,
    armadura: models.ArmaduraData,
    equipo: models.EquipoData,
    implante: models.ImplanteData,
    maniobra: models.ManiobraData
  };

  CONFIG.Actor.trackableAttributes = {
    personaje: { bar: ["pv", "pf", "ac"], value: ["destino.value", "estres", "ini", "mov", "rd"] },
    pnj: { bar: ["pv", "pf", "ac"], value: ["destino.value", "estres", "ini", "mov", "rd"] },
    vehiculo: { bar: ["pi"], value: ["vel", "velMax", "rd"] }
  };

  // Iniciativa: 1d6 + INI (pág. 225). Los empates se resuelven por Agilidad y Atención.
  CONFIG.Combat.initiative = { formula: "1d6 + @ini", decimals: 0 };

  // Hojas
  const Actors = foundry.documents.collections.Actors;
  const Items = foundry.documents.collections.Items;
  Actors.registerSheet("walkure", PersonajeSheet, { types: ["personaje", "pnj"], makeDefault: true, label: "Walküre — Expediente" });
  Actors.registerSheet("walkure", VehiculoSheet, { types: ["vehiculo"], makeDefault: true, label: "Walküre — Ficha de vehículo" });
  Items.registerSheet("walkure", WalkureItemSheet, { makeDefault: true, label: "Walküre — Documento" });

  // Ajustes
  game.settings.register("walkure", "reiniciarTurno", {
    name: "Reiniciar AC e iniciativa cada turno",
    hint: "Al avanzar el turno de combate, cada combatiente vuelve a su momento de iniciativa inicial y recupera todas sus AC (pág. 226).",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("walkure", "dificultadSecundarios", {
    name: "Dificultad 7 contra secundarios",
    hint: "Los disparos contra PNJ secundarios usan dificultad 7 en lugar de 9 (pág. 247).",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("walkure", "fatigaCaC", {
    name: "Fatiga por combate cuerpo a cuerpo",
    hint: "Cada turno en que un personaje ataca cuerpo a cuerpo recibe 1 punto de fatiga (pág. 247).",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("walkure", "estadosAuto", {
    name: "Estados de token automáticos",
    hint: "Muestra en el token si está herido, gravemente herido, incapacitado, moribundo, aturdido o inconsciente.",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("walkure", "versionMigracion", { scope: "world", config: false, type: String, default: "" });
  game.settings.register("walkure", "estetica", {
    name: "Envejecer documentos",
    hint: "Muestra manchas, sellos y textura de papel envejecido en las hojas.",
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("walkure-limpio", !v)
  });

  registrarHelpers();
  registrarChat();
  registrarHooksCombate();

  loadTpls([
    "systems/walkure/templates/partials/pista.hbs",
    "systems/walkure/templates/partials/mods.hbs",
    "systems/walkure/templates/partials/lista-rasgos.hbs"
  ]);
});

Hooks.once("ready", async () => {
  document.body.classList.toggle("walkure-limpio", !game.settings.get("walkure", "estetica"));
  await migrar();
  // Sincroniza los estados de heridas/fatiga en los tokens
  Hooks.on("updateActor", (actor, changes) => {
    if (!esGMPrincipal() || !game.settings.get("walkure", "estadosAuto")) return;
    const s = changes.system ?? {};
    if (!("heridas" in s || "fatiga" in s || "integridad" in s || "horda" in s || "secundario" in s)) return;
    actor.sincronizarEstados?.();
  });
  Hooks.on("hotbarDrop", (bar, data, slot) => {
    if (data?.type !== "Item") return;
    crearMacroObjeto(data, slot);
    return false;
  });
});

/* -------------------------------------------- */
/*  Migraciones                                 */
/* -------------------------------------------- */

async function migrar() {
  if (!game.user.isGM) return;
  const actual = game.system.version;
  const previa = game.settings.get("walkure", "versionMigracion");
  if (previa === actual) return;
  // 1.1.0: nuevos campos (horda, estados de turno) se rellenan con sus valores por defecto al cargar.
  // 1.2: los actores con el icono genérico antiguo pasan a usar los nuevos retratos.
  const antiguos = { "systems/walkure/assets/icons/soldado.svg": true, "systems/walkure/assets/icons/enemigo.svg": true, "systems/walkure/assets/icons/vehiculo.svg": true };
  const R = CONFIG.Actor.documentClass.RETRATOS;
  const cambios = game.actors.filter(a => antiguos[a.img] && R[a.type]).map(a => {
    const upd = { _id: a.id, img: R[a.type] };
    if (antiguos[a.prototypeToken.texture.src]) upd["prototypeToken.texture.src"] = R[a.type];
    return upd;
  });
  if (cambios.length) await Actor.updateDocuments(cambios);
  if (previa) ui.notifications.info(`Walküre actualizado de ${previa} a ${actual}.`);
  await game.settings.set("walkure", "versionMigracion", actual);
}

/** Concede PD de experiencia a los personajes de los jugadores (pág. 339). */
async function concederPD() {
  if (!game.user.isGM) return ui.notifications.warn("Solo el DJ puede conceder PD.");
  const pjs = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
  if (!pjs.length) return ui.notifications.warn("No hay personajes de jugadores.");
  const filas = pjs.map(a => `<div class="wk-row"><label>${a.name}</label><select name="${a.id}">${[0, 1, 2, 3].map(n => `<option value="${n}" ${n === 1 ? "selected" : ""}>${n} PD</option>`).join("")}</select></div>`).join("");
  const r = await foundry.applications.api.DialogV2.prompt({
    window: { title: "Puntos de desarrollo de la sesión" }, classes: ["walkure", "walkure-dialog"],
    content: `<div class="wk-dialog"><p class="wk-hint">De 0 a 3 PD por sesión según la interpretación (pág. 339).</p>${filas}</div>`,
    ok: { label: "Conceder", callback: (ev, b) => Object.fromEntries(pjs.map(a => [a.id, Number(b.form.elements[a.id].value)])) },
    rejectClose: false
  });
  if (!r) return;
  const lineas = [];
  for (const a of pjs) {
    const n = r[a.id] ?? 0;
    if (!n) continue;
    await a.update({ "system.pd.experiencia": a.system.pd.experiencia + n });
    lineas.push(`<li>${a.name}: +${n} PD</li>`);
  }
  if (lineas.length) ChatMessage.create({ content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">EXPERIENCIA</span></header><ul>${lineas.join("")}</ul></div>` });
}

/* -------------------------------------------- */
/*  Macros                                      */
/* -------------------------------------------- */

async function crearMacroObjeto(data, slot) {
  const item = await fromUuid(data.uuid);
  if (!item) return;
  const command = `game.walkure.macroObjeto("${item.uuid}");`;
  let macro = game.macros.find(m => m.name === item.name && m.command === command);
  if (!macro) macro = await Macro.create({ name: item.name, type: "script", img: item.img, command, flags: { "walkure.itemMacro": true } });
  game.user.assignHotbarMacro(macro, slot);
}

async function macroObjeto(uuid) {
  const item = await fromUuid(uuid);
  if (!item) return ui.notifications.warn("No se encuentra el objeto de la macro.");
  return item.roll();
}

/* -------------------------------------------- */
/*  Handlebars                                  */
/* -------------------------------------------- */

function registrarHelpers() {
  Handlebars.registerHelper("wkSigned", n => signed(n));
  Handlebars.registerHelper("wkEq", (a, b) => a === b);
  Handlebars.registerHelper("wkNe", (a, b) => a !== b);
  Handlebars.registerHelper("wkGt", (a, b) => Number(a) > Number(b));
  Handlebars.registerHelper("wkOr", (...args) => args.slice(0, -1).some(Boolean));
  Handlebars.registerHelper("wkAnd", (...args) => args.slice(0, -1).every(Boolean));
  Handlebars.registerHelper("wkSum", (...args) => args.slice(0, -1).reduce((a, b) => a + (Number(b) || 0), 0));
  Handlebars.registerHelper("wkMul", (a, b) => (Number(a) || 0) * (Number(b) || 0));
  Handlebars.registerHelper("wkUpper", s => String(s ?? "").toUpperCase());
  Handlebars.registerHelper("wkNum", n => {
    const v = Number(n);
    return Number.isFinite(v) ? v.toLocaleString("es-ES") : n;
  });
  Handlebars.registerHelper("wkOptions", (choices, selected) => {
    let html = "";
    for (const [k, v] of Object.entries(choices ?? {})) {
      html += `<option value="${Handlebars.escapeExpression(k)}" ${String(k) === String(selected ?? "") ? "selected" : ""}>${Handlebars.escapeExpression(v)}</option>`;
    }
    return new Handlebars.SafeString(html);
  });
  Handlebars.registerHelper("wkStrip", s => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}
