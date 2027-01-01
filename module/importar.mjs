/**
 * Importación de personajes en JSON (formato de los generadores de CdB Engine, Walküre y Peacemaker, formatoVersion 3).
 * Cada fichero contiene un personaje (o una lista de personajes) con su "juego": cdb, walkure o peacemaker.
 * Los talentos, dones, limitaciones, aspectos y objetos se buscan por nombre en los compendios de esa ambientación;
 * si no aparecen, se crean con los datos del propio JSON.
 */
import { WALKURE } from "./config.mjs";
import { AMBIENTACIONES } from "./ambientaciones.mjs";
import { WalkureActor } from "./documents/actor.mjs";
import { t as tr } from "./i18n.mjs";

const SYS = "cdb-engine";
const ICON = `systems/${SYS}/assets/icons/`;

/* -------------------------------------------- */
/*  Utilidades                                  */
/* -------------------------------------------- */

export const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const texto = v => (v === null || v === undefined) ? "" : (typeof v === "object" ? (v.nombre ?? v.texto ?? v.valor ?? "") : String(v));
const numero = (v, d = 0) => { const m = String(v ?? "").replace(/\./g, "").replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : d; };
const ntDe = v => { const m = String(texto(v)).match(/\d+/); return m ? m[0] : ""; };
const p = t => t ? `<p>${foundry.utils.escapeHTML(String(t))}</p>` : "";

/** Habilidad del JSON (p. ej. «Conducir vehículo (ligero)») -> clave del sistema. */
const CLAVES = {
  "agilidad": "agilidad", "arcos": "arcos", "armas a 1 mano": "armas1M", "armas a una mano": "armas1M", "armas a 2 manos": "armas2M",
  "armas a dos manos": "armas2M", "armas arrojadizas": "armasArrojadizas", "armas cortas": "armasCortas", "armas de polvora": "armasPolvora",
  "armas largas": "armasLargas", "armas montadas": "armasMontadas", "armas pesadas": "armasPesadas", "armas cuerpo a cuerpo": "armasCaC",
  "atencion": "atencion", "averiguar intenciones": "averiguarIntenciones", "ballestas": "ballestas", "ciencia": "ciencia", "computadora": "computadora",
  "comunicaciones": "comunicaciones", "conducir vehiculo": "conducir", "conducir vehiculos": "conducir", "conducir": "conducir",
  "conocimiento": "conocimiento", "delito": "delito", "demoliciones": "demoliciones", "disfraz": "disfraz", "electronica": "electronica",
  "enganar": "enganar", "escalar": "escalar", "esquivar": "esquivar", "esquiva": "esquivar", "etiqueta": "etiqueta", "instruccion": "instruccion",
  "intimidar": "intimidar", "lenguajes": "lenguaje", "lenguaje": "lenguaje", "liderazgo": "liderazgo", "mecanica": "mecanica", "montar": "montar",
  "nadar": "nadar", "navegacion": "navegacion", "observador": "observador", "oficio": "oficio", "pelea": "pelea", "persuadir": "persuadir",
  "pilotar": "pilotar", "primeros auxilios": "primerosAuxilios", "sensores": "sensores", "sigilo": "sigilo", "supervivencia": "supervivencia",
  "vigor": "vigor", "voluntad": "voluntad", "poder": "poder"
};

export function claveHabilidad(nombre) {
  const m = String(nombre).match(/^(.*?)\s*\((.+)\)\s*$/);
  const base = norm(m ? m[1] : nombre);
  const clave = CLAVES[base] ?? null;
  return { clave, especialidad: clave && m ? especialidadCanonica(clave, m[2]) : "" };
}

/** «ligero» -> «Ligeros», «saber arcano» -> «Saber Arcano» (usa la lista de especialidades si la hay). */
function especialidadCanonica(clave, esp) {
  const n = norm(esp);
  for (const e of WALKURE.habilidades[clave]?.esp ?? []) {
    const ne = norm(e);
    if (ne === n || ne.startsWith(n) || n.startsWith(ne)) return e;
  }
  return String(esp).trim().replace(/(^|\s)(\p{L})/gu, (a, s, c) => s + c.toUpperCase()).replace(/\s(De|Del|La|Las|Los|Y)\s/g, m => m.toLowerCase());
}

