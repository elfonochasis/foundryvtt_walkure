import { WALKURE, efectoEstres } from "../config.mjs";
import { renderTpl, signed, distanciaTokens } from "../helpers/utils.mjs";
import { aplicarModo } from "../compat.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

const DialogV2 = () => foundry.applications.api.DialogV2;
const esc = s => foundry.utils.escapeHTML ? foundry.utils.escapeHTML(String(s ?? "")) : String(s ?? "");

/* ============================================================ */
/*  Utilidades de tirada                                        */
/* ============================================================ */

/** Limita la suma de modificadores de acción a +3 (pág. 212). */
export function capModAccion(n) {
  return Math.min(3, n);
}

function opcionesDificultad(sel = 9, opuesta = true) {
  let html = opuesta ? `<option value="0" ${sel === 0 ? "selected" : ""}>${tr("cdb-engine.UI.OpuestaSinDificultadFija")}</option>` : "";
  for (const [v, l] of Object.entries(WALKURE.dificultades)) html += `<option value="${v}" ${Number(v) === sel ? "selected" : ""}>${l}</option>`;
  return html;
}

function opcionesAspectos(actor) {
  const asp = actor.items.filter(i => i.type === "aspecto");
  let html = `<option value="">${tr("cdb-engine.UI.Ninguno")}</option>`;
  for (const a of asp) html += `<option value="${a.id}">${esc(a.name)}</option>`;
  return html;
}

function readForm(button) {
  const form = button.form ?? button.closest?.("form");
  const fd = new (foundry.applications.ux?.FormDataExtended ?? FormDataExtended)(form);
  return fd.object;
}

async function pedir(title, content, okLabel = "Tirar") {
  try {
    const r = await DialogV2().wait({
      window: { title, icon: "fa-solid fa-dice" },
      classes: ["walkure", "walkure-dialog"],
      position: { width: 460 },
      content: `<div class="wk-dialog">${content}</div>`,
      buttons: [
        { action: "ok", label: okLabel, icon: "fa-solid fa-dice-six", default: true, callback: (event, button) => readForm(button) },
        { action: "cancel", label: tr("cdb-engine.UI.Cancelar"), icon: "fa-solid fa-xmark" }
      ],
      rejectClose: false
    });
    return (r && typeof r === "object") ? r : null;
  } catch (e) {
    return null;
  }
}

/** Resultado textual de una tirada contra dificultad. */
export function resultado(total, dificultad) {
  if (!dificultad) return { clase: "neutral", texto: tr("cdb-engine.UI.Resultado"), grado: null };
  const grado = total - dificultad;
  if (grado > 0) return { clase: "exito", texto: grado >= 2 ? tr("cdb-engine.UI.ExitoExcepcional") : tr("cdb-engine.UI.Exito"), grado };
  if (grado === 0) return { clase: "exito", texto: tr("cdb-engine.UI.Exito"), grado };
  return { clase: "fallo", texto: "FALLO", grado };
}

function dados(roll) {
  return roll.dice.flatMap(d => d.results.filter(r => r.active !== false).map(r => r.result));
}

async function enviar(actor, template, data, rolls, flags) {
  const content = await renderTpl(template, data);
  const msgData = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content,
    rolls,
    flags: { "cdb-engine": flags },
    sound: CONFIG.sounds.dice
  };
  aplicarModo(msgData);
  return ChatMessage.create(msgData);
}

/* ============================================================ */
/*  Tirada de habilidad                                         */
/* ============================================================ */

export async function tiradaHabilidad(actor, skill, opts = {}) {
  if (!skill) return ui.notifications.warn(tr("cdb-engine.UI.NoSeEncuentraLaHabilidad"));
  const nivel = opts.nivel ?? actor.nivelTirada(skill);
  const pen = actor.penalizadorAcciones + (opts.penExtra ?? 0);
  const penEst = actor.system.penEstorbo ?? 0;
  const fisica = ["fisica", "combate"].includes(skill.system.categoria);
  const curativa = skill.system.clave === "primerosAuxilios" || (skill.system.clave === "ciencia" && /medic|biolog/i.test(skill.system.especialidad));
  const dif = opts.dificultad ?? 9;

  let datos = opts.rapida ? { dificultad: dif, situ: 0, rasgos: 0, aspecto: "", penal: true, estorbo: fisica } : null;
  if (!datos) {
    const content = `
      <div class="wk-row"><label>${tr("cdb-engine.UI.Habilidad")}</label><span class="wk-val">${esc(opts.label ?? skill.name)} <b>${signed(nivel)}</b>${skill.system.entrenada ? "" : tr("cdb-engine.UI.NoEntrenada")}</span></div>
      ${opts.nota ? `<p class="wk-hint">${opts.nota}</p>` : ""}
      <div class="wk-row"><label>${tr("cdb-engine.UI.Dificultad2")}</label><select name="dificultad">${opcionesDificultad(dif)}</select></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.BonoDeTalentosDones")}</label><input type="number" name="rasgos" value="${opts.rasgos ?? 0}"></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.ModificadorDeAccion")}</label><input type="number" name="situ" value="${opts.situ ?? 0}"></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.AplicarAspecto31Destino")}</label><select name="aspecto">${opcionesAspectos(actor)}</select></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.HeridasFatigaPen", { pen: signed(pen) })}</label><input type="checkbox" name="penal" checked></div>
      <div class="wk-row"><label>${tr("cdb-engine.UI.EstorboPenest", { penEst: signed(penEst) })}</label><input type="checkbox" name="estorbo" ${fisica ? "checked" : ""}></div>
      <p class="wk-hint">${tr("cdb-engine.UI.LosModificadoresDeAccionPositivosSe")}</p>`;
    datos = await pedir(tr("cdb-engine.UI.TiradaName", { name: opts.label ?? skill.name }), content);
    if (!datos) return null;
  }

  const dificultad = Number(datos.dificultad) || 0;
  const rasgos = Number(datos.rasgos) || 0;
  let modAccion = (Number(datos.situ) || 0) + (datos.penal ? pen : 0) + (datos.estorbo ? penEst : 0);
  const capado = modAccion > 3;
  modAccion = capModAccion(modAccion);
  let aspecto = 0, aspectoNombre = "";
  if (datos.aspecto) {
    const asp = actor.items.get(datos.aspecto);
    if (await actor.gastarDestino(1)) { aspecto = 3; aspectoNombre = asp?.name ?? ""; }
  }

  const roll = await new Roll(`2d6 + ${nivel} + ${rasgos} + ${modAccion} + ${aspecto}`).evaluate();
  const d = dados(roll);
  const res = resultado(roll.total, dificultad);
  const flags = {
    tipo: "tirada", actorUuid: actor.uuid, label: opts.label ?? skill.name, dificultad, total: roll.total, base: roll.total,
    dados: d, nivel, rasgos, modAccion, aspecto, aspectoNombre, post: { uso: null, gastado: 0, bono: 0 },
    curativa, clave: skill.system.clave
  };
  return enviar(actor, "systems/cdb-engine/templates/chat/tirada.hbs", tarjetaTirada(actor, flags, capado), [roll], flags);
}

