/**
 * Walküre — Sistema para Foundry Virtual Tabletop (v13–v14)
 * Juego de rol de Pedro Gil, Cristóbal Sánchez y Pablo J. Conill (CdB Engine).
 * Sistema oficial, publicado con la autorización expresa de la editorial; hace falta el manual básico.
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
import { AMBIENTACIONES, aplicarAmbientacion, ambientacionDePack } from "./module/ambientaciones.mjs";
import { registrarImportador, importarPersonaje, dialogoImportar, convertirPersonaje } from "./module/importar.mjs";
import { registrarSoporte } from "./module/soporte.mjs";
import { t as tr, D } from "./module/i18n.mjs";

registrarSoporte({ id: "cdb-engine", tipo: "system", titulo: D("cdb-engine.Datos._.CdbEngineWalkurePeacemaker", "CdB Engine · Walküre · Peacemaker"), repo: "https://github.com/elfonochasis/foundryvtt_walkure", oficial: true });

Hooks.once("init", () => {
  console.log("CdB Engine | Iniciando el sistema");
  CONFIG.WALKURE = WALKURE;

  // Ambientación del mundo: Walküre, CdB Engine genérico o Peacemaker
  game.settings.register("cdb-engine", "ambientacion", {
    name: tr("cdb-engine.UI.Ambientacion"),
    hint: tr("cdb-engine.UI.WalkureCdbEngineGenericoFantasiaCiencia"),
    scope: "world", config: true, type: String, default: "cdb", requiresReload: true,
    choices: Object.fromEntries(Object.entries(AMBIENTACIONES).map(([k, v]) => [k, v.label]))
  });
  game.settings.register("cdb-engine", "todosCompendios", {
    name: tr("cdb-engine.UI.MostrarCompendiosDeTodasLasAmbientacione"),
    hint: tr("cdb-engine.UI.SiEstaDesactivadoSoloSeVen"),
    scope: "world", config: true, type: Boolean, default: false, onChange: () => ui.compendium?.render()
  });
  aplicarAmbientacion(game.settings.get("cdb-engine", "ambientacion"));
  game.cdb = { config: WALKURE, tiradaReaccion, tiradaHabilidad, tiradaEnfrentada, macroObjeto, concederPD, migrarDesdeWalkure, importarPersonaje, dialogoImportar, convertirPersonaje };
  registrarImportador();
  game.walkure = game.cdb; // compatibilidad con macros antiguas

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
  Actors.registerSheet("cdb-engine", PersonajeSheet, { types: ["personaje", "pnj"], makeDefault: true, label: tr("cdb-engine.UI.WalkureExpediente") });
  Actors.registerSheet("cdb-engine", VehiculoSheet, { types: ["vehiculo"], makeDefault: true, label: tr("cdb-engine.UI.WalkureFichaDeVehiculo") });
  Items.registerSheet("cdb-engine", WalkureItemSheet, { makeDefault: true, label: tr("cdb-engine.UI.WalkureDocumento") });

  // Ajustes
  game.settings.register("cdb-engine", "reiniciarTurno", {
    name: tr("cdb-engine.UI.ReiniciarAcEIniciativaCadaTurno"),
    hint: tr("cdb-engine.UI.AlAvanzarElTurnoDeCombate"),
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("cdb-engine", "dificultadSecundarios", {
    name: tr("cdb-engine.UI.Dificultad7ContraSecundarios"),
    hint: tr("cdb-engine.UI.LosDisparosContraPnjSecundariosUsan"),
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("cdb-engine", "fatigaCaC", {
    name: tr("cdb-engine.UI.FatigaPorCombateCuerpoACuerpo"),
    hint: tr("cdb-engine.UI.CadaTurnoEnQueUnPersonaje"),
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("cdb-engine", "estadosAuto", {
    name: tr("cdb-engine.UI.EstadosDeTokenAutomaticos"),
    hint: tr("cdb-engine.UI.MuestraEnElTokenSiEsta"),
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register("cdb-engine", "magiaVanciana", {
    name: tr("cdb-engine.UI.MagiaVanciana"),
    hint: tr("cdb-engine.UI.LosDonesDeOrigenMagicoY"),
    scope: "world", config: true, type: Boolean, default: false
  });
  game.settings.register("cdb-engine", "versionMigracion", { scope: "world", config: false, type: String, default: "" });
  game.settings.register("cdb-engine", "estetica", {
    name: tr("cdb-engine.UI.EnvejecerDocumentos"),
    hint: tr("cdb-engine.UI.MuestraManchasSellosYTexturaDe"),
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("walkure-limpio", !v)
  });

  registrarHelpers();
  registrarChat();
  registrarHooksCombate();

  loadTpls([
    "systems/cdb-engine/templates/partials/pista.hbs",
    "systems/cdb-engine/templates/partials/mods.hbs",
    "systems/cdb-engine/templates/partials/lista-rasgos.hbs"
  ]);
});

/* Tema visual de la ambientación */
/* Estados propios en la ficha de la escena. En i18nInit, con los nombres ya traducidos; «invisible» se conserva del núcleo. */
Hooks.once("i18nInit", () => {
  const nucleo = Object.entries(CONFIG.statusEffects ?? {}).map(([k, e]) => ({ id: k, ...e })).filter(e => e.id === "invisible");
  const todos = [...WALKURE.estados, ...nucleo];
  CONFIG.statusEffects = Array.isArray(CONFIG.statusEffects) ? todos : Object.fromEntries(todos.map(e => [e.id, e]));
  Object.assign(CONFIG.specialStatusEffects ?? {}, { DEFEATED: "dead", BLIND: "cegado" });
});