/** Época de la ambientación activa que mejor encaja con el personaje. */
function epocaPara(d) {
  const amb = WALKURE.ambientacion;
  const nt = numero(d.nt?.valor ?? d.nt?.nombre, 6);
  let ep;
  if (amb === "peacemaker") {
    const r = norm(texto(d.plantillaRacial));
    ep = r.startsWith("africanos") ? "africanos" : r.startsWith("nativos") ? "nativos" : r.startsWith("orientales") ? "orientales" : "europeos";
  } else if (amb === "cdb") ep = nt <= 4 ? "nt1_4" : nt === 5 ? "nt5" : nt === 6 ? "nt6" : "nt7_10";
  else ep = nt <= 6 ? "2gm" : nt === 7 ? "guerraFria" : "2075";
  return WALKURE.epocas[ep] ? ep : WALKURE.epocaPorDefecto;
}

function nivelPoderDe(d) {
  const n = norm(d.nivelPoder?.nombre ?? "");
  return Object.keys(WALKURE.nivelesPoder).find(k => norm(WALKURE.nivelesPoder[k].label) === n) ?? "normal";
}

/* -------------------------------------------- */
/*  Búsqueda en compendios                      */
/* -------------------------------------------- */

class Catalogo {
  constructor(juego) {
    const amb = AMBIENTACIONES[juego] ?? AMBIENTACIONES[WALKURE.ambientacion];
    this.prefijos = amb?.packs ?? [];
    this.indices = null;
  }

  async cargar() {
    if (this.indices) return;
    this.indices = [];
    const packs = game.packs.filter(pk => pk.metadata.packageName === SYS && pk.documentName === "Item" && this.prefijos.some(pr => pk.metadata.name.startsWith(pr)));
    for (const pk of packs) {
      const idx = await pk.getIndex({ fields: ["type", "system.nt"] });
      for (const e of idx) this.indices.push({ pack: pk, id: e._id, name: e.name, n: norm(e.name), type: e.type, nt: String(e.system?.nt ?? "") });
    }
  }

  /** Busca por nombre y tipo; si hay varias entradas con el mismo nombre en distintos NT («Hacha (NT 2)») usa el NT. */
  async buscar(nombre, tipos, nt = "") {
    await this.cargar();
    const n = norm(nombre);
    const conTipo = this.indices.filter(e => tipos.includes(e.type));
    let c = conTipo.filter(e => e.n === n);
    if (!c.length && nt) c = conTipo.filter(e => e.n === norm(`${nombre} (NT ${nt})`));
    if (!c.length) c = conTipo.filter(e => e.n.replace(/ nt \d+$/, "") === n);
    if (c.length > 1 && nt) c = c.filter(e => e.nt === String(nt)).concat(c);
    if (!c.length) return null;
    const doc = await c[0].pack.getDocument(c[0].id);
    const obj = doc.toObject();
    delete obj._id; delete obj.folder; delete obj.sort; delete obj.ownership;
    obj.flags = { ...(obj.flags ?? {}), core: { ...(obj.flags?.core ?? {}), sourceId: doc.uuid } };
    return obj;
  }
}

/* -------------------------------------------- */
/*  Conversión de cada bloque                   */
/* -------------------------------------------- */