/** Datos de presentación de una tirada (también se usa al re-renderizar). */
export function tarjetaTirada(actor, f, capado = false) {
  const res = resultado(f.total, f.dificultad);
  const doble1 = f.dados?.length === 2 && f.dados[0] === 1 && f.dados[1] === 1;
  const gastado = f.post?.gastado ?? 0;
  return {
    actor, f, res, capado, doble1,
    desglose: [
      { l: "2D6", v: (f.dados ?? []).join(" + ") },
      { l: "Habilidad", v: signed(f.nivel) },
      f.rasgos ? { l: "Talentos/Dones", v: signed(f.rasgos) } : null,
      f.modAccion ? { l: tr("cdb-engine.UI.ModDeAccion"), v: signed(f.modAccion) } : null,
      f.aspecto ? { l: tr("cdb-engine.UI.AspectoAspectonombre", { aspectoNombre: f.aspectoNombre }), v: "+3" } : null,
      f.post?.bono ? { l: tr("cdb-engine.UI.DestinoTrasLaTirada"), v: signed(f.post.bono) } : null
    ].filter(Boolean),
    puedeMas1: gastado < 3 && (!f.post?.uso || f.post.uso === "mas1"),
    puedeAspecto: gastado < 3 && (!f.post?.uso || f.post.uso === "aspecto"),
    puedeRepetir: !f.post?.uso,
    curar: f.curativa && res.grado !== null && res.grado >= 0 ? 1 + res.grado : 0
  };
}

/* ============================================================ */
/*  Ataques                                                     */
/* ============================================================ */

/** Interpreta la cadencia de fuego: {S, R, A, DT, uno} */
export function parseCdF(cdf) {
  const s = String(cdf ?? "").toUpperCase();
  const out = { S: 0, R: 0, A: 0, DT: /DT/.test(s), uno: false };
  for (const m of s.matchAll(/(\d+)\s*([SRA])/g)) out[m[2]] = Math.max(out[m[2]], Number(m[1]));
  for (const m of s.matchAll(/([SRA])\s*(\d+)/g)) out[m[1]] = Math.max(out[m[1]], Number(m[2]));
  if (!out.S && !out.R && !out.A) out.uno = true;
  return out;
}

function modosDisponibles(cdf) {
  const c = parseCdF(cdf);
  const modos = ["unico"];
  if (c.DT) modos.push("dobleTap");
  if (c.R) modos.push("corta");
  if (c.A >= 6) modos.push("media");
  if (c.A >= 16) modos.push("larga");
  if (c.A >= 6) modos.push("cobertura");
  return modos;
}

function opcionesHabilidadesCombate(actor, preferida) {
  const claves = ["armasCaC", "pelea", "armasArrojadizas", "arcos", "armasCortas", "armasLargas", "armasPesadas", "armasMontadas", "demoliciones"];
  let html = "";
  for (const k of claves) {
    const sk = actor.getHabilidad(k);
    const n = actor.nivelTirada(sk);
    html += `<option value="${k}" ${k === preferida ? "selected" : ""}>${WALKURE.habilidades[k].label} (${signed(n)})</option>`;
  }
  return html;
}

/** Lee la postura del objetivo de sus estados de token. */
function posturaDesdeEstados(actor) {
  const st = actor?.statuses;
  if (!st) return "pie";
  if (st.has("inmovilizado") || st.has("inconsciente") || st.has("agarrado")) return "inmovil";
  if (st.has("tumbado")) return "suelo";
  if (st.has("arrodillado")) return "arrodillado";
  return "pie";
}