Hooks.once("setup", () => document.body.classList.add(`wk-amb-${WALKURE.amb.tema}`));

/* Oculta los compendios de otras ambientaciones */
Hooks.on("renderCompendiumDirectory", (app, html) => {
  if (game.settings.get("cdb-engine", "todosCompendios")) return;
  const root = html instanceof HTMLElement ? html : html[0];
  for (const li of root.querySelectorAll("[data-pack]")) {
    const id = li.dataset.pack;
    if (!id.startsWith("cdb-engine.")) continue;
    const amb = ambientacionDePack(id.slice("cdb-engine.".length));
    li.style.display = (amb && amb !== WALKURE.ambientacion) ? "none" : "";
  }
  for (const f of root.querySelectorAll(".folder")) {
    const packs = [...f.querySelectorAll("[data-pack]")];
    if (packs.length && packs.every(li => li.style.display === "none")) f.style.display = "none";
  }
});

Hooks.once("ready", async () => {
  document.body.classList.toggle("walkure-limpio", !game.settings.get("cdb-engine", "estetica"));
  await migrar();
  // Sincroniza los estados de heridas/fatiga en los tokens
  Hooks.on("updateActor", (actor, changes) => {
    if (!esGMPrincipal() || !game.settings.get("cdb-engine", "estadosAuto")) return;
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
  const previa = game.settings.get("cdb-engine", "versionMigracion");
  // Mundos creados con el antiguo sistema «walkure»
  if (!previa && await migrarDesdeWalkure({ silencioso: true })) return;
  if (previa === actual) return;
  // 1.1.0: nuevos campos (horda, estados de turno) se rellenan con sus valores por defecto al cargar.
  // 1.2: los actores con el icono genérico antiguo pasan a usar los nuevos retratos.
  const antiguos = { "systems/cdb-engine/assets/icons/soldado.svg": true, "systems/cdb-engine/assets/icons/enemigo.svg": true, "systems/cdb-engine/assets/icons/vehiculo.svg": true };
  const R = CONFIG.Actor.documentClass.RETRATOS;
  const cambios = game.actors.filter(a => antiguos[a.img] && R[a.type]).map(a => {
    const upd = { _id: a.id, img: R[a.type] };
    if (antiguos[a.prototypeToken.texture.src]) upd["prototypeToken.texture.src"] = R[a.type];
    return upd;
  });
  if (cambios.length) await Actor.updateDocuments(cambios);
  if (previa) ui.notifications.info(tr("cdb-engine.UI.CdbEngineActualizadoDePreviaA", { previa, actual }));
  await game.settings.set("cdb-engine", "versionMigracion", actual);
}

/**
 * Convierte un mundo del antiguo sistema «walkure»: rutas de imágenes, flags y ambientación.
 * Devuelve true si había algo que migrar (y recarga la página).
 */
async function migrarDesdeWalkure({ silencioso = false } = {}) {
  if (!game.user.isGM) return false;
  const VIEJO = "systems/walkure/", NUEVO = "systems/cdb-engine/";
  const limpiar = obj => {
    let str = JSON.stringify(obj);
    if (!str.includes(VIEJO) && !str.includes('"walkure":')) return null;
    const o = JSON.parse(str.replaceAll(VIEJO, NUEVO));
    const mover = x => {
      if (!x || typeof x !== "object") return;
      if (x.flags?.walkure) { x.flags["cdb-engine"] = { ...(x.flags.walkure), ...(x.flags["cdb-engine"] ?? {}) }; if (globalThis._del) x.flags.walkure = _del; else { x.flags["-=walkure"] = null; delete x.flags.walkure; } return Object.entries(x).forEach(([k, v]) => k !== "flags" && v && typeof v === "object" && mover(v)); } // v13:
      for (const v of Object.values(x)) if (v && typeof v === "object") mover(v);
    };
    mover(o);
    return o;
  };
  let n = 0;
  const parche = async (doc, campos) => {
    const src = doc.toObject();
    const sel = Object.fromEntries(campos.filter(c => c in src).map(c => [c, src[c]]));
    const nuevo = limpiar(sel);
    if (!nuevo) return;
    await doc.update(nuevo, { diff: false, recursive: true, render: false });
    n++;
  };
  for (const a of game.actors) {
    await parche(a, ["img", "prototypeToken", "flags", "system"]);
    for (const i of a.items) await parche(i, ["img", "flags", "system"]);
  }
  for (const i of game.items) await parche(i, ["img", "flags", "system"]);
  for (const m of game.macros) await parche(m, ["img", "flags"]);
  for (const j of game.journal) await parche(j, ["flags"]);
  for (const t of game.tables) await parche(t, ["img", "flags"]);
  for (const s of game.scenes) {
    await parche(s, ["background", "levels", "flags"]);
    for (const tk of s.tokens) await parche(tk, ["texture", "flags", "delta"]);
  }
  if (!n) { if (!silencioso) ui.notifications.info(tr("cdb-engine.UI.NoHayNadaQueMigrarDesde")); return false; }
  await game.settings.set("cdb-engine", "ambientacion", "walkure");
  await game.settings.set("cdb-engine", "versionMigracion", game.system.version);
  ui.notifications.info(tr("cdb-engine.UI.MundoDeWalkureConvertidoACdb", { n }));
  setTimeout(() => foundry.utils.debouncedReload?.() ?? window.location.reload(), 1500);
  return true;
}

/** Concede PD de experiencia a los personajes de los jugadores (pág. 339). */
async function concederPD() {
  if (!game.user.isGM) return ui.notifications.warn(tr("cdb-engine.UI.SoloElDjPuedeConcederPd"));
  const pjs = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
  if (!pjs.length) return ui.notifications.warn(tr("cdb-engine.UI.NoHayPersonajesDeJugadores"));
  const filas = pjs.map(a => `<div class="wk-row"><label>${foundry.utils.escapeHTML(a.name)}</label><select name="${a.id}">${[0, 1, 2, 3].map(n => `<option value="${n}" ${n === 1 ? "selected" : ""}>${n} PD</option>`).join("")}</select></div>`).join("");
  const r = await foundry.applications.api.DialogV2.prompt({
    window: { title: tr("cdb-engine.UI.PuntosDeDesarrolloDeLaSesion") }, classes: ["walkure", "walkure-dialog"],
    content: `<div class="wk-dialog"><p class="wk-hint">${tr("cdb-engine.UI.De0A3PdPor")}</p>${filas}</div>`,
    ok: { label: tr("cdb-engine.UI.Conceder"), callback: (ev, b) => Object.fromEntries(pjs.map(a => [a.id, Number(b.form.elements[a.id].value)])) },
    rejectClose: false
  });
  if (!r) return;
  const lineas = [];
  for (const a of pjs) {
    const n = r[a.id] ?? 0;
    if (!n) continue;
    await a.update({ "system.pd.experiencia": a.system.pd.experiencia + n });
    lineas.push(`<li>${tr("cdb-engine.UI.NameNPd", { name: foundry.utils.escapeHTML(a.name), n })}</li>`);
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
  if (!macro) macro = await Macro.create({ name: item.name, type: "script", img: item.img, command, flags: { "cdb-engine.itemMacro": true } });
  game.user.assignHotbarMacro(macro, slot);
}

async function macroObjeto(uuid) {
  const item = await fromUuid(uuid);
  if (!item) return ui.notifications.warn(tr("cdb-engine.UI.NoSeEncuentraElObjetoDe"));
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