function habilidades(d, epoca) {
  const items = WalkureActor.habilidadesIniciales(epoca);
  const clave = it => `${it.system.clave}|${norm(it.system.especialidad)}`;
  const avisos = [];
  const poner = (k, esp, nivel, nombre) => {
    const def = WALKURE.habilidades[k];
    let it = items.find(i => clave(i) === `${k}|${norm(esp)}`);
    // la habilidad base sin especialidad (p. ej. «Conducir (Ligeros)» ya creada) cuenta como la misma
    if (!it && !esp) it = items.find(i => i.system.clave === k && !def?.esp);
    if (it) { it.system.entrenada = true; it.system.nivel = Math.max(it.system.nivel ?? 0, nivel); return; }
    items.push({
      name: esp ? `${def?.label ?? nombre} (${esp})` : (def?.label ?? nombre), type: "habilidad", img: `${ICON}habilidad.svg`,
      system: { clave: k, especialidad: esp, categoria: def?.cat ?? "fisica", usaNT: !!def?.nt, entrenada: true, nivel, entrenadaGratis: false, nivelGratis: 0 }
    });
  };
  for (const h of [...(d.habilidades ?? []), ...(d.otrasHabilidades ?? [])]) {
    if (!h?.nombre) continue;
    const { clave: k, especialidad } = claveHabilidad(h.nombre);
    const nivel = numero(h.nivel, 0);
    if (!k) { avisos.push(tr("cdb-engine.UI.HabilidadDesconocidaNombre", { nombre: h.nombre })); continue; }
    const esps = (h.especialidades ?? []).map(e => typeof e === "string" ? { nombre: e, nivel } : { nombre: texto(e), nivel: numero(e.nivel, nivel) }).filter(e => e.nombre);
    if (esps.length) for (const e of esps) poner(k, especialidadCanonica(k, e.nombre), e.nivel, h.nombre);
    else if (k === "lenguaje" && !especialidad) poner(k, "A elegir", nivel, h.nombre);
    else poner(k, especialidad || (WALKURE.habilidades[k]?.esp && !items.some(i => i.system.clave === k) ? "A elegir" : ""), nivel, h.nombre);
  }
  return { items, avisos };
}

function origenDon(o) {
  const n = norm(texto(o));
  return Object.keys(WALKURE.origenesDon).find(k => norm(WALKURE.origenesDon[k]) === n || n.startsWith(norm(WALKURE.origenesDon[k]))) ?? "";
}

async function rasgos(d, cat) {
  const out = [], avisos = [];
  // talentos repetidos = niveles
  const grupo = (lista) => {
    const m = new Map();
    for (const x of lista ?? []) {
      if (!x) continue;
      const nombre = typeof x === "string" ? x : x.nombre;
      if (!nombre) continue;
      const k = norm(nombre);
      const g = m.get(k);
      if (g) g.veces++; else m.set(k, { x: typeof x === "string" ? { nombre: x } : x, veces: 1 });
    }
    return [...m.values()];
  };
  const buscar = async (nombre, tipo) => {
    let o = await cat.buscar(nombre, [tipo]);
    let base = nombre;
    if (!o) { // «Sentidos agudos (vista)», «Resistencia al daño 1»
      base = nombre.replace(/\s*\(.*\)\s*$/, "").replace(/\s+\d+$/, "").trim();
      if (base !== nombre) o = await cat.buscar(base, [tipo]);
    }
    if (o) o.name = nombre.replace(/\s+\d+$/, "");
    return o;
  };

  for (const { x, veces } of grupo([...(d.talentos ?? []), ...(d.otrosTalentos ?? []), ...(d.talentosRaciales ?? [])])) {
    const nivel = Math.max(veces, numero(String(x.nombre).match(/\s(\d+)$/)?.[1], 1));
    const o = await buscar(x.nombre, "talento") ?? {
      name: x.nombre, type: "talento", img: `${ICON}talento.svg`,
      system: { descripcion: x.descripcion ?? "", coste: numero(x.costePD), nivelMax: numero(x.nivelMax, 1) || 1, referencia: tr("cdb-engine.UI.ImportadoJson") }
    };
    if (!o.flags?.core?.sourceId) avisos.push(tr("cdb-engine.UI.TalentoSinEquivalenteEnLosCompendios", { nombre: x.nombre }));
    o.system.nivel = Math.min(Math.max(nivel, 1), Math.max(o.system.nivelMax ?? 1, nivel));
    out.push(o);
  }
  for (const { x } of grupo([...(d.dones ?? []), ...(d.otrosDones ?? []), ...(d.donesRaciales ?? [])])) {
    const nombre = x.especialidad ? `${x.nombre} (${texto(x.especialidad)})` : x.nombre;
    const o = await buscar(nombre, "don") ?? await buscar(x.nombre, "don") ?? {
      name: nombre, type: "don", img: `${ICON}don.svg`,
      system: { descripcion: x.descripcion ?? "", coste: numero(x.pdVariable ?? x.costePD), nivelMax: numero(x.nivelMax, 1) || 1,
        requiereHabilidad: texto(x.habilidadRequerida), referencia: tr("cdb-engine.UI.ImportadoJson") }
    };
    if (!o.flags?.core?.sourceId) avisos.push(tr("cdb-engine.UI.DonSinEquivalenteEnLosCompendios", { nombre: x.nombre }));
    o.name = nombre;
    o.system.nivel = Math.max(1, numero(x.nivel, 1));
    const org = origenDon(x.origenDon);
    if (org) o.system.origen = org;
    out.push(o);
  }
  const mods = (d.donesModificaciones ?? []).map(m => texto(m)).filter(Boolean);
  if (mods.length) avisos.push(tr("cdb-engine.UI.ModificacionesDeDonesRevisalasAMano", { p: mods.join(", ") }));
  for (const { x } of grupo([...(d.limitaciones ?? []), ...(d.otrasLimitaciones ?? []), ...(d.limitacionesRaciales ?? [])])) {
    const nivel = Math.max(1, numero(x.nivel, 1));
    const o = await buscar(x.nombre, "limitacion") ?? {
      name: x.nombre, type: "limitacion", img: `${ICON}limitacion.svg`,
      system: { descripcion: x.descripcion ?? "", pd: numero(x.pdFijos ?? x.pdNivel ?? x.pdDon), nivelMax: numero(x.nivelMax, 1) || 1, referencia: tr("cdb-engine.UI.ImportadoJson") }
    };
    if (!o.flags?.core?.sourceId) avisos.push(tr("cdb-engine.UI.LimitacionSinEquivalenteEnLosCompendios", { nombre: x.nombre }));
    o.system.nivel = nivel;
    out.push(o);
  }
  for (const a of d.aspectos ?? []) {
    const nombre = texto(a);
    if (!nombre) continue;
    const o = await cat.buscar(nombre, ["aspecto"]) ?? {
      name: nombre, type: "aspecto", img: `${ICON}aspecto.svg`,
      system: { descripcion: typeof a === "object" ? (a.descripcion ?? "") : "", referencia: tr("cdb-engine.UI.ImportadoJson") }
    };
    out.push(o);
  }
  return { items: out, avisos };
}