export async function tiradaAtaque(actor, arma, opts = {}) {
  const sys = arma.system;
  const cat = WALKURE.categoriasArma[sys.categoria] ?? WALKURE.categoriasArma.corta;
  const distanciaArma = !!cat.distancia;
  const objetivos = [...game.user.targets];
  const targetToken = objetivos[0] ?? null;
  const targetActor = targetToken?.actor ?? null;
  const posturaAuto = posturaDesdeEstados(targetActor);
  const atkToken = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  const dist = targetToken && atkToken ? distanciaTokens(atkToken, targetToken) : null;
  const vigor = actor.system.base?.vigor ?? 0;
  const alc = sys.alcanceMetros?.(vigor) ?? null;
  const modos = distanciaArma ? modosDisponibles(sys.cdf) : ["unico"];
  const apuntado = actor.system.combate?.apuntado ?? 0;
  const enCombate = !!actor.combatiente;
  const habPref = sys.habilidad || cat.habilidad;

  const coberturas = [
    [0, tr("cdb-engine.UI.SinCobertura")], [2, tr("cdb-engine.UI.CristalRd2")], [4, tr("cdb-engine.UI.EscayolaMuebleMaderaRd4")], [6, tr("cdb-engine.UI.MetalEscritorioLadrilloRd6")],
    [8, tr("cdb-engine.UI.MaderaRemachadaBlindadoRd8")], [10, tr("cdb-engine.UI.PiedraCristalAntibalasMetalReforzadoRd")]
  ];

  const content = `
    <div class="wk-row"><label>${tr("cdb-engine.UI.Arma")}</label><span class="wk-val">${tr("cdb-engine.UI.NameDanoDanoP", { name: esc(arma.name), dano: esc(sys.dano), p: alc ? ` — alcance ${esc(sys.alcance)}` : "" })}</span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.Habilidad")}</label><select name="habilidad">${opcionesHabilidadesCombate(actor, habPref)}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ObjetivoP", { p: objetivos.length > 1 ? "s" : "" })}</label><span class="wk-val">${objetivos.length ? objetivos.map(t => esc(t.name)).join(", ") : `<em>${tr("cdb-engine.UI.NingunoMarcaUnObjetivoConT")}</em>`}</span></div>
    ${objetivos.length > 1 ? `<p class="wk-hint">${tr("cdb-engine.UI.VariosObjetivosSoloLasRafagasMedias")}</p>` : ""}
    ${distanciaArma ? `
    <div class="wk-row"><label>${tr("cdb-engine.UI.DistanciaM")}</label><input type="number" name="distancia" value="${dist ?? (alc?.efectivo ?? 10)}" step="0.5"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ModoDeDisparo")}</label><select name="modo">${modos.map(m => `<option value="${m}">${WALKURE.modosDisparo[m].label}</option>`).join("")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ApuntadoAcumulado")}</label><input type="number" name="apuntado" value="${apuntado}" min="0" max="3"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.MiraTelescopica120M")}</label><input type="checkbox" name="mira"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.CoberturaDelObjetivo")}</label><select name="cobertura">${coberturas.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></div>
    ` : `
    <div class="wk-row"><label>${tr("cdb-engine.UI.Carga2Dano")}</label><input type="checkbox" name="carga"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ArmaDe1ManoA2")}</label><input type="checkbox" name="dosManos"></div>
    `}
    <div class="wk-row"><label>${tr("cdb-engine.UI.ApuntarA")}</label><select name="parte">${Object.entries(WALKURE.partesCuerpo).map(([k, p]) => `<option value="${k}">${p.label}${p.dif ? ` (+${p.dif} dif.)` : ""}</option>`).join("")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.PosturaDelObjetivo")}</label><select name="postura">${Object.entries(WALKURE.posturasObjetivo).map(([k, p]) => `<option value="${k}" ${k === posturaAuto ? "selected" : ""}>${p.label}</option>`).join("")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ObjetivosAdicionalesEsteTurno")}</label><input type="number" name="extra" value="${Math.max(0, objetivos.length - 1)}" min="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.BonoDeTalentosDones")}</label><input type="number" name="rasgos" value="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ModificadorDeAccion")}</label><input type="number" name="situ" value="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.AplicarAspecto31Destino")}</label><select name="aspecto">${opcionesAspectos(actor)}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.DanoDeFatigaAturdir")}</label><input type="checkbox" name="fatiga" ${sys.danoFatiga ? "checked" : ""}></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.GastarAcYRetrasarIniciativa")}</label><input type="checkbox" name="gastar" ${enCombate ? "checked" : ""}></div>
    <p class="wk-hint">${tr("cdb-engine.UI.PenalizadoresAutomaticosHeridasFatigaPen", { penalizadorAcciones: signed(actor.penalizadorAcciones), p: signed(actor.penalizadorManiobras("ataque")) })}</p>`;

  const datos = opts.datos ?? await pedir(tr("cdb-engine.UI.AtaqueName", { name: arma.name }), content, "Atacar");
  if (!datos) return null;

  const skill = actor.getHabilidad(datos.habilidad);
  const nivel = actor.nivelTirada(skill);
  const modo = WALKURE.modosDisparo[datos.modo ?? "unico"] ?? WALKURE.modosDisparo.unico;
  const parte = WALKURE.partesCuerpo[datos.parte] ?? WALKURE.partesCuerpo.torso;
  const postura = WALKURE.posturasObjetivo[datos.postura] ?? WALKURE.posturasObjetivo.pie;
  const notas = [];

  // Dificultad mínima para impactar
  let dificultad = 7, enRango = "cuerpo a cuerpo", alcancePen = 0;
  if (distanciaArma) {
    const d = Number(datos.distancia) || 0;
    if (!alc) { dificultad = 9; enRango = "alcance efectivo"; }
    else if (d < alc.min) { dificultad = 9 + (cat.cerca ?? 0); enRango = tr("cdb-engine.UI.PorDebajoDelAlcanceMinimo"); }
    else if (d <= alc.efectivo) { dificultad = 9; enRango = "alcance efectivo"; }
    else if (d <= alc.maximo) { dificultad = 15; enRango = tr("cdb-engine.UI.AlcanceMaximo2Dano"); alcancePen = 2; }
    else { dificultad = 99; enRango = tr("cdb-engine.UI.FueraDeAlcance"); notas.push(tr("cdb-engine.UI.ElObjetivoEstaFueraDelAlcance")); }
  }
  if (distanciaArma && targetActor?.system?.secundario && game.settings.get("cdb-engine", "dificultadSecundarios") && dificultad === 9) {
    dificultad = 7; notas.push(tr("cdb-engine.UI.ObjetivoSecundarioDificultad7EnLugar"));
  }
  dificultad += parte.dif;
  // Escala (pág. 242)
  const escA = actor.system.escala ?? 0;
  const escD = targetActor?.system?.escala ?? 0;
  const dEsc = escA - escD;
  const modEsc = dEsc >= 0 ? Math.floor(dEsc / 2) : -Math.floor(-dEsc / 2);
  dificultad += modEsc;
  if (modEsc) notas.push(tr("cdb-engine.UI.EscalaModescALaDificultad", { modEsc: signed(modEsc) }));

  // Modificadores de acción
  let mira = (datos.mira && (Number(datos.distancia) || 0) > 20 && (Number(datos.apuntado) || 0) > 0) ? 1 : 0;
  const apunt = distanciaArma ? Math.min(3, (Number(datos.apuntado) || 0) + mira) : 0;
  const vigorPen = sys.vigorMin && vigor < sys.vigorMin ? vigor - sys.vigorMin : 0;
  if (vigorPen) notas.push(tr("cdb-engine.UI.VigorInsuficienteParaElArmaVigorpen", { vigorPen }));
  let modAccion = (distanciaArma ? modo.ataque : 0) + apunt + postura.mod + (Number(datos.situ) || 0)
    + actor.penalizadorAcciones + actor.penalizadorManiobras("ataque") - (Number(datos.extra) || 0) + vigorPen;
  const capado = modAccion > 3;
  modAccion = capModAccion(modAccion);
  const rasgos = Number(datos.rasgos) || 0;
  let aspecto = 0, aspectoNombre = "";
  if (datos.aspecto && await actor.gastarDestino(1)) { aspecto = 3; aspectoNombre = actor.items.get(datos.aspecto)?.name ?? ""; }

  // Daño base (sin grado de éxito)
  let danoArma = arma.system.danoNum ?? 0;
  if (alcancePen) danoArma = Math.max(1, danoArma - alcancePen);
  let danoBase = danoArma;
  if (!distanciaArma) {
    danoBase += (sys.categoria === "pelea" ? actor.system.danoPelea : actor.system.dano) ?? 0;
    if (datos.carga) danoBase += 2;
    if (datos.dosManos) danoBase += 1;
  } else {
    danoBase += modo.dano;
    if (sys.categoria === "arco") danoBase += Math.floor(vigor / 2);
  }
  if (parte.dif) notas.push(`${parte.label}: ${parte.efecto}`);
  const laser = /l[aá]ser/i.test(arma.name + " " + (sys.notas ?? "")) && /ignora la rd/i.test(sys.notas ?? "");
  const fatiga = !!datos.fatiga;

  const roll = await new Roll(`2d6 + ${nivel} + ${rasgos} + ${modAccion} + ${aspecto}`).evaluate();
  // Fiabilidad (Peacemaker): si los dados sacan la fiabilidad o menos, fallo mecánico
  const sumaDados = dados(roll).reduce((a, b) => a + b, 0);
  if (distanciaArma && sys.fiabilidad > 0 && sumaDados <= sys.fiabilidad)
    notas.unshift(tr("cdb-engine.UI.FalloMecanicoLosDadosSumadadosNo", { sumaDados, fiabilidad: sys.fiabilidad }));

  // Gasto de AC y munición
  let costeAC = modo.acFijo ?? ((arma.costeAtaque ?? 3) + (modo.ac ?? 0));
  if (datos.dosManos) costeAC += 1;
  if (datos.gastar) await actor.gastarAC(costeAC, { clase: "ataque" });
  if (!distanciaArma && actor.combatiente && game.settings.get("cdb-engine", "fatigaCaC")) await actor.fatigaPorCuerpoACuerpo?.();
  if (apunt && actor.statuses?.has("apuntando")) await actor.toggleStatusEffect?.("apuntando", { active: false });
  if (!datos.gastar && apunt) await actor.update({ "system.combate.apuntado": 0 });
  if (distanciaArma && sys.municion?.max > 0) {
    const c = parseCdF(sys.cdf);
    const balas = { unico: 1, dobleTap: 2, corta: c.R || 3, media: Math.min(c.A, 15) || 10, larga: c.A || 20, cobertura: c.A || 10 }[datos.modo ?? "unico"] ?? 1;
    const quedan = Math.max(0, sys.municion.value - balas);
    if (sys.municion.value < balas) notas.push(tr("cdb-engine.UI.MunicionInsuficienteEnElCargador"));
    await arma.update({ "system.municion.value": quedan });
  }

  const flags = {
    tipo: "ataque", actorUuid: actor.uuid, armaUuid: arma.uuid, arma: arma.name,
    targetUuid: targetToken?.document?.uuid ?? null, targetActorUuid: targetActor?.uuid ?? null, targetName: objetivos.map(t => t.name).join(", ") || null,
    objetivos: objetivos.map(t => ({ tokenUuid: t.document?.uuid, actorUuid: t.actor?.uuid, name: t.name, rd: t.actor?.system?.rd ?? 0 })),
    reparte: objetivos.length > 1 && ["media", "larga", "cobertura"].includes(datos.modo),
    distancia: distanciaArma, total: roll.total, dados: dados(roll), dificultad, enRango,
    nivel, rasgos, modAccion, aspecto, aspectoNombre, danoBase, fatiga, laser, parte: datos.parte, rdCobertura: Number(datos.cobertura) || 0,
    area: sys.area || 0, costeAC, modo: modo.label, post: { uso: null, gastado: 0, bono: 0 }, notas, habilidad: skill?.name ?? ""
  };
  return enviar(actor, "systems/cdb-engine/templates/chat/ataque.hbs", tarjetaAtaque(actor, flags, capado), [roll], flags);
}