const CAT_ARMA = {
  "arma-cc": "cac", "arma-1-mano": "unaMano", "arma-2-manos": "dosManos", "arma-corta": "corta", "arma-larga": "larga", "arma-pesada": "pesada",
  "arma-arrojadiza": "arrojadiza", "arma-arco": "arco", "arma-ballesta": "ballesta", "arma-polvora": "polvora", "arma-montada": "montada", "explosivo-mina": "explosivo"
};
const PROTECCION = new Set(["armadura", "proteccion-otra", "exoesqueleto", "traje-supervivencia"]);
const IMG_EQUIPO = { municion: "municion", "municion-pesada": "municion", "equipo-medico": "medicina", "droga-veneno": "medicina", comunicacion: "radio", "explosivo-mina": "explosivo" };

function objetoDesdeJSON(e) {
  const cod = e.categoria?.codigo ?? "";
  const nt = ntDe(e.nt);
  const coste = e.costeTexto ?? (e.coste !== null && e.coste !== undefined ? `${e.coste} Cr.` : "");
  const estorbo = numero(e.estorboTexto ?? e.estorbo, 0);
  const notas = [e.notasObjeto, e.notas].filter(Boolean).join(" ");
  const desc = (e.descripcion ? (String(e.descripcion).startsWith("<") ? e.descripcion : p(e.descripcion)) : "") + p(notas);
  if (CAT_ARMA[cod] && (e.dano !== null && e.dano !== undefined)) {
    const cat = CAT_ARMA[cod];
    const heroico = [e.alcanceHeroicoMinimo, e.alcanceHeroicoEfectivo, e.alcanceHeroicoMaximo];
    let alc = [e.alcanceMinimo, e.alcanceEfectivo, e.alcanceMaximo];
    if (cat === "arrojadiza" && !alc.some(Boolean) && heroico.some(Boolean)) alc = heroico;
    const alcance = alc.some(Boolean) ? alc.map(x => (x ?? "").toString().trim()).map(x => cat === "arrojadiza" && /^\d/.test(x) ? `x${x}` : x).join("/") : "";
    const cargador = (e.cargador ?? "").toString().replace(/^-$/, "");
    return {
      name: e.nombre, type: "arma", img: `${ICON}${{ arco: "arco", ballesta: "arco", arrojadiza: "granada", corta: "arma", larga: "fusil", polvora: "fusil", pesada: "ametralladora", montada: "ametralladora", explosivo: "explosivo" }[cat] ?? "cuchillo"}.svg`,
      system: {
        descripcion: desc, referencia: tr("cdb-engine.UI.ImportadoJson"), categoria: cat, dano: String(e.dano), alcance, cdf: (e.cadenciaDeFuego ?? "1").toString().replace(/\s+/g, ""),
        cargador, municion: { value: numero(cargador), max: numero(cargador) }, fiabilidad: numero(e.fiabilidad), acRecarga: (e.acRecargar ?? "").toString(),
        energia: (e.energia ?? "").toString().replace(/^-$/, ""), area: numero(e.area), vigorMin: numero(e.vigorMinimo), estorbo, nacionalidad: e.nacionalidad ?? "",
        nt, coste, notas, dosManos: ["dosManos", "larga", "arco", "ballesta", "polvora"].includes(cat)
      }
    };
  }
  if (PROTECCION.has(cod)) {
    const low = `${e.nombre} ${notas}`.toLowerCase();
    const cobertura = /solo cubre la cabeza|^casco|^yelmo|^sombrero/.test(low) ? "cabeza" : (/solo cubre el torso|^chaleco/.test(low) ? "torso" : "completo");
    return {
      name: e.nombre, type: "armadura", img: `${ICON}armadura.svg`,
      system: { descripcion: desc, referencia: tr("cdb-engine.UI.ImportadoJson"), rd: numero(e.reduccionDano), ac: numero(e.ac), estorbo, autonomia: (e.energia ?? "").toString().replace(/^-$/, ""), cobertura, nt, coste, notas }
    };
  }
  if (cod === "implante-biomod") {
    return { name: e.nombre, type: "implante", img: `${ICON}implante.svg`, system: { descripcion: desc, costeCr: coste, nt: nt || "7" } };
  }
  return {
    name: e.nombre, type: "equipo", img: `${ICON}${IMG_EQUIPO[cod] ?? "equipo"}.svg`,
    system: { descripcion: desc, referencia: tr("cdb-engine.UI.ImportadoJson"), categoria: (e.categoria?.texto ?? "general").toLowerCase(), estorbo, nt, coste }
  };
}