export function tarjetaAtaque(actor, f, capado = false) {
  const t = tarjetaTirada(actor, f, capado);
  const supera = f.total >= f.dificultad;
  return {
    ...t, supera,
    danoSiImpacta: supera ? (f.total - f.dificultad) + f.danoBase : null,
    meleeDef: !f.distancia
  };
}

/* ============================================================ */
/*  Defensa (esquivar / cubrirse / parar / bloquear)            */
/* ============================================================ */

export async function tiradaDefensa(message, tipo) {
  const f = message.flags["cdb-engine"];
  let defensor = null;
  const lista = f.objetivos?.length ? f.objetivos : (f.targetActorUuid ? [{ actorUuid: f.targetActorUuid }] : []);
  const ctrl = canvas.tokens?.controlled?.map(t => t.actor?.uuid) ?? [];
  const elegido = lista.find(o => ctrl.includes(o.actorUuid)) ?? null;
  for (const o of (elegido ? [elegido] : lista)) {
    const a = o.actorUuid ? await fromUuid(o.actorUuid) : null;
    if (a?.isOwner && (!game.user.isGM || elegido || lista.length === 1)) { defensor = a; break; }
  }
  if (!defensor && lista.length > 1 && game.user.isGM) return ui.notifications.warn(tr("cdb-engine.UI.SeleccionaElTokenDelObjetivoQue"));
  if (!defensor) defensor = canvas.tokens?.controlled?.[0]?.actor ?? game.user.character;
  if (!defensor) return ui.notifications.warn(tr("cdb-engine.UI.SeleccionaElTokenQueSeDefiende"));
  if (!defensor.isOwner) return ui.notifications.warn(tr("cdb-engine.UI.NoControlasAlDefensor"));

  const conf = {
    esquivar: { label: tr("cdb-engine.UI.Esquivar"), hab: "esquivar", ac: 1 },
    cubierto: { label: tr("cdb-engine.Datos._.PonerseACubierto"), hab: "esquivar", ac: 1 },
    parar: { label: tr("cdb-engine.Datos._.ParadaConArmas"), hab: "armasCaC", ac: 2 },
    pelea: { label: tr("cdb-engine.UI.PararConLasManos"), hab: "pelea", ac: 2 },
    bloqueo: { label: tr("cdb-engine.UI.BloqueoArtistaMarcial"), hab: "esquivar", ac: 3 }
  }[tipo];
  const skill = defensor.getHabilidad(conf.hab);
  const nivel = defensor.nivelTirada(skill);
  const enCombate = !!defensor.combatiente;
  const content = `
    <div class="wk-row"><label>${tr("cdb-engine.UI.Defensa")}</label><span class="wk-val">${conf.label}: ${esc(skill?.name ?? conf.hab)} <b>${signed(nivel)}</b></span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.AtaqueASuperar")}</label><span class="wk-val">${f.total} (${esc(f.arma)})</span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.BonoDeTalentosDones")}</label><input type="number" name="rasgos" value="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ModificadorDeAccion")}</label><input type="number" name="situ" value="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.AplicarAspecto31Destino")}</label><select name="aspecto">${opcionesAspectos(defensor)}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.GastarAcAc", { ac: conf.ac })}</label><input type="checkbox" name="gastar" ${enCombate ? "checked" : ""}></div>
    <p class="wk-hint">${tr("cdb-engine.UI.PenalizadoresHeridasFatigaPenalizadoracc", { penalizadorAcciones: signed(defensor.penalizadorAcciones), p: signed(defensor.penalizadorManiobras("defensa")) })}</p>`;
  const datos = await pedir(`${conf.label}: ${defensor.name}`, content, "Defender");
  if (!datos) return;

  let modAccion = (Number(datos.situ) || 0) + defensor.penalizadorAcciones + defensor.penalizadorManiobras("defensa");
  modAccion = capModAccion(modAccion);
  const rasgos = Number(datos.rasgos) || 0;
  let aspecto = 0;
  if (datos.aspecto && await defensor.gastarDestino(1)) aspecto = 3;
  const roll = await new Roll(`2d6 + ${nivel} + ${rasgos} + ${modAccion} + ${aspecto}`).evaluate();
  if (datos.gastar) await defensor.gastarAC(conf.ac, { clase: "defensa" });

  const impacta = f.total >= f.dificultad && f.total > roll.total;
  const grado = f.total - roll.total;
  const dano = impacta ? grado + f.danoBase : 0;
  const flags = {
    tipo: "defensa", actorUuid: defensor.uuid, ataqueId: message.id, impacta, dano, fatiga: f.fatiga, laser: f.laser,
    rdCobertura: f.rdCobertura, parte: f.parte, total: roll.total, aplicado: false
  };
  const data = {
    defensor, conf, f, total: roll.total, dados: dados(roll), nivel, modAccion, rasgos, aspecto,
    impacta, grado, dano, bloqueo: tipo === "bloqueo" && !impacta,
    motivo: f.total < f.dificultad ? tr("cdb-engine.UI.ElAtaqueTotalNoAlcanzaLa", { total: f.total, dificultad: f.dificultad }) : (impacta ? tr("cdb-engine.UI.ElAtaqueSuperaLaDefensaPor", { grado }) : tr("cdb-engine.UI.LaDefensaIgualaOSuperaEl"))
  };
  return enviar(defensor, "systems/cdb-engine/templates/chat/defensa.hbs", data, [roll], flags);
}

/* ============================================================ */
/*  Aplicación de daño                                          */
/* ============================================================ */

async function objetivosDano(flags) {
  if (flags.objetivos?.length > 1) {
    const out = [];
    for (const o of flags.objetivos) { const a = o.actorUuid ? await fromUuid(o.actorUuid) : null; if (a) out.push(a); }
    return out;
  }
  if (flags.targetActorUuid) {
    const a = await fromUuid(flags.targetActorUuid);
    if (a) return [a];
  }
  const ctrl = canvas.tokens?.controlled?.map(t => t.actor).filter(Boolean) ?? [];
  return ctrl;
}

/** Reparte el daño de una ráfaga entre varios objetivos tras restar la RD más alta (pág. 240). */
export async function repartirDano(message) {
  const f = message.flags["cdb-engine"];
  if (f.total < f.dificultad) return ui.notifications.info(tr("cdb-engine.UI.ElAtaqueNoSuperaLaDificultad"));
  const objs = [];
  for (const o of f.objetivos ?? []) { const a = await fromUuid(o.actorUuid); if (a) objs.push(a); }
  if (!objs.length) return;
  const rdMax = Math.max(...objs.map(a => a.system.rd ?? 0));
  const bolsa = Math.max(0, (f.total - f.dificultad) + f.danoBase - rdMax);
  const base = Math.floor(bolsa / objs.length);
  const filas = objs.map((a, i) => `<div class="wk-row"><label>${esc(a.name)}</label><input type="number" name="d${i}" value="${base + (i < bolsa % objs.length ? 1 : 0)}" min="0"></div>`).join("");
  const r = await pedir(tr("cdb-engine.UI.RepartirDanoDeLaRafaga"), `<p class="wk-hint">${tr("cdb-engine.UI.DanoTotalBolsaYaDescontadaLa", { bolsa, rdMax })}</p>${filas}`, "Aplicar");
  if (!r) return;
  for (const [i, a] of objs.entries()) {
    const d = Number(r[`d${i}`]) || 0;
    if (d > 0 && a.isOwner) await a.aplicarDano(d, { ignorarRD: true, fatiga: f.fatiga });
    else if (d > 0) ui.notifications.warn(tr("cdb-engine.UI.NoTienesPermisoParaDanarA", { name: a.name }));
  }
}