async function equipo(d, cat) {
  const out = [];
  let encontrados = 0;
  for (const e of d.equipo ?? []) {
    if (!e?.nombre) continue;
    const tipos = PROTECCION.has(e.categoria?.codigo) ? ["armadura"] : (e.categoria?.codigo ?? "").startsWith("arma") ? ["arma"] : ["equipo", "arma", "armadura", "implante"];
    let o = await cat.buscar(e.nombre.replace(/\s*\*$/, ""), tipos, ntDe(e.nt));
    if (o) encontrados++;
    else o = objetoDesdeJSON(e);
    o.name = e.nombre.replace(/\s*\*$/, "");
    const cant = Math.max(1, numero(e.cantidad, 1));
    if (o.type === "equipo") o.system.cantidad = cant;
    else if (cant > 1) o.name += ` (×${cant})`;
    if (e.notas && o.type !== "equipo") o.system.notas = [o.system.notas, e.notas].filter(Boolean).join(" ");
    out.push(o);
  }
  return { items: out, encontrados };
}

/* -------------------------------------------- */
/*  Importación                                 */
/* -------------------------------------------- */

/** Convierte un personaje del JSON en datos de Actor. Devuelve { data, avisos }. */
export async function convertirPersonaje(d, { tipo = "personaje" } = {}) {
  if (!d || typeof d !== "object" || !("personaje" in d || "habilidades" in d)) throw new Error(tr("cdb-engine.UI.ElJsonNoPareceUnPersonaje"));
  const avisos = [];
  const juego = d.juego ?? WALKURE.ambientacion;
  if (juego !== WALKURE.ambientacion) avisos.push(tr("cdb-engine.UI.PersonajeDeJuegoImportadoEnLa", { juego: AMBIENTACIONES[juego]?.label ?? juego, label: WALKURE.amb.label }));
  const cat = new Catalogo(juego);
  const epoca = epocaPara(d);
  const hab = habilidades(d, epoca); avisos.push(...hab.avisos);
  const ras = await rasgos(d, cat); avisos.push(...ras.avisos);
  const eq = await equipo(d, cat);

  const prof = texto(d.plantillaProfesional), raza = texto(d.plantillaRacial);
  const plantillas = [prof && tr("cdb-engine.UI.ProfesionalProf", { prof }), raza && tr("cdb-engine.UI.RacialRaza", { raza })].filter(Boolean);
  const bio = [
    d.descripcion ? `<h3>${tr("cdb-engine.UI.Descripcion")}</h3>${String(d.descripcion).startsWith("<") ? d.descripcion : p(d.descripcion)}` : "",
    d.historia ? `<h3>${tr("cdb-engine.Datos._.Historia")}</h3>${String(d.historia).startsWith("<") ? d.historia : p(d.historia)}` : "",
    plantillas.length ? `<p><b>${tr("cdb-engine.UI.Plantillas2")}</b> ${foundry.utils.escapeHTML(plantillas.join(" · "))}</p>` : "",
    d.jugador ? `<p><b>${tr("cdb-engine.UI.Jugador")}</b> ${foundry.utils.escapeHTML(texto(d.jugador))}</p>` : ""
  ].join("");
  const np = nivelPoderDe(d);
  const pdTotal = numero(d.nivelPoder?.pd, WALKURE.nivelesPoder[np]?.pd ?? 100) + numero(d.pdExtra, 0);
  const sistema = {
    nivelPoder: np, epoca, ocupacion: prof, nacionalidad: texto(d.nacionalidad) || (norm(raza) === "humanos" ? "" : raza),
    edad: texto(d.edad), sexo: texto(d.sexo), altura: texto(d.altura), peso: texto(d.peso),
    pd: { recibidos: pdTotal, experiencia: 0 },
    biografia: bio, notas: d.notas ? (String(d.notas).startsWith("<") ? d.notas : p(d.notas)) : ""
  };
  if (d.destino !== null && d.destino !== undefined) sistema.destino = { value: numero(d.destino, 3) };
  for (const k of ["estres", "locura", "corrupcion"]) if (d[k] !== null && d[k] !== undefined) sistema[k] = Math.max(0, numero(d[k]));
  if (d.humanidad !== null && d.humanidad !== undefined) avisos.push(tr("cdb-engine.UI.HumanidadEnElJsonHumanidadRevisa", { humanidad: texto(d.humanidad) }));

  const data = {
    name: d.personaje || tr("cdb-engine.UI.PersonajeImportado"), type: tipo, system: sistema,
    items: [...hab.items, ...ras.items, ...eq.items],
    flags: { [SYS]: { importado: { id: d.id ?? null, juego, formatoVersion: d.formatoVersion ?? null, fecha: d.creadoEn ?? null } } }
  };
  if (eq.items.length > eq.encontrados) avisos.push(tr("cdb-engine.UI.EquipoEncontradosDeLengthObjetosNo", { encontrados: eq.items.length - eq.encontrados, length: eq.items.length }));
  return { data, avisos };
}

/** Importa uno o varios personajes (objeto, lista u texto JSON). */
export async function importarPersonaje(json, { carpeta = null, tipo = "personaje", silencioso = false } = {}) {
  let datos = typeof json === "string" ? JSON.parse(json) : json;
  if (!Array.isArray(datos)) datos = datos?.personajes && Array.isArray(datos.personajes) ? datos.personajes : [datos];
  const creados = [], informe = [];
  for (const d of datos) {
    try {
      const { data, avisos } = await convertirPersonaje(d, { tipo });
      if (carpeta) data.folder = carpeta;
      const actor = await Actor.create(data);
      creados.push(actor);
      informe.push({ nombre: actor.name, avisos });
    } catch (err) {
      console.error(`${SYS} | Error al importar`, err, d);
      informe.push({ nombre: d?.personaje ?? "¿?", error: err.message });
    }
  }
  if (!silencioso) mostrarInforme(informe);
  return creados;
}

function mostrarInforme(informe) {
  const ok = informe.filter(i => !i.error).length;
  ui.notifications.info(tr("cdb-engine.UI.ImportadosOkDeLengthPersonajes", { ok, length: informe.length }));
  const filas = informe.map(i => `<li><b>${foundry.utils.escapeHTML(i.nombre)}</b>${i.error ? ` — <span class="rojo">${foundry.utils.escapeHTML(i.error)}</span>` : ""}${i.avisos?.length ? `<ul>${i.avisos.map(a => `<li>${foundry.utils.escapeHTML(a)}</li>`).join("")}</ul>` : ""}</li>`).join("");
  ChatMessage.create({
    whisper: [game.user.id], speaker: { alias: tr("cdb-engine.UI.ImportacionDePersonajes") },
    content: `<div class="walkure wk-chat"><h3>${tr("cdb-engine.UI.ImportacionDePersonajesJson")}</h3><ul>${filas}</ul></div>`
  });
}