export async function aplicarDanoDesdeMensaje(message, { sinDefensa = false } = {}) {
  const f = message.flags["cdb-engine"];
  let dano = f.dano;
  let src = f;
  if (sinDefensa) {
    if (f.total < f.dificultad) return ui.notifications.info(tr("cdb-engine.UI.ElAtaqueNoSuperaLaDificultad2"));
    dano = (f.total - f.dificultad) + f.danoBase;
  } else if (f.tipo === "defensa") {
    const atk = game.messages.get(f.ataqueId);
    src = atk?.flags?.["cdb-engine"] ?? f;
  }
  const targets = f.tipo === "defensa" ? [await fromUuid(f.actorUuid)] : await objetivosDano(f);
  if (!targets.length) return ui.notifications.warn(tr("cdb-engine.UI.NoHayObjetivoMarcaOSelecciona"));
  for (const t of targets) {
    if (!t?.isOwner) { ui.notifications.warn(tr("cdb-engine.UI.NoTienesPermisoParaDanarA", { name: t?.name })); continue; }
    let d = dano;
    // Armas de área: el daño se reduce a la mitad por cada unidad de área de distancia (pág. 241)
    if (src.area && src.targetUuid && f.tipo !== "defensa") {
      const centro = (await fromUuid(src.targetUuid))?.object;
      const tok = t.getActiveTokens?.()[0];
      const dist = centro && tok ? distanciaTokens(centro, tok) : 0;
      const bandas = Math.floor((dist ?? 0) / src.area);
      if (bandas > 0) { d = src.danoBase; for (let i = 0; i < bandas; i++) d = Math.floor(d / 2); }
      if (d <= 0) continue;
    }
    await t.aplicarDano(d, { fatiga: src.fatiga, laser: src.laser, rdCobertura: src.rdCobertura, parte: src.parte });
  }
  if (f.tipo === "defensa" && (message.isAuthor || game.user.isGM)) await message.setFlag("cdb-engine", "aplicado", true);
}

/* ============================================================ */
/*  Tiradas especiales                                          */
/* ============================================================ */

const PSIQUE = {
  estres: { label: "estrés", campo: "estres", pag: "pág. 219" },
  locura: { label: "locura", campo: "locura", pag: "CdB Engine, pág. 242" },
  corrupcion: { label: "corrupción", campo: "corrupcion", pag: "CdB Engine, pág. 243" }
};

export async function tiradaEstres(actor, tipo = "estres") {
  const T = PSIQUE[tipo] ?? PSIQUE.estres;
  const opciones = tipo === "estres" ? WALKURE.estresEjemplos.map((e, i) => `<option value="${e.pts}">${e.pts} — ${esc(e.label)}</option>`).join("") : "";
  const content = `
    ${opciones ? `<div class="wk-row"><label>${tr("cdb-engine.UI.Situacion")}</label><select name="ejemplo"><option value="">${tr("cdb-engine.UI.Personalizada")}</option>${opciones}</select></div>` : ""}
    <div class="wk-row"><label>${tr("cdb-engine.UI.PuntosDeLabel", { label: T.label })}</label><input type="number" name="puntos" value="2" min="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.Dificultad2")}</label><select name="dificultad">${opcionesDificultad(9, false)}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ModificadorSinMiedo2")}</label><input type="number" name="situ" value="0"></div>
    <p class="wk-hint">${tr("cdb-engine.UI.HumanidadHumanidadvalorPActualP2Si", { humanidadValor: actor.system.humanidadValor, p: T.label[0].toUpperCase() + T.label.slice(1), p2: actor.system[T.campo] ?? 0, pag: T.pag })}</p>`;
  const datos = await pedir(tr("cdb-engine.UI.TiradaDeLabelName", { label: T.label, name: actor.name }), content);
  if (!datos) return;
  const puntos = Number(datos.ejemplo || datos.puntos) || 0;
  const skill = actor.getHabilidad("voluntad");
  const nivel = actor.nivelTirada(skill);
  const situ = Number(datos.situ) || 0;
  const dificultad = Number(datos.dificultad) || 9;
  const roll = await new Roll(`2d6 + ${nivel} + ${situ}`).evaluate();
  const res = resultado(roll.total, dificultad);
  let ganado = 0, efecto = null, columna = null;
  if (res.grado < 0) {
    ganado = puntos + Math.abs(res.grado);
    const nuevo = (actor.system[T.campo] ?? 0) + ganado;
    const estab = actor.system.humanidadValor - nuevo;
    if (tipo === "estres") {
      const row = efectoEstres(estab);
      columna = ganado >= 8 ? tr("cdb-engine.UI.EfectoPsicologico") : tr("cdb-engine.UI.ShockTraumatico");
      efecto = ganado >= 8 ? row.psico : row.shock;
    } else {
      columna = tipo === "locura" ? "Locura" : tr("cdb-engine.UI.Corrupcion");
      efecto = tr("cdb-engine.UI.HumanidadLabelEstabConsultaLaTabla", { label: T.label, estab, label2: T.label, pag: T.pag });
    }
    await actor.update({ [`system.${T.campo}`]: nuevo });
    if (nuevo > actor.system.humanidadValor) efecto += tipo === "corrupcion" ? tr("cdb-engine.UI.LaCorrupcionSuperaLaHumanidadEl") : tr("cdb-engine.UI.LaLabelSuperaLaHumanidadEl", { label: T.label === "estrés" ? tr("cdb-engine.UI.Tension") : T.label });
  }
  const flags = { tipo: "estres", actorUuid: actor.uuid };
  return enviar(actor, "systems/cdb-engine/templates/chat/estres.hbs", {
    actor, roll: roll.total, dados: dados(roll), dificultad, res, puntos, ganado, efecto, columna, nivel, situ, tipoLabel: T.label,
    estres: actor.system[T.campo] ?? 0, humanidad: actor.system.humanidadValor
  }, [roll], flags);
}

export async function tiradaCuracionNatural(actor) {
  const cats = actor.system.pistaHeridas?.cats ?? [];
  const peor = [...cats].reverse().find(c => c.tocada);
  if (!peor) return ui.notifications.info(tr("cdb-engine.UI.NameNoTieneHeridas", { name: actor.name }));
  const regla = WALKURE.curacionNatural[peor.key] ?? WALKURE.curacionNatural.herido;
  const skill = actor.getHabilidad("vigor");
  const nivel = actor.nivelTirada(skill);
  const roll = await new Roll(`2d6 + ${nivel}`).evaluate();
  let idx = roll.total <= regla.peor ? 0 : roll.total >= regla.mejor ? 2 : 1;
  if (peor.key === "moribundo") idx = 0;
  const flags = { tipo: "curacion", actorUuid: actor.uuid, efecto: ["peor", "igual", "mejor"][idx], categoria: peor.key, desde: peor.desde, aplicado: false };
  return enviar(actor, "systems/cdb-engine/templates/chat/curacion.hbs", {
    actor, total: roll.total, dados: dados(roll), nivel, regla, texto: regla.texto[idx], efecto: flags.efecto, categoria: peor.label
  }, [roll], flags);
}