/** Diálogo con selector de ficheros (admite varios). */
export async function dialogoImportar() {
  const carpetas = game.folders.filter(f => f.type === "Actor").map(f => `<option value="${f.id}">${foundry.utils.escapeHTML(f.name)}</option>`).join("");
  const r = await foundry.applications.api.DialogV2.prompt({
    window: { title: tr("cdb-engine.UI.ImportarPersonajesJson") },
    classes: ["walkure", "walkure-dialog"],
    content: `<div class="wk-dialog">
      <div class="wk-row"><label>${tr("cdb-engine.UI.Ficheros")}</label><input type="file" name="ficheros" accept=".json,application/json" multiple></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.TipoDeActor")}</label><select name="tipo"><option value="personaje">${tr("cdb-engine.UI.PersonajeJugador")}</option><option value="pnj">PNJ</option></select></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.Carpeta")}</label><select name="carpeta"><option value="">${tr("cdb-engine.UI.SinCarpeta")}</option><option value="__nueva">${tr("cdb-engine.UI.NuevaCarpetaImportados")}</option>${carpetas}</select></div>
      <p class="wk-hint">${tr("cdb-engine.UI.AdmiteLosJsonDeLosGeneradores", { label: foundry.utils.escapeHTML(WALKURE.amb.label) })}</p>
    </div>`,
    ok: { label: tr("cdb-engine.UI.Importar"), callback: (ev, b) => { const e = b.form.elements; return { files: [...e.ficheros.files], tipo: e.tipo.value, carpeta: e.carpeta.value }; } },
    rejectClose: false
  });
  if (!r?.files?.length) return;
  let carpeta = r.carpeta || null;
  if (carpeta === "__nueva") carpeta = (await Folder.create({ name: tr("cdb-engine.UI.Importados"), type: "Actor" })).id;
  const todos = [];
  for (const f of r.files) {
    try {
      const j = JSON.parse(await f.text());
      todos.push(...(Array.isArray(j) ? j : [j]));
    } catch (err) {
      ui.notifications.error(tr("cdb-engine.UI.NameNoEsUnJsonValido", { name: f.name }));
    }
  }
  if (todos.length) return importarPersonaje(todos, { carpeta, tipo: r.tipo });
}

/** Botón en el directorio de actores. */
export function registrarImportador() {
  Hooks.on("renderActorDirectory", (app, html) => {
    if (!game.user.can("ACTOR_CREATE")) return;
    const root = html instanceof HTMLElement ? html : html[0];
    if (root.querySelector(".wk-importar-json")) return;
    const zona = root.querySelector(".header-actions") ?? root.querySelector(".directory-header");
    if (!zona) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "wk-importar-json";
    b.innerHTML = `<i class="fa-solid fa-file-import"></i> ${tr("cdb-engine.UI.ImportarJson")}`;
    b.addEventListener("click", ev => { ev.preventDefault(); dialogoImportar(); });
    zona.append(b);
  });
}