export async function tiradaLiderazgo(actor) {
  const skill = actor.getHabilidad("liderazgo");
  const nivel = actor.nivelTirada(skill);
  const roll = await new Roll(`2d6 + ${nivel} + ${actor.penalizadorAcciones}`).evaluate();
  const res = resultado(roll.total, 9);
  const bonos = res.grado >= 0 ? 1 + res.grado : 0;
  const flags = { tipo: "liderazgo", actorUuid: actor.uuid };
  return enviar(actor, "systems/cdb-engine/templates/chat/liderazgo.hbs", { actor, total: roll.total, dados: dados(roll), nivel, res, bonos }, [roll], flags);
}

/** Tirada de reacción de PNJ (pág. 213). */
export async function tiradaReaccion(mod = 0) {
  const roll = await new Roll(`2d6 + ${mod}`).evaluate();
  const t = roll.total;
  const r = t <= 2 ? tr("cdb-engine.UI.ClaramenteHostil") : t === 3 ? tr("cdb-engine.UI.PosiblementeHostil") : t <= 5 ? tr("cdb-engine.UI.IndiferenteNoAyudara")
    : t <= 8 ? tr("cdb-engine.UI.NeutralAyudaraSiNoLeCuesta") : t <= 10 ? tr("cdb-engine.UI.SociableAyudaraSiPuede")
    : t === 11 ? tr("cdb-engine.UI.AmistosoAyudaraSiempreQueNoSea") : tr("cdb-engine.UI.DevotoAyudaraAunqueLeResultePeligroso");
  return roll.toMessage({ flavor: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">${tr("cdb-engine.UI.Reaccion")}</span></header><p><strong>${r}</strong></p></div>` });
}

/* ============================================================ */
/*  Vehículos: ataque con armamento montado                     */
/* ============================================================ */

export async function tiradaAtaqueVehiculo(vehiculo, arma) {
  // El tirador es el personaje del usuario o el token controlado; si no, se pide el nivel.
  const tirador = canvas.tokens?.controlled?.map(t => t.actor).find(a => a && a.type !== "vehiculo") ?? game.user.character ?? null;
  const clave = arma.system.categoria === "pesada" ? "armasPesadas" : "armasMontadas";
  const nivelTirador = tirador ? tirador.nivelTirada(tirador.getHabilidad(clave)) : 0;
  const targetToken = [...game.user.targets][0] ?? null;
  const vTok = vehiculo.token?.object ?? vehiculo.getActiveTokens?.()[0] ?? null;
  const dist = targetToken && vTok ? distanciaTokens(vTok, targetToken) : null;
  const mult = Number(String(vehiculo.system.multAlcance).replace(/[^\d.]/g, "")) || 1;
  const alcBase = arma.system.alcanceMetros?.(0);
  const alc = alcBase ? { min: alcBase.min, efectivo: alcBase.efectivo * mult, maximo: alcBase.maximo * mult } : null;
  const modos = modosDisponibles(arma.system.cdf);

  const content = `
    <div class="wk-row"><label>${tr("cdb-engine.UI.Arma")}</label><span class="wk-val">${tr("cdb-engine.UI.NameDanoDanoModdanoEv", { name: esc(arma.name), dano: esc(arma.system.dano), modDano: vehiculo.system.modDano })}</span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.Tirador")}</label><span class="wk-val">${tirador ? esc(tirador.name) : `<em>${tr("cdb-engine.UI.NingunoSeleccionado")}</em>`}</span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.NivelDeLabel", { label: WALKURE.habilidades[clave].label })}</label><input type="number" name="nivel" value="${nivelTirador}"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.DistanciaM")}</label><input type="number" name="distancia" value="${dist ?? (alc?.efectivo ?? 100)}"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.AlcanceMultPorEv", { mult })}</label><span class="wk-val">${alc ? `${alc.min} / ${alc.efectivo} / ${alc.maximo} m` : "—"}</span></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.ModoDeDisparo")}</label><select name="modo">${modos.map(m => `<option value="${m}">${WALKURE.modosDisparo[m].label}</option>`).join("")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.BonoDeSensoresApuntar")}</label><input type="number" name="situ" value="0"></div>
    <p class="wk-hint">${tr("cdb-engine.UI.AveriaDelVehiculoPenaveriaLaEv", { penAveria: signed(vehiculo.system.penAveria) })}</p>`;
  const datos = await pedir(tr("cdb-engine.UI.ArmamentoName", { name: arma.name }), content, "Disparar");
  if (!datos) return;
  const d = Number(datos.distancia) || 0;
  let dificultad = 9, pen = 0, enRango = "alcance efectivo";
  if (alc) {
    if (d < alc.min) { dificultad = 11; enRango = tr("cdb-engine.UI.PorDebajoDelAlcanceMinimo"); }
    else if (d > alc.maximo) { dificultad = 99; enRango = tr("cdb-engine.UI.FueraDeAlcance"); }
    else if (d > alc.efectivo) { dificultad = 15; pen = 2; enRango = tr("cdb-engine.UI.AlcanceMaximo2Dano"); }
  }
  const escD = targetToken?.actor?.system?.escala ?? 0;
  const dEsc = (vehiculo.system.escala ?? 0) - escD;
  dificultad += dEsc >= 0 ? Math.floor(dEsc / 2) : -Math.floor(-dEsc / 2);
  const modo = WALKURE.modosDisparo[datos.modo] ?? WALKURE.modosDisparo.unico;
  const modAccion = capModAccion(modo.ataque + (Number(datos.situ) || 0) + (vehiculo.system.penAveria ?? 0));
  const nivel = Number(datos.nivel) || 0;
  const roll = await new Roll(`2d6 + ${nivel} + ${modAccion}`).evaluate();
  const danoBase = Math.max(1, arma.system.danoNum - pen) + (vehiculo.system.modDano ?? 0) + modo.dano;
  const flags = {
    tipo: "ataque", actorUuid: vehiculo.uuid, armaUuid: arma.uuid, arma: arma.name,
    targetUuid: targetToken?.document?.uuid ?? null, targetActorUuid: targetToken?.actor?.uuid ?? null, targetName: targetToken?.name ?? null,
    distancia: true, total: roll.total, dados: dados(roll), dificultad, enRango, nivel, rasgos: 0, modAccion, aspecto: 0,
    danoBase, fatiga: false, laser: false, parte: "torso", rdCobertura: 0, area: arma.system.area || 0, modo: modo.label,
    post: { uso: null, gastado: 0, bono: 0 }, notas: [], habilidad: WALKURE.habilidades[clave].label
  };
  return enviar(tirador ?? vehiculo, "systems/cdb-engine/templates/chat/ataque.hbs", tarjetaAtaque(vehiculo, flags), [roll], flags);
}

/* ============================================================ */
/*  Botones de las tarjetas de chat                             */
/* ============================================================ */

export function registrarChat() {
  Hooks.on("renderChatMessageHTML", (message, html) => {
    const f = message.flags?.["cdb-engine"];
    if (!f) return;
    html.querySelectorAll("[data-wk-action]").forEach(btn => {
      btn.addEventListener("click", ev => {
        ev.preventDefault();
        accionChat(message, btn.dataset.wkAction, btn.dataset).catch(err => { console.error(err); ui.notifications.error(err.message); });
      });
    });
    // Oculta botones de destino a quien no es autor
    if (!message.isAuthor && !game.user.isGM) html.querySelectorAll(".wk-autor").forEach(e => e.remove());
  });
}

async function accionChat(message, action, data) {
  const f = foundry.utils.deepClone(message.flags["cdb-engine"]);
  const actor = f.actorUuid ? await fromUuid(f.actorUuid) : null;

  const reRender = async (extra = {}) => {
    const tpl = f.tipo === "ataque" ? "systems/cdb-engine/templates/chat/ataque.hbs" : "systems/cdb-engine/templates/chat/tirada.hbs";
    const ctx = f.tipo === "ataque" ? tarjetaAtaque(actor, f) : tarjetaTirada(actor, f);
    const content = await renderTpl(tpl, { ...ctx, ...extra });
    await message.update({ content, "flags.cdb-engine": f });
  };
  const autor = () => {
    if (!(message.isAuthor || game.user.isGM)) { ui.notifications.warn(tr("cdb-engine.UI.SoloElAutorDeLaTirada")); return false; }
    return true;
  };

  switch (action) {
    case "mas1": {
      if (!autor() || !(await actor.gastarDestino(1))) return;
      f.post.uso = "mas1"; f.post.gastado += 1; f.post.bono += 1; f.total += 1;
      return reRender();
    }
    case "aspectoPost": {
      if (!autor() || !(await actor.gastarDestino(1))) return;
      f.post.uso = "aspecto"; f.post.gastado += 1; f.post.bono += 3; f.total += 3;
      return reRender();
    }
    case "repetir":
    case "repetirAspecto": {
      const coste = action === "repetir" ? 3 : 2;
      if (!autor() || !(await actor.gastarDestino(coste))) return;
      const roll = await new Roll("2d6").evaluate();
      if (game.dice3d) await game.dice3d.showForRoll(roll, game.user, true);
      const nuevos = dados(roll);
      const sumaVieja = f.dados.reduce((a, b) => a + b, 0), sumaNueva = roll.total;
      if (sumaNueva > sumaVieja) { f.total += sumaNueva - sumaVieja; f.dados = nuevos; }
      f.post.uso = action; f.post.gastado += coste;
      f.repetida = { dados: nuevos, mejor: sumaNueva > sumaVieja };
      return reRender();
    }
    case "pifia": {
      if (!autor()) return;
      if (f.pifiaCobrada) return;
      f.pifiaCobrada = true;
      await actor.ganarDestino(1, tr("cdb-engine.UI.NarraUnaPifiaEspectacularDoble1"));
      return reRender();
    }
    case "curar": {
      const objetivo = [...game.user.targets][0]?.actor ?? canvas.tokens?.controlled?.[0]?.actor;
      if (!objetivo) return ui.notifications.warn(tr("cdb-engine.UI.MarcaTOSeleccionaAlPaciente"));
      if (!objetivo.isOwner) return ui.notifications.warn(tr("cdb-engine.UI.NoTienesPermisoSobreElPaciente"));
      const pv = Number(data.pv) || 1;
      await objetivo.curar(pv);
      return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="walkure-card nota"><p>${esc(objetivo.name)} recupera <strong>${pv}</strong> PV.</p></div>` });
    }
    case "defender":
      return tiradaDefensa(message, data.tipo);
    case "aplicar":
      return aplicarDanoDesdeMensaje(message);
    case "sinDefensa":
      return aplicarDanoDesdeMensaje(message, { sinDefensa: true });
    case "repartir":
      return repartirDano(message);
    case "ignorarDano": {
      const def = await fromUuid(f.actorUuid);
      if (!def?.isOwner) return;
      if (await def.gastarDestino(2, tr("cdb-engine.UI.IgnoraTodoElDanoDeUn"))) await message.setFlag("cdb-engine", "aplicado", true);
      return;
    }
    case "curacion": {
      if (f.aplicado || !actor?.isOwner) return;
      if (f.efecto === "mejor") {
        if (f.categoria === "rasguno") await actor.update({ "system.heridas.marcadas": Math.min(actor.system.heridas.marcadas, f.desde) });
        else await actor.curar(1);
      } else if (f.efecto === "peor") {
        await actor.update({ "system.heridas.marcadas": actor.system.heridas.marcadas + 1 });
      }
      if (message.isAuthor || game.user.isGM) await message.setFlag("cdb-engine", "aplicado", true);
      return;
    }
  }
}


/* ============================================================ */
/*  Tirada enfrentada entre dos personajes                      */
/* ============================================================ */

export async function tiradaEnfrentada() {
  const ctrl = canvas.tokens?.controlled?.map(t => t.actor).filter(Boolean) ?? [];
  const tgt = [...game.user.targets].map(t => t.actor).filter(Boolean);
  const a = ctrl[0] ?? null;
  const b = ctrl[1] ?? tgt[0] ?? null;
  if (!a || !b) return ui.notifications.warn(tr("cdb-engine.UI.SeleccionaDosTokensOUnoY"));
  const opts = sel => Object.entries(WALKURE.habilidades).map(([k, d]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${d.label}</option>`).join("");
  const content = `
    <div class="wk-row"><label>${esc(a.name)} (atacante)</label><select name="ha">${opts("atencion")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.Modificador")}</label><input type="number" name="ma" value="0"></div>
    <div class="wk-row"><label>${esc(b.name)} (defensor)</label><select name="hb">${opts("sigilo")}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.Modificador")}</label><input type="number" name="mb" value="0"></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.DificultadMinimaExtendida")}</label><select name="dif">${opcionesDificultad(0)}</select></div>
    <p class="wk-hint">${tr("cdb-engine.UI.EnCasoDeEmpateGanaEl")}</p>`;
  const r = await pedir(tr("cdb-engine.UI.TiradaEnfrentada"), content, "Tirar");
  if (!r) return;
  const tira = async (act, clave, mod) => {
    const sk = act.getHabilidad(clave);
    const n = act.nivelTirada(sk);
    const roll = await new Roll(`2d6 + ${n} + ${capModAccion((Number(mod) || 0) + act.penalizadorAcciones)}`).evaluate();
    return { act, sk, n, roll, total: roll.total, dados: dados(roll) };
  };
  const ra = await tira(a, r.ha, r.ma), rb = await tira(b, r.hb, r.mb);
  const dif = Number(r.dif) || 0;
  let ganador = ra.total > rb.total ? ra : rb;
  if (dif && ganador.total < dif) ganador = null;
  const fila = x => `<tr><td><b>${esc(x.act.name)}</b><br><small>${esc(x.sk?.name ?? "")} ${signed(x.n)}</small></td><td>${x.dados.join(" + ")}</td><td class="wk-total-mini">${x.total}</td></tr>`;
  const content2 = `<div class="walkure-card tirada"><header class="wk-card-head"><div><span class="wk-card-tipo">${tr("cdb-engine.UI.AccionOpuesta")}</span><h3>${tr("cdb-engine.UI.TiradaEnfrentada")}</h3></div></header>
    <table class="wk-desglose">${fila(ra)}${fila(rb)}</table>
    <div class="wk-sello wk-sello-res ${ganador ? "exito" : "neutral"}">${ganador ? `GANA ${esc(ganador.act.name).toUpperCase()} · grado ${Math.abs(ra.total - rb.total)}` : "NADIE ALCANZA LA DIFICULTAD"}</div></div>`;
  const msg = { speaker: ChatMessage.getSpeaker(), content: content2, rolls: [ra.roll, rb.roll], sound: CONFIG.sounds.dice };
  aplicarModo(msg);
  return ChatMessage.create(msg);
}

/* ============================================================ */
/*  Dones y poderes (CdB Engine, cap. 6)                         */
/* ============================================================ */

/** Nombre de la habilidad de un don que «Requiere Habilidad»: «Don (Origen)». */
export function nombreHabilidadDon(don) {
  const origen = WALKURE.origenesDon[don.system.origen] ?? "";
  return origen ? `${don.name} (${origen})` : don.name;
}

/** Busca (o crea sin entrenar) la habilidad propia de un don. */
export async function habilidadDeDon(actor, don, { crear = true } = {}) {
  if (!don.system.requiereHabilidad) return null;
  const esp = nombreHabilidadDon(don);
  const norm = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const base = norm(don.name);
  let skill = actor.items.find(i => i.type === "habilidad" && i.system.clave === "poder" && (norm(i.system.especialidad) === norm(esp) || norm(i.system.especialidad).startsWith(base)));
  // Habilidad indicada a mano en el don (p. ej. «Conocimiento (Saber Arcano)»)
  if (!skill) skill = actor.items.find(i => i.type === "habilidad" && norm(i.name) === norm(don.system.requiereHabilidad));
  if (!skill && crear && actor.isOwner) {
    [skill] = await actor.createEmbeddedDocuments("Item", [{
      name: tr("cdb-engine.UI.PoderEsp", { esp }), type: "habilidad", img: "systems/cdb-engine/assets/icons/habilidad.svg",
      system: { clave: "poder", especialidad: esp, categoria: "poderes", entrenada: false, nivel: 0, usaNT: false,
        descripcion: `<p>${tr("cdb-engine.UI.HabilidadParaUsarElDon")} <b>${esc(don.name)}</b>${tr("cdb-engine.UI.SeEntrenaYSubeComoCualquier")}</p>` }
    }]);
    ui.notifications.info(tr("cdb-engine.UI.SeHaAnadidoLaHabilidadEsp", { esp, name: don.name }));
  }
  return skill ?? null;
}

/** Usa un don: tirada de su habilidad (si la requiere), coste de fatiga o maná y fenómenos inestables. */
export async function tiradaDon(actor, don) {
  const sys = don.system;
  const vanciana = game.settings.get("cdb-engine", "magiaVanciana") && WALKURE.origenesPoder.includes(sys.origen);
  if (vanciana && !sys.preparado) return ui.notifications.warn(tr("cdb-engine.UI.NameNoEstaPreparadoHoyMagia", { name: don.name }));
  const consumo = sys.consumo?.tipo ?? "ninguno";
  const cantidad = Math.max(0, sys.consumo?.cantidad ?? 1);
  if (consumo === "mana" && actor.system.manaValor < cantidad)
    return ui.notifications.warn(tr("cdb-engine.UI.NameNoTieneManaSuficienteManavalor", { name: actor.name, manaValor: actor.system.manaValor, cantidad }));

  let sumaDados = null, mensaje = null;
  const skill = await habilidadDeDon(actor, don);
  if (skill) {
    const costeTxt = consumo === "fatiga" ? tr("cdb-engine.UI.CuestaCantidadPuntoSDeFatiga", { cantidad }) : consumo === "mana" ? tr("cdb-engine.UI.GastaCantidadPuntoSDeMana", { cantidad }) : "";
    mensaje = await tiradaHabilidad(actor, skill, { label: `${don.name}`, dificultad: sys.dificultad || 9, nota: [costeTxt, sys.efecto].filter(Boolean).join(" ") });
    if (!mensaje) return null;
    const d = mensaje.flags?.["cdb-engine"]?.dados ?? [];
    sumaDados = d.reduce((a, b) => a + b, 0);
  } else if (sys.inestable) {
    const r = await new Roll("2d6").evaluate();
    sumaDados = r.total;
  }

  const lineas = [];
  if (consumo === "fatiga" && cantidad > 0) {
    await actor.update({ "system.fatiga.marcadas": actor.system.fatiga.marcadas + cantidad });
    lineas.push(tr("cdb-engine.UI.SufreCantidadPuntoSDeFatiga", { cantidad }));
  } else if (consumo === "mana" && cantidad > 0) {
    await actor.update({ "system.mana.gastado": (actor.system.mana?.gastado ?? 0) + cantidad });
    lineas.push(tr("cdb-engine.UI.GastaCantidadPuntoSDeMana2", { cantidad, manaValor: Math.max(0, actor.system.manaValor) }));
  }
  if (sys.inestable && sumaDados === 8)
    lineas.push(`<b>${tr("cdb-engine.UI.FenomenoInestable")}</b> ${tr("cdb-engine.UI.LosDadosSuman8TiraEn")}`);
  if (!skill) lineas.unshift(`${tr("cdb-engine.UI.Usa")} <b>${esc(don.name)}</b>.`);
  if (lineas.length || !skill) {
    const desc = skill ? "" : await foundry.applications.ux.TextEditor.implementation.enrichHTML(sys.descripcion ?? "", { relativeTo: don });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="walkure-card nota"><header class="wk-card-head"><img src="${don.img}" alt=""><div><span class="wk-card-tipo">${esc(WALKURE.origenesDon[sys.origen] ?? "Don")}</span><h3>${esc(don.name)}</h3></div></header>${lineas.map(l => `<p class="wk-card-nota">${l}</p>`).join("")}${desc ? `<details class="wk-card-desc"><summary>${tr("cdb-engine.UI.Descripcion")}</summary>${desc}</details>` : ""}</div>`
    });
  }
  return mensaje;
}

/** Recupera maná propio según las horas pasadas y la zona de maná (CdB Engine tabla 6.9). */
export async function recuperarMana(actor) {
  const zonas = Object.entries(WALKURE.zonasMana).map(([k, z]) => `<option value="${k}" ${k === "normal" ? "selected" : ""}>${tr("cdb-engine.UI.Label1PuntoCadaLanzadorH", { label: z.label, lanzador: z.lanzador })}</option>`).join("");
  const datos = await pedir(tr("cdb-engine.UI.RecuperarManaName", { name: actor.name }), `
    <div class="wk-row"><label>${tr("cdb-engine.UI.ZonaDeMana")}</label><select name="zona">${zonas}</select></div>
    <div class="wk-row"><label>${tr("cdb-engine.UI.HorasTranscurridas")}</label><input type="number" name="horas" value="8" min="0"></div>
    <p class="wk-hint">${tr("cdb-engine.UI.ManaActualManavalorManamax", { manaValor: actor.system.manaValor, manaMax: actor.system.manaMax })}</p>`);
  if (!datos) return;
  const z = WALKURE.zonasMana[datos.zona] ?? WALKURE.zonasMana.normal;
  const puntos = Math.floor((Number(datos.horas) || 0) / z.lanzador);
  const gastado = Math.max(0, (actor.system.mana?.gastado ?? 0) - puntos);
  const rec = (actor.system.mana?.gastado ?? 0) - gastado;
  await actor.update({ "system.mana.gastado": gastado });
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">${tr("cdb-engine.UI.Mana2")}</span></header><p>${esc(actor.name)} recupera <b>${rec}</b> ${tr("cdb-engine.UI.PuntoSDeManaEnHoras", { horas: datos.horas, p: z.label.toLowerCase() })}</p></div>` });
}

registraDatos({ PSIQUE });
